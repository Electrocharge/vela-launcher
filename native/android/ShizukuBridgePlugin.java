package app.vela.launcher;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;
import rikka.shizuku.Shizuku;
import java.lang.reflect.Method;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "ShizukuBridge")
public class ShizukuBridgePlugin extends Plugin {
    private static final int REQUEST_CODE = 4817;
    private static final String ROBLOX_PACKAGE = "com.roblox.client";
    private static final String CONFIG_PATH = "/data/local/tmp/ClientAppSettings.json";
    private PluginCall pendingPermissionCall;

    private final Shizuku.OnRequestPermissionResultListener permissionListener =
        (requestCode, grantResult) -> {
            if (requestCode != REQUEST_CODE || pendingPermissionCall == null) return;
            PluginCall call = pendingPermissionCall;
            pendingPermissionCall = null;
            JSObject result = new JSObject();
            result.put("granted", grantResult == PackageManager.PERMISSION_GRANTED);
            call.resolve(result);
            notifyListeners("permissionResult", result);
        };

    @Override
    public void load() {
        Shizuku.addRequestPermissionResultListener(permissionListener);
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        boolean running = false;
        boolean granted = false;
        try {
            running = Shizuku.pingBinder();
            granted = running && Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED;
        } catch (Exception ignored) { }
        JSObject result = new JSObject();
        result.put("running", running);
        result.put("permissionGranted", granted);
        result.put("robloxInstalled", getContext().getPackageManager()
            .getLaunchIntentForPackage(ROBLOX_PACKAGE) != null);
        call.resolve(result);
    }

    @PluginMethod
    public void requestPermission(PluginCall call) {
        if (!Shizuku.pingBinder()) {
            call.reject("Shizuku is not running. Start Shizuku first, then try again.");
            return;
        }
        if (Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED) {
            JSObject result = new JSObject();
            result.put("granted", true);
            call.resolve(result);
            return;
        }
        if (pendingPermissionCall != null) {
            call.reject("A Shizuku permission request is already pending.");
            return;
        }
        pendingPermissionCall = call;
        Shizuku.requestPermission(REQUEST_CODE);
    }

    @PluginMethod
    public void stageAndRestart(PluginCall call) {
        if (!Shizuku.pingBinder() ||
            Shizuku.checkSelfPermission() != PackageManager.PERMISSION_GRANTED) {
            call.reject("Shizuku permission is required.");
            return;
        }
        String json = call.getString("json");
        if (json == null || json.length() > 65536) {
            call.reject("Configuration is missing or exceeds 64 KB.");
            return;
        }
        try {
            JSONObject parsed = new JSONObject(json);
            if (parsed.length() > 1000) {
                call.reject("Configuration contains too many entries.");
                return;
            }
        } catch (Exception exception) {
            call.reject("Configuration must be a valid JSON object.");
            return;
        }

        String encoded = Base64.encodeToString(json.getBytes(StandardCharsets.UTF_8), Base64.NO_WRAP);
        String command =
            "printf '%s' '" + encoded + "' | base64 -d > " + CONFIG_PATH + ".tmp" +
            " && chmod 0644 " + CONFIG_PATH + ".tmp" +
            " && mv -f " + CONFIG_PATH + ".tmp " + CONFIG_PATH +
            " && test -s " + CONFIG_PATH +
            " && am force-stop " + ROBLOX_PACKAGE +
            " && echo VELA_CONFIG_STAGED";
        try {
            String output = runShell(command);
            if (!output.contains("VELA_CONFIG_STAGED")) {
                call.reject("Shizuku could not stage the configuration: " + output);
                return;
            }
            Intent launchIntent = getContext().getPackageManager().getLaunchIntentForPackage(ROBLOX_PACKAGE);
            if (launchIntent == null) {
                call.reject("Configuration was staged, but the official Roblox app is not installed.");
                return;
            }
            launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(launchIntent);

            JSObject result = new JSObject();
            result.put("staged", true);
            result.put("robloxRestarted", true);
            result.put("applied", false);
            result.put("path", CONFIG_PATH);
            result.put("message", "Configuration staged and Roblox restarted. Roblox loading these flags has not been verified.");
            call.resolve(result);
        } catch (Exception exception) {
            call.reject("Shizuku operation failed: " + exception.getMessage());
        }
    }

    @PluginMethod
    public void clearStagedConfig(PluginCall call) {
        if (!Shizuku.pingBinder() ||
            Shizuku.checkSelfPermission() != PackageManager.PERMISSION_GRANTED) {
            call.reject("Shizuku permission is required.");
            return;
        }
        try {
            String output = runShell("rm -f " + CONFIG_PATH + " " + CONFIG_PATH + ".tmp && echo VELA_CONFIG_REMOVED");
            if (!output.contains("VELA_CONFIG_REMOVED")) {
                call.reject("Could not remove the staged configuration: " + output);
                return;
            }
            JSObject result = new JSObject();
            result.put("removed", true);
            result.put("path", CONFIG_PATH);
            call.resolve(result);
        } catch (Exception exception) {
            call.reject("Shizuku operation failed: " + exception.getMessage());
        }
    }

    private String runShell(String command) throws Exception {
        Method method = Shizuku.class.getDeclaredMethod("newProcess", String[].class, String[].class, String.class);
        method.setAccessible(true);
        Process process = (Process) method.invoke(null, new String[]{"sh", "-c", command}, null, null);
        String stdout = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        String stderr = new String(process.getErrorStream().readAllBytes(), StandardCharsets.UTF_8);
        int exitCode = process.waitFor();
        if (exitCode != 0) throw new IllegalStateException("Command exited " + exitCode + ": " + stdout + stderr);
        return stdout + stderr;
    }
}
