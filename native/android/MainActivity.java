package app.vela.launcher;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(RobloxLauncherPlugin.class);
        registerPlugin(ApkInspectorPlugin.class);
        registerPlugin(ShizukuBridgePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
