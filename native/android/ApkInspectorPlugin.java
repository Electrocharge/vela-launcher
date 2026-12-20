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
import java.io.ByteArrayOutputStream;
import android.util.Base64;
import org.json.JSONObject;
import java.security.MessageDigest;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

@CapacitorPlugin(name = "ApkInspector")
public class ApkInspectorPlugin extends Plugin {
    private static final String ROBLOX_PACKAGE = "com.roblox.client";
    private static final long MAX_APK_BYTES = 1024L * 1024L * 1024L;
    private static final long MAX_ARCHIVE_BYTES = 2L * 1024L * 1024L * 1024L;
    private static final int MAX_ARCHIVE_APKS = 64;

    @PluginMethod
    public void pickApks(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("*/*");
        intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[] {
            "application/vnd.android.package-archive", "application/zip",
            "application/octet-stream", "application/x-xapk"
        });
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
        if (data == null) { call.reject("No files were selected."); return; }

        Set<Uri> selected = new LinkedHashSet<>();
        if (data.getClipData() != null) {
            ClipData clip = data.getClipData();
            for (int i = 0; i < clip.getItemCount(); i++) {
                Uri uri = clip.getItemAt(i).getUri();
                if (uri != null) selected.add(uri);
            }
        }
        if (data.getData() != null) selected.add(data.getData());
        if (selected.isEmpty()) { call.reject("No readable files were selected."); return; }

        JSArray files = new JSArray();
        JSArray archives = new JSArray();
        for (Uri uri : selected) {
            String name = displayName(uri);
            try {
                String lower = name == null ? "" : name.toLowerCase(Locale.US);
                if (lower.endsWith(".apks") || lower.endsWith(".xapk")) {
                    archives.put(inspectArchive(uri, name, files));
                } else if (lower.endsWith(".apk")) {
                    files.put(inspectApkUri(uri, name));
                } else {
                    JSObject skipped = new JSObject();
                    skipped.put("fileName", name);
                    skipped.put("readable", false);
                    skipped.put("error", "Unsupported file. Select .apk, .apks, or .xapk.");
                    files.put(skipped);
                }
            } catch (Exception exception) {
                JSObject failed = new JSObject();
                failed.put("fileName", name);
                failed.put("readable", false);
                failed.put("error", exception.getMessage() == null ? "Could not inspect this file." : exception.getMessage());
                files.put(failed);
            }
        }
        call.resolve(new JSObject().put("cancelled", false).put("files", files).put("archives", archives));
    }

    private JSObject inspectArchive(Uri uri, String archiveName, JSArray results) throws Exception {
        int apkCount = 0;
        long totalExpanded = 0;
        java.util.List<ArchiveApk> extracted = new java.util.ArrayList<>();
        PackageInfo baseInfo = null;
        byte[] manifestBytes = null;
        byte[] iconBytes = null;
        try (InputStream raw = getContext().getContentResolver().openInputStream(uri);
             ZipInputStream zip = new ZipInputStream(raw)) {
            if (raw == null) throw new IllegalStateException("Android could not open this archive.");
            ZipEntry entry;
            while ((entry = zip.getNextEntry()) != null) {
                if (entry.isDirectory()) {
                    zip.closeEntry();
                    continue;
                }
                String entryName = entry.getName().toLowerCase(Locale.US);
                if (entryName.equals("manifest.json")) {
                    manifestBytes = readZipEntryLimited(zip, 64 * 1024);
                    zip.closeEntry();
                    continue;
                }
                if (entryName.equals("icon.png")) {
                    iconBytes = readZipEntryLimited(zip, 1024 * 1024);
                    zip.closeEntry();
                    continue;
                }
                if (!entryName.endsWith(".apk")) {
                    zip.closeEntry();
                    continue;
                }
                if (++apkCount > MAX_ARCHIVE_APKS) throw new IllegalArgumentException("Archive contains more than 64 APK entries.");
                File temp = File.createTempFile("vela-split-inspect-", ".apk", getContext().getCacheDir());
                long copied = copyLimited(zip, temp, MAX_APK_BYTES);
                totalExpanded += copied;
                if (totalExpanded > MAX_ARCHIVE_BYTES) {
                    //noinspection ResultOfMethodCallIgnored
                    temp.delete();
                    throw new IllegalArgumentException("Expanded archive exceeds the 2 GB inspection limit.");
                }
                extracted.add(new ArchiveApk(temp, entry.getName(), copied));
                zip.closeEntry();
            }
        }
        if (apkCount == 0) throw new IllegalArgumentException("No .apk entries were found in this archive.");
        JSObject archive = new JSObject();
        archive.put("fileName", archiveName);
        if (manifestBytes != null) {
            try {
                JSONObject manifest = new JSONObject(new String(manifestBytes, java.nio.charset.StandardCharsets.UTF_8));
                archive.put("manifestFound", true);
                archive.put("packageName", manifest.optString("package_name", ""));
                archive.put("versionName", manifest.optString("version_name", ""));
                archive.put("versionCode", manifest.optString("version_code", ""));
                archive.put("appName", manifest.optString("name", ""));
                archive.put("minSdkVersion", manifest.optString("min_sdk_version", ""));
                archive.put("targetSdkVersion", manifest.optString("target_sdk_version", ""));
                archive.put("iconPath", manifest.optString("icon", ""));
            } catch (Exception parseError) {
                archive.put("manifestFound", false);
                archive.put("manifestError", "Archive manifest.json could not be parsed.");
            }
        } else {
            archive.put("manifestFound", false);
        }
        if (iconBytes != null) {
            archive.put("iconFound", true);
            archive.put("iconDataUrl", "data:image/png;base64," + Base64.encodeToString(iconBytes, Base64.NO_WRAP));
        } else {
            archive.put("iconFound", false);
        }
        // Inspect base.apk first so split manifests that Android's PackageManager cannot
        // parse independently can be associated with the verified base package.
        extracted.sort((a, b) -> Boolean.compare(!a.name.equalsIgnoreCase("base.apk"), !b.name.equalsIgnoreCase("base.apk")));
        try {
            for (ArchiveApk apk : extracted) {
                JSObject inspected = inspectApkFile(apk.file, archiveName + " → " + apk.name, apk.size);
                if (apk.name.equalsIgnoreCase("base.apk")) {
                    int flags = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
                    baseInfo = getContext().getPackageManager().getPackageArchiveInfo(apk.file.getAbsolutePath(), flags);
                }
                if (Boolean.TRUE.equals(inspected.optBoolean("manifestParsed", false)) == false && baseInfo != null) {
                    String splitName = apk.name.substring(apk.name.lastIndexOf('/') + 1).replaceFirst("(?i)\\.apk$", "");
                    inspected.put("packageName", baseInfo.packageName);
                    inspected.put("versionName", baseInfo.versionName);
                    inspected.put("versionCode", Build.VERSION.SDK_INT >= 28 ? baseInfo.getLongVersionCode() : (long) baseInfo.versionCode);
                    inspected.put("splitName", splitName);
                    inspected.put("isRoblox", ROBLOX_PACKAGE.equals(baseInfo.packageName));
                    inspected.put("isBaseApk", false);
                    inspected.put("metadataInherited", true);
                    inspected.put("splitKind", classifySplit(splitName));
                    inspected.put("warning", "Split identified from its archive entry name; package/version inherited from the parsed base APK.");
                } else {
                    String splitName = inspected.optString("splitName", "");
                    if (!splitName.isEmpty()) inspected.put("splitKind", classifySplit(splitName));
                }
                results.put(inspected);
            }
        } finally {
            for (ArchiveApk apk : extracted) {
                //noinspection ResultOfMethodCallIgnored
                apk.file.delete();
            }
        }
        return archive;
    }

    private byte[] readZipEntryLimited(InputStream input, int limit) throws Exception {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int count;
        while ((count = input.read(buffer)) != -1) {
            if (output.size() + count > limit) throw new IllegalArgumentException("Archive metadata entry exceeds its size limit.");
            output.write(buffer, 0, count);
        }
        return output.toByteArray();
    }

    private static class ArchiveApk {
        final File file; final String name; final long size;
        ArchiveApk(File file, String name, long size) { this.file = file; this.name = name; this.size = size; }
    }

    private String classifySplit(String name) {
        String lower = name.toLowerCase(Locale.US);
        if (lower.startsWith("split_config.")) {
            if (lower.contains("arm64") || lower.contains("armeabi") || lower.contains("x86")) return "ABI / device architecture";
            if (lower.contains("density")) return "Screen density";
            if (lower.contains("lang") || lower.contains("locale")) return "Language";
            return "Configuration resource";
        }
        if (lower.startsWith("split_")) return "Feature / resource split";
        return "Split APK";
    }

    private JSObject inspectApkUri(Uri uri, String name) throws Exception {
        File temp = File.createTempFile("vela-apk-inspect-", ".apk", getContext().getCacheDir());
        try {
            long copied;
            try (InputStream input = getContext().getContentResolver().openInputStream(uri)) {
                if (input == null) throw new IllegalStateException("Android could not open this file.");
                copied = copyLimited(input, temp, MAX_APK_BYTES);
            }
            return inspectApkFile(temp, name, copied);
        } finally {
            //noinspection ResultOfMethodCallIgnored
            temp.delete();
        }
    }

    private long copyLimited(InputStream input, File target, long limit) throws Exception {
        long copied = 0;
        try (FileOutputStream output = new FileOutputStream(target)) {
            byte[] buffer = new byte[64 * 1024];
            int count;
            while ((count = input.read(buffer)) != -1) {
                copied += count;
                if (copied > limit) throw new IllegalArgumentException("File exceeds the inspection size limit.");
                output.write(buffer, 0, count);
            }
        }
        return copied;
    }

    private JSObject inspectApkFile(File file, String displayName, long size) {
        JSObject entry = new JSObject();
        entry.put("fileName", displayName);
        entry.put("sizeBytes", size);
        int flags = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
        PackageInfo info = getContext().getPackageManager().getPackageArchiveInfo(file.getAbsolutePath(), flags);
        entry.put("readable", true);
        entry.put("manifestParsed", info != null);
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
        long versionCode = Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
        entry.put("packageName", info.packageName);
        entry.put("versionName", info.versionName);
        entry.put("versionCode", versionCode);
        entry.put("splitName", splitName);
        entry.put("isRoblox", ROBLOX_PACKAGE.equals(info.packageName));
        entry.put("isBaseApk", splitName == null || splitName.isEmpty());
        entry.put("signerSha256", signerDigest(info));
        return entry;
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
            } else return null;
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(certificate);
            StringBuilder hex = new StringBuilder();
            for (byte b : digest) hex.append(String.format(Locale.US, "%02x", b));
            return hex.toString();
        } catch (Exception ignored) { return null; }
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
