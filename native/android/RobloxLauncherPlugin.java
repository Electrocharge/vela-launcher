package app.vela.launcher;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "RobloxLauncher")
public class RobloxLauncherPlugin extends Plugin {
    private static final String ROBLOX_PACKAGE = "com.roblox.client";

    @PluginMethod
    public void getStatus(PluginCall call) {
        PackageManager packageManager = getContext().getPackageManager();
        JSObject result = new JSObject();
        try {
            PackageInfo info = packageManager.getPackageInfo(ROBLOX_PACKAGE, 0);
            result.put("installed", true);
            result.put("packageName", ROBLOX_PACKAGE);
            result.put("versionName", info.versionName);
            result.put("versionCode", info.versionCode);
            result.put("appLabel", packageManager.getApplicationLabel(info.applicationInfo).toString());
        } catch (PackageManager.NameNotFoundException exception) {
            result.put("installed", false);
            result.put("packageName", ROBLOX_PACKAGE);
            result.put("versionName", (String) null);
            result.put("versionCode", (Integer) null);
            result.put("appLabel", (String) null);
        } catch (Exception exception) {
            call.reject("Unable to inspect Roblox installation: " + exception.getMessage());
            return;
        }
        call.resolve(result);
    }

    @PluginMethod
    public void openAppSettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + ROBLOX_PACKAGE));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (Exception exception) {
            call.reject("Unable to open Roblox app settings: " + exception.getMessage());
        }
    }

    @PluginMethod
    public void openDisplaySettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_DISPLAY_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (Exception exception) {
            call.reject("Unable to open Android display settings: " + exception.getMessage());
        }
    }

    @PluginMethod
    public void launch(PluginCall call) {
        PackageManager packageManager = getContext().getPackageManager();
        Intent launchIntent = packageManager.getLaunchIntentForPackage(ROBLOX_PACKAGE);
        if (launchIntent == null) {
            call.reject("ROBLOX_NOT_INSTALLED");
            return;
        }

        try {
            launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(launchIntent);
            call.resolve();
        } catch (Exception exception) {
            call.reject("Unable to open Roblox: " + exception.getMessage());
        }
    }
}
