import { registerPlugin } from "@capacitor/core";

export type ImportedApk = {
  fileName: string;
  sizeBytes?: number;
  readable: boolean;
  error?: string;
  warning?: string;
  packageName?: string | null;
  versionName?: string | null;
  versionCode?: number;
  splitName?: string | null;\n  splitKind?: string;\n  metadataInherited?: boolean;
  isRoblox?: boolean;
  isBaseApk?: boolean;
  signerSha256?: string | null;
};

type ApkInspectorPlugin = {
  pickApks(): Promise<{ cancelled: boolean; files: ImportedApk[] }>;
};

export const ApkInspector = registerPlugin<ApkInspectorPlugin>("ApkInspector");
