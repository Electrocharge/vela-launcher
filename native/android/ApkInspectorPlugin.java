package app.vela.launcher;

import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.database.Cursor;
import android.provider.OpenableColumns;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import androidx.activity.result.ActivityResult;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;

@CapacitorPlugin(name = "ApkInspector")
public class ApkInspectorPlugin extends Plugin {
    private static final String ROBLOX_PACKAGE = "com.roblox.client";
    private static final long MAX_APK_BYTES = 1024L * 1024L * 1024L;

    @PluginMethod
    public void pickApks(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/vnd.android.package-archive");
        intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        startActivityForResult(call, intent, "handleApkPicker");
    }

    @ActivityCallback
    private void handleApkPicker(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result == null || result.getResultCode() != android.app.Activity.RESULT_OK) {
            call.resolve(new JSObject().put("cancelled", true).put("files", new JSArray()));
            return;
        }

        Intent data = result.getData();
        if (data == null) {
            call.reject("No APK files were selected.");
            return;
        }

        Set<Uri> selected = new LinkedHashSet<>();
        if (data.getClipData() != null) {
            ClipData clip = data.getClipData();
            for (int i = 0; i < clip.getItemCount(); i++) {
                Uri uri = clip.getItemAt(i).getUri();
                if (uri != null) selected.add(uri);
            }
        }
        if (data.getData() != null) selected.add(data.getData());
        if (selected.isEmpty()) {
            call.reject("No readable APK files were selected.");
            return;
        }

        JSArray files = new JSArray();
        for (Uri uri : selected) {
            try {
                files.put(inspectApk(uri));
            } catch (Exception exception) {
                JSObject failed = new JSObject();
                failed.put("fileName", displayName(uri));
                failed.put("readable", false);
                failed.put("error", exception.getMessage() == null ? "Could not inspect this APK." : exception.getMessage());
                files.put(failed);
            }
        }
        JSObject response = new JSObject();
        response.put("cancelled", false);
        response.put("files", files);
        call.resolve(response);
    }

    private JSObject inspectApk(Uri uri) throws Exception {
        File temp = File.createTempFile("vela-apk-inspect-", ".apk", getContext().getCacheDir());
        try {
            long copied = 0;
            try (InputStream input = getContext().getContentResolver().openInputStream(uri);
                 FileOutputStream output = new FileOutputStream(temp)) {
                if (input == null) throw new IllegalStateException("Android could not open this file.");
                byte[] buffer = new byte[64 * 1024];
                int count;
                while ((count = input.read(buffer)) != -1) {
                    copied += count;
                    if (copied > MAX_APK_BYTES) throw new IllegalArgumentException("APK is larger than the 1 GB inspection limit.");
                    output.write(buffer, 0, count);
                }
            }

            PackageManager pm = getContext().getPackageManager();
            int flags = Build.VERSION.SDK_INT >= 28
                ? PackageManager.GET_SIGNING_CERTIFICATES
                : PackageManager.GET_SIGNATURES;
            PackageInfo info = pm.getPackageArchiveInfo(temp.getAbsolutePath(), flags);
            JSObject entry = new JSObject();
            entry.put("fileName", displayName(uri));
            entry.put("sizeBytes", copied);
            entry.put("readable", true);
            if (info == null) {
                entry.put("packageName", (String) null);
                entry.put("versionName", (String) null);
                entry.put("versionCode", (long) -1);
                entry.put("splitName", (String) null);
                entry.put("isRoblox", false);
                entry.put("isBaseApk", false);
                entry.put("signerSha256", (String) null);
                entry.put("warning", "Android could not parse this APK's package manifest.");
                return entry;
            }

            String splitName = info.splitNames == null || info.splitNames.length == 0 ? null : info.splitNames[0];
            long versionCode = Build.VERSION.SDK_INT >= 28
                ? info.getLongVersionCode()
                : info.versionCode;
            entry.put("packageName", info.packageName);
            entry.put("versionName", info.versionName);
            entry.put("versionCode", versionCode);
            entry.put("splitName", splitName);
            entry.put("isRoblox", ROBLOX_PACKAGE.equals(info.packageName));
            entry.put("isBaseApk", splitName == null || splitName.isEmpty());
            entry.put("signerSha256", signerDigest(info));
            return entry;
        } finally {
            // Inspection is metadata-only: the imported APK is never installed, executed, or retained.
            //noinspection ResultOfMethodCallIgnored
            temp.delete();
        }
    }

    private String signerDigest(PackageInfo info) {
        try {
            byte[] certificate;
            if (Build.VERSION.SDK_INT >= 28 && info.signingInfo != null) {
                android.content.pm.Signature[] signers = info.signingInfo.getApkContentsSigners();
                if (signers == null || signers.length == 0) return null;
                certificate = signers[0].toByteArray();
            } else if (info.signatures != null && info.signatures.length > 0) {
                certificate = info.signatures[0].toByteArray();
            } else {
                return null;
            }
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(certificate);
            StringBuilder hex = new StringBuilder();
            for (byte b : digest) hex.append(String.format(Locale.US, "%02x", b));
            return hex.toString();
        } catch (Exception ignored) {
            return null;
        }
    }

    private String displayName(Uri uri) {
        String name = null;
        try (Cursor cursor = getContext().getContentResolver().query(uri, null, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int index = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (index >= 0) name = cursor.getString(index);
            }
        } catch (Exception ignored) {}
        return name == null ? uri.getLastPathSegment() : name;
    }
}
