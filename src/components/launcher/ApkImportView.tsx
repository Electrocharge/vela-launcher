import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, FileArchive, Fingerprint, Upload } from "lucide-react";
import { ApkInspector, type ImportedApk, type ImportedArchive } from "@/lib/apk-inspector";
import { ghostBtn, primaryBtn } from "@/components/launcher/chrome";

function formatSize(bytes?: number) {
  if (!bytes || bytes < 0) return "Unknown size";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ApkImportView() {
  const [files, setFiles] = useState<ImportedApk[]>([]);
  const [archives, setArchives] = useState<ImportedArchive[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const summary = useMemo(() => {
    const readable = files.filter((file) => file.readable && file.packageName);
    const packages = [...new Set(readable.map((file) => file.packageName))];
    const roblox = readable.filter((file) => file.isRoblox);
    const base = roblox.filter((file) => file.isBaseApk);
    const splits = roblox.filter((file) => !file.isBaseApk);
    const versions = [...new Set(roblox.map((file) => `${file.versionName ?? "?"} (${file.versionCode ?? "?"})`))];
    const signers = [...new Set(roblox.map((file) => file.signerSha256).filter(Boolean))];
    return { readable, packages, roblox, base, splits, versions, signers };
  }, [files]);

  const pickFiles = async () => {
    setBusy(true);
    setError("");
    try {
      const result = await ApkInspector.pickApks();
      if (!result.cancelled) {
        setFiles(result.files ?? []);
        setArchives(result.archives ?? []);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };

  const validSet = summary.roblox.length > 0 && summary.base.length > 0 &&
    summary.packages.length === 1 && summary.versions.length === 1;

  return (
    <section className="px-4 py-5 md:px-8 md:py-8">
      <header>
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Local file inspection</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">APK Import</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Select the APK exported by Apktool M. Vela checks its Android package metadata and identifies
          the base APK and split APKs. It does not install, modify, or run imported files.
        </p>
      </header>

      <aside className="mt-4 max-w-2xl rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
        <h2 className="font-semibold text-amber-100">Inspection only — not a launch source</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Recognising an APK archive does not install it or switch the Roblox app used by Vela.
          The Launch tab opens the official Roblox app already installed on this device.
        </p>
      </aside>

      <article className="mt-4 max-w-2xl rounded-2xl border border-line bg-panel p-4">
        <div className="flex items-start gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-raised text-accent">
            <FileArchive className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">Import Roblox APKs or split archives</h2>
            <p className="mt-1 text-sm text-muted">Choose base.apk and splits together, or select an .apks/.xapk archive. Multi-select is supported.</p>
          </div>
        </div>
        <button type="button" className={`${primaryBtn} mt-5 w-full justify-center`} onClick={() => void pickFiles()} disabled={busy}>
          <Upload className="size-4" />
          {busy ? "Inspecting selected files…" : "Choose APK / APKS / XAPK files"}
        </button>
        {error ? <p role="alert" className="mt-3 text-sm text-red-300">{error}</p> : null}
      </article>

      {files.length > 0 ? (
        <>
          {archives.map((archive) => (
            <article key={archive.fileName} className="mt-4 flex max-w-2xl items-center gap-4 rounded-2xl border border-line bg-panel p-4">
              {archive.iconDataUrl ? <img src={archive.iconDataUrl} alt="App icon from archive" className="size-14 shrink-0 rounded-xl object-contain" /> : <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-raised text-muted"><FileArchive className="size-6" /></div>}
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">Archive metadata · {archive.appName || archive.fileName}</h2>
                <p className="mt-1 break-all text-xs text-muted">{archive.packageName || "Package not listed"} · {archive.versionName || "Version unknown"} ({archive.versionCode || "?"})</p>
                <p className="mt-1 text-xs text-muted">{archive.manifestFound ? "manifest.json read" : archive.manifestError || "manifest.json not found"} · {archive.iconFound ? "icon loaded" : "icon not found"}</p>
                {archive.targetSdkVersion ? <p className="mt-1 text-xs text-muted">Target SDK {archive.targetSdkVersion} · Minimum SDK {archive.minSdkVersion || "unknown"}</p> : null}
              </div>
            </article>
          ))}
          <article className="mt-4 max-w-2xl rounded-2xl border border-line bg-panel p-4">
            <div className="flex items-center gap-2">
              {validSet ? <CheckCircle2 className="size-5 text-emerald-300" /> : <AlertCircle className="size-5 text-amber-300" />}
              <h2 className="font-semibold">{validSet ? "Roblox package recognised" : "Import needs checking"}</h2>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-muted">Files selected</dt><dd className="mt-1 font-mono">{files.length}</dd></div>
              <div><dt className="text-muted">Roblox APKs</dt><dd className="mt-1 font-mono">{summary.roblox.length}</dd></div>
              <div><dt className="text-muted">Base APKs</dt><dd className="mt-1 font-mono">{summary.base.length}</dd></div>
              <div><dt className="text-muted">Split APKs</dt><dd className="mt-1 font-mono">{summary.splits.length}</dd></div>
            </dl>
            <div className="mt-4 rounded-xl bg-raised p-3 text-sm">
              <p className="text-muted">Package name</p>
              <p className="mt-1 break-all font-mono">{summary.packages.join(", ") || "Not detected"}</p>
              <p className="mt-3 text-muted">Roblox version</p>
              <p className="mt-1 font-mono">{summary.versions.join(", ") || "Not detected"}</p>
              <p className="mt-3 text-muted">Signing certificate SHA-256</p>
              {summary.signers.length ? summary.signers.map((signer) => (
                <p key={signer} className="mt-1 break-all font-mono text-xs">{signer}</p>
              )) : <p className="mt-1 text-muted">Unavailable</p>}
            </div>
            {!validSet ? (
              <p className="mt-3 text-sm text-amber-200">
                Select the Roblox base.apk and all splits from the same version. Other packages or mixed versions cannot be treated as one set.
              </p>
            ) : (
              <p className="mt-3 text-sm text-muted">
                Metadata check passed. This confirms package identity and structure only; it does not certify the APK or make it an independently runnable client.
              </p>
            )}
          </article>

          <div className="mt-4 max-w-2xl space-y-2">
            <h2 className="text-sm font-semibold">Selected files</h2>
            {files.map((file, index) => (
              <article key={`${file.fileName}-${index}`} className="rounded-xl border border-line bg-panel p-3">
                <div className="flex items-start gap-3">
                  <FileArchive className="mt-0.5 size-4 shrink-0 text-muted" />
                  <div className="min-w-0 flex-1">
                    <p className="break-all text-sm font-medium">{file.fileName}</p>
                    <p className="mt-1 text-xs text-muted">{formatSize(file.sizeBytes)} · {file.readable ? file.isRoblox ? file.isBaseApk ? "Roblox base APK" : `Roblox split · ${file.splitKind ?? file.splitName ?? "split"}` : file.packageName ?? "Package not identified" : file.error ?? "Unreadable"}</p>
                    {file.warning ? <p className="mt-1 text-xs text-amber-200">{file.warning}</p> : null}
                    {file.metadataInherited ? <p className="mt-1 text-xs text-muted">Associated with the base APK by archive membership; split manifest was not independently parsed.</p> : null}
                    {file.signerSha256 ? <p className="mt-1 flex items-center gap-1 break-all font-mono text-[10px] text-muted"><Fingerprint className="size-3 shrink-0" />{file.signerSha256}</p> : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : null}

      <aside className="mt-4 max-w-2xl rounded-2xl border border-line bg-raised p-4">
        <h3 className="font-semibold">What this import does</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
          <li>Reads the package name, version, split name and signing-certificate fingerprint.</li>
          <li>Checks whether the selected files belong to com.roblox.client.</li>
          <li>Uses a temporary private cache copy for inspection, then deletes it.</li>
          <li>Does not install, execute, patch, re-sign or retain the APK files.</li>
        </ul>
      </aside>
    </section>
  );
}
