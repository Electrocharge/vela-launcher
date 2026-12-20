import { registerPlugin } from "@capacitor/core";

export type ImportedArchive = {\n  fileName: string;\n  manifestFound: boolean;\n  manifestError?: string;\n  packageName?: string;\n  versionName?: string;\n  versionCode?: string;\n  appName?: string;\n  minSdkVersion?: string;\n  targetSdkVersion?: string;\n  iconPath?: string;\n  iconFound: boolean;\n  iconDataUrl?: string;\n};\n\nexport type ImportedApk = {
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
