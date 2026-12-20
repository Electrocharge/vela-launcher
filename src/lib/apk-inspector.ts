import { registerPlugin } from "@capacitor/core";

export type ImportedArchive = {
  fileName: string;
  manifestFound: boolean;
  manifestError?: string;
  packageName?: string;
  versionName?: string;
  versionCode?: string;
  appName?: string;
  minSdkVersion?: string;
  targetSdkVersion?: string;
  iconPath?: string;
  iconFound: boolean;
  iconDataUrl?: string;
};

export type ImportedApk = {
  fileName: string;
  sizeBytes?: number;
  readable: boolean;
  error?: string;
  warning?: string;
  packageName?: string | null;
  versionName?: string | null;
  versionCode?: number;
  splitName?: string | null;
  splitKind?: string;
  metadataInherited?: boolean;
  isRoblox?: boolean;
  isBaseApk?: boolean;
  signerSha256?: string | null;
};

type ApkInspectorPlugin = {
  pickApks(): Promise<{ cancelled: boolean; files: ImportedApk[]; archives?: ImportedArchive[] }>;
};

export const ApkInspector = registerPlugin<ApkInspectorPlugin>("ApkInspector");
