import { registerPlugin } from "@capacitor/core";

type RobloxLauncherPlugin = {
  launch(): Promise<void>;
};

export const RobloxLauncher = registerPlugin<RobloxLauncherPlugin>("RobloxLauncher");
