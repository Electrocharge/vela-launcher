package app.vela.launcher;

import android.content.Intent;
import android.content.pm.PackageManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "RobloxLauncher")
public class RobloxLauncherPlugin extends Plugin {
    private static final String ROBLOX_PACKAGE = "com.roblox.client";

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
