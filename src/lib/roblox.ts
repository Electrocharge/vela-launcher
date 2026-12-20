import { registerPlugin } from "@capacitor/core";

export type RobloxInstallStatus = {
  installed: boolean;
  packageName: string;
  versionName: string | null;
  versionCode: number | null;
  appLabel: string | null;
};

type RobloxLauncherPlugin = {
  launch(): Promise<void>;
  getStatus(): Promise<RobloxInstallStatus>;
  openAppSettings(): Promise<void>;
  openDisplaySettings(): Promise<void>;
};

export const RobloxLauncher = registerPlugin<RobloxLauncherPlugin>("RobloxLauncher");
