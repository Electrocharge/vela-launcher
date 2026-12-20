import { registerPlugin } from "@capacitor/core";

export type ShizukuStatus = {
  running: boolean;
  permissionGranted: boolean;
  robloxInstalled: boolean;
};

export type StageResult = {
  staged: boolean;
  robloxRestarted: boolean;
  applied: boolean;
  path: string;
  message: string;
};

type ShizukuBridgePlugin = {
  getStatus(): Promise<ShizukuStatus>;
  requestPermission(): Promise<{ granted: boolean }>;
  stageAndRestart(options: { json: string }): Promise<StageResult>;
  clearStagedConfig(): Promise<{ removed: boolean; path: string }>;
};

export const ShizukuBridge = registerPlugin<ShizukuBridgePlugin>("ShizukuBridge");
