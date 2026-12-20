import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Download, FileUp, Plus, Search, SlidersHorizontal, Trash2, Check, AlertTriangle, ShieldCheck, RefreshCw } from "lucide-react";
import { ShizukuBridge, type ShizukuStatus } from "@/lib/shizuku";
import { ghostBtn, primaryBtn } from "@/components/launcher/chrome";

type FlagValue = string | number | boolean;
type Flag = { key: string; value: FlagValue };
type Profile = { id: string; name: string; flags: Flag[]; updatedAt: number };
type SavedData = { schema: 1; activeId: string; profiles: Profile[] };

const STORAGE_KEY = "vela-fflags-editor-v1";
const newId = () => globalThis.crypto?.randomUUID?.() ?? ("profile-" + Date.now() + "-" + Math.random().toString(36).slice(2));
const starter = (): SavedData => {
  const id = newId();
  return { schema: 1, activeId: id, profiles: [{ id, name: "Default", flags: [], updatedAt: Date.now() }] };
};
type FlagGroup = "all" | "featured" | "graphics" | "performance" | "display";
const FEATURED_FLAGS: { key: string; value: FlagValue; category: string; description: string; platform: string }[] = [
  { key: "DFFlagTextureQualityOverrideEnabled", value: true, category: "Textures", description: "Enables the manual texture-quality override when supported.", platform: "Platform support varies" },
  { key: "DFIntTextureQualityOverride", value: 2, category: "Textures", description: "Texture quality override (community lists describe 0–3).", platform: "Platform support varies" },
  { key: "DFIntDebugFRMQualityLevelOverride", value: 0, category: "Graphics", description: "Rendering quality override; 0 is commonly used to leave it disabled.", platform: "Platform support varies" },
  { key: "FIntDebugForceMSAASamples", value: 0, category: "Graphics", description: "MSAA sample override. The supplied community list describes 1, 2, 4 or 8; zero leaves it unset.", platform: "GPU / platform dependent" },
  { key: "DFIntCSGLevelOfDetailSwitchingDistance", value: 0, category: "Geometry", description: "Controls a CSG level-of-detail distance in builds that recognise it.", platform: "Platform support varies" },
  { key: "DFIntCSGLevelOfDetailSwitchingDistanceL12", value: 0, category: "Geometry", description: "CSG level-of-detail distance for lower graphics levels.", platform: "Platform support varies" },
  { key: "DFIntCSGLevelOfDetailSwitchingDistanceL23", value: 0, category: "Geometry", description: "CSG level-of-detail distance for mid graphics levels.", platform: "Platform support varies" },
  { key: "DFIntCSGLevelOfDetailSwitchingDistanceL34", value: 0, category: "Geometry", description: "CSG level-of-detail distance for higher graphics levels.", platform: "Platform support varies" },
  { key: "FIntFRMMaxGrassDistance", value: 0, category: "Terrain", description: "Maximum terrain-grass render distance; effect depends on client build.", platform: "Platform support varies" },
  { key: "FIntFRMMinGrassDistance", value: 0, category: "Terrain", description: "Minimum terrain-grass render distance; effect depends on client build.", platform: "Platform support varies" },
  { key: "FFlagDebugSkyGray", value: false, category: "Debug visuals", description: "Legacy/community sky debug flag; may be ignored by current Player builds.", platform: "Unverified / likely legacy" },
];
const getFlagGroup = (key: string): Exclude<FlagGroup, "all"> => {
  if (/Texture|CSG|Graphics|Sky|Voxel|Grass|FRM/i.test(key)) return "graphics";
  if (/DPI|Fullscreen|AltEnter/i.test(key)) return "display";
  return "performance";
};
const validFlagKey = (key: string) => /^[A-Za-z][A-Za-z0-9]*$/.test(key) && key.length <= 160;
const isFlagValue = (_key: string, value: unknown): value is FlagValue =>
  typeof value === "boolean" || (typeof value === "number" && Number.isFinite(value)) || typeof value === "string";

function parseImport(raw: unknown): Flag[] {
  const candidate = raw && typeof raw === "object" && "flags" in raw ? (raw as { flags: unknown }).flags : raw;
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) throw new Error("The file must contain a JSON object of flag names and values.");
  const entries = Object.entries(candidate as Record<string, unknown>);
  if (entries.length > 1000) throw new Error("This file contains too many flags (maximum 1,000).");
  return entries.map(([key, value]) => {
    if (!validFlagKey(key) || !isFlagValue(key, value)) throw new Error("Invalid flag name or unsupported JSON value: " + key);
    return { key, value };
  });
}

function FFlagEditorContent() {
  const [data, setData] = useState<SavedData>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return starter();
      const parsed = JSON.parse(raw) as SavedData;
      if (parsed.schema !== 1 || !Array.isArray(parsed.profiles) || !parsed.profiles.length) return starter();
      const profiles = parsed.profiles.filter(p => p && typeof p.id === "string" && typeof p.name === "string" && Array.isArray(p.flags)).map(p => ({ ...p, flags: p.flags.filter(f => f && typeof f.key === "string" && validFlagKey(f.key) && isFlagValue(f.key, f.value)) }));
      return profiles.length ? { schema: 1, activeId: profiles.some(p => p.id === parsed.activeId) ? parsed.activeId : profiles[0].id, profiles } : starter();
    } catch { return starter(); }
  });
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<FlagGroup>("all");
  const [keyInput, setKeyInput] = useState("");
  const [valueInput, setValueInput] = useState("");
  const [valueType, setValueType] = useState<"string" | "number" | "boolean">("boolean");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [profileName, setProfileName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [shizuku, setShizuku] = useState<ShizukuStatus | null>(null);
  const [shizukuBusy, setShizukuBusy] = useState(false);
  const [shizukuMessage, setShizukuMessage] = useState("");
  const [shizukuError, setShizukuError] = useState("");

  const refreshShizuku = async () => {
    try {
      const status = await ShizukuBridge.getStatus();
      setShizuku(status);
      setShizukuError("");
    } catch (cause) {
      setShizuku(null);
      setShizukuError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  useEffect(() => { void refreshShizuku(); }, []);

  const connectShizuku = async () => {
    setShizukuBusy(true);
    setShizukuError("");
    setShizukuMessage("");
    try {
      const current = await ShizukuBridge.getStatus();
      setShizuku(current);
      if (!current.running) {
        setShizukuMessage("Start Shizuku from the Shizuku app, then refresh this status.");
        return;
      }
      const result = await ShizukuBridge.requestPermission();
      const updated = await ShizukuBridge.getStatus();
      setShizuku(updated);
      setShizukuMessage(result.granted && updated.permissionGranted
        ? "Shizuku permission granted."
        : "Shizuku permission was not granted.");
    } catch (cause) {
      setShizukuError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setShizukuBusy(false);
    }
  };

  const stageWithShizuku = async () => {
    if (!shizuku?.permissionGranted || !active.flags.length) return;
    setShizukuBusy(true);
    setShizukuError("");
    setShizukuMessage("");
    try {
      const json = JSON.stringify(Object.fromEntries(active.flags), null, 2);
      const result = await ShizukuBridge.stageAndRestart({ json });
      setShizukuMessage(result.message);
    } catch (cause) {
      setShizukuError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setShizukuBusy(false);
      await refreshShizuku();
    }
  };

  const clearShizukuStage = async () => {
    setShizukuBusy(true);
    setShizukuError("");
    setShizukuMessage("");
    try {
      const result = await ShizukuBridge.clearStagedConfig();
      setShizukuMessage(result.removed
        ? "Staged file removed. This does not change Roblox's private app data."
        : "No staged file was removed.");
    } catch (cause) {
      setShizukuError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setShizukuBusy(false);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      setNotice("Profile storage is unavailable right now. Changes remain available until Vela closes; check Android app storage settings.");
    }
  }, [data]);

  const active = data.profiles.find(p => p.id === data.activeId) ?? data.profiles[0];
  const updateActive = (patch: Partial<Profile>) => setData(current => ({
    ...current, profiles: current.profiles.map(p => p.id === active.id ? { ...p, ...patch, updatedAt: Date.now() } : p),
  }));
  const featuredKeys = useMemo(() => new Set(FEATURED_FLAGS.map(flag => flag.key)), []);
  const visibleFlags = useMemo(() => active.flags.filter(flag => flag.key.toLowerCase().includes(query.trim().toLowerCase()) && (group === "all" || (group === "featured" ? featuredKeys.has(flag.key) : getFlagGroup(flag.key) === group))).sort((a, b) => a.key.localeCompare(b.key)), [active.flags, query, group, featuredKeys]);

  const addFlag = () => {
    const key = keyInput.trim();
    if (!validFlagKey(key)) { setError("Use a flag name starting with a letter and containing only letters or numbers (maximum 160 characters)."); return; }
    if (active.flags.some(flag => flag.key === key)) { setError("That flag already exists in this profile."); return; }
    let value: FlagValue;
    if (valueType === "boolean") value = valueInput === "true";
    else if (valueType === "number") {
      value = Number(valueInput);
      if (!valueInput.trim() || !Number.isFinite(value)) { setError("Enter a valid number."); return; }
    } else value = valueInput;
    updateActive({ flags: [...active.flags, { key, value }] });
    setKeyInput(""); setValueInput(""); setError(""); setNotice("Flag added to this Vela profile.");
  };

  const createProfile = () => {
    const name = profileName.trim();
    if (!name) return;
    const profile = { id: newId(), name: name.slice(0, 32), flags: [], updatedAt: Date.now() };
    setData(current => ({ ...current, activeId: profile.id, profiles: [...current.profiles, profile] }));
    setProfileName(""); setError(""); setNotice("New empty profile created.");
  };

  const exportProfile = () => {
    const payload = { app: "Vela FFlags", schema: 1, exportedAt: new Date().toISOString(), profile: active.name, flags: Object.fromEntries(active.flags.map(f => [f.key, f.value])) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a"); anchor.href = url;
    anchor.download = "vela-" + (active.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "profile") + ".json";
    anchor.click(); URL.revokeObjectURL(url); setNotice("Profile exported as JSON.");
  };

  const importProfile = async (file?: File) => {
    if (!file) return;
    try {
      const flags = parseImport(JSON.parse(await file.text()));
      updateActive({ flags }); setError(""); setNotice("Imported " + flags.length + " flags into " + active.name + ".");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not read this JSON file."); }
    finally { if (fileRef.current) fileRef.current.value = ""; }
  };

  const updateFlagValue = (key: string, raw: string, type: "string" | "number" | "boolean") => {
    let value: FlagValue = raw;
    if (type === "boolean") value = raw === "true";
    if (type === "number") {
      value = Number(raw);
      if (!Number.isFinite(value)) { setError("Enter a valid finite number."); return; }
    }
    updateActive({ flags: active.flags.map(f => f.key === key ? { ...f, value } : f) });
    setError("");
  };

  return (
    <section className="px-4 py-5 md:px-8 md:py-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-accent"><SlidersHorizontal className="size-4" /><span className="text-xs font-semibold uppercase tracking-widest">Independent configuration</span></div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">Roblox Editor</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">Manage experimental Fast Flags with string, number, or boolean values. Roblox decides which flags it accepts. Vela does not check Roblox’s allowlist; unsupported flags may be ignored by Roblox.</p>
        </div>
        <span className="rounded-lg border border-line px-3 py-2 font-mono text-xs text-muted">{active.flags.length} flags · {data.profiles.length} profiles</span>
      </header>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.75fr)]">
        <div className="rounded-2xl border border-line bg-panel p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><p className="text-xs uppercase tracking-wider text-muted">Current profile</p><h2 className="mt-1 text-lg font-semibold">{active.name}</h2></div>
            <select aria-label="Select FFlag profile" value={active.id} onChange={e => setData(current => ({ ...current, activeId: e.target.value }))} className="max-w-44 rounded-xl border border-line bg-ink px-3 py-2 text-sm">
              {data.profiles.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="rounded-xl border border-line px-3 py-2 text-sm hover:bg-raised" onClick={exportProfile}><Download className="mr-1 inline size-4" />Export JSON</button>
            <button className="rounded-xl border border-line px-3 py-2 text-sm hover:bg-raised" onClick={() => fileRef.current?.click()}><FileUp className="mr-1 inline size-4" />Import JSON</button>
            <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={e => void importProfile(e.target.files?.[0])} />
            <button className="rounded-xl border border-line px-3 py-2 text-sm text-red-300 hover:bg-raised" disabled={data.profiles.length < 2} onClick={() => {
              if (data.profiles.length < 2) return;
              const remaining = data.profiles.filter(p => p.id !== active.id);
              setData(current => ({ ...current, profiles: remaining, activeId: remaining[0].id })); setNotice("Profile deleted.");
            }}><Trash2 className="mr-1 inline size-4" />Delete profile</button>
          </div>
          <div className="mt-5 border-t border-line pt-4">
            <h3 className="font-medium">Create a flag</h3>
            <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_130px_1fr]">
              <input value={keyInput} onChange={e => setKeyInput(e.target.value)} placeholder="FlagName" aria-label="Flag name" className="min-w-0 rounded-xl border border-line bg-ink px-3 py-3 text-sm" />
              <select value={valueType} onChange={e => setValueType(e.target.value as typeof valueType)} aria-label="Flag value type" className="rounded-xl border border-line bg-ink px-3 py-3 text-sm"><option value="boolean">Boolean</option><option value="number">Number</option><option value="string">String</option></select>
              {valueType === "boolean" ? <select value={valueInput || "false"} onChange={e => setValueInput(e.target.value)} aria-label="Boolean flag value" className="rounded-xl border border-line bg-ink px-3 py-3 text-sm"><option value="false">false</option><option value="true">true</option></select> : <input value={valueInput} onChange={e => setValueInput(e.target.value)} placeholder={valueType === "number" ? "0" : "Value"} aria-label="Flag value" className="min-w-0 rounded-xl border border-line bg-ink px-3 py-3 text-sm" />}
            </div>
            <button onClick={addFlag} className="mt-3 w-full rounded-xl bg-accent px-4 py-3 font-semibold text-accent-ink"><Plus className="mr-1 inline size-4" />Add flag</button>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-[1fr_150px]">
            <div className="flex items-center gap-2 rounded-xl border border-line bg-ink px-3"><Search className="size-4 text-muted" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search flags..." aria-label="Search flags" className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none" /></div>
            <select value={group} onChange={e => setGroup(e.target.value as FlagGroup)} aria-label="Filter flag category" className="rounded-xl border border-line bg-ink px-3 py-3 text-sm">
              <option value="all">All categories</option><option value="featured">Featured</option><option value="graphics">Graphics</option><option value="performance">Performance</option><option value="display">Display</option>
            </select>
          </div>
          {group === "featured" ? (
            <div className="mt-4 space-y-2">
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
                <p className="text-sm font-semibold text-amber-200">Featured community flags</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">Curated from the list you supplied. These are not certified as currently allowlisted or supported on Android. Roblox may ignore them; desktop-only graphics APIs are intentionally not included.</p>
              </div>
              {FEATURED_FLAGS.filter(flag => flag.key.toLowerCase().includes(query.trim().toLowerCase())).map(flag => {
                const added = active.flags.some(item => item.key === flag.key);
                return <div key={flag.key} className="rounded-xl border border-line bg-ink p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="break-all font-mono text-sm">{flag.key}</p>
                      <p className="mt-1 text-xs text-muted">{flag.category} · {typeof flag.value} · {flag.platform}</p>
                      <p className="mt-2 text-xs leading-relaxed text-muted">{flag.description}</p>
                    </div>
                    <button type="button" disabled={added} onClick={() => { updateActive({ flags: [...active.flags, { key: flag.key, value: flag.value }] }); setNotice(flag.key + " added to " + active.name + "."); }} className="shrink-0 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-accent-ink disabled:opacity-40">{added ? "Added" : "Add flag"}</button>
                  </div>
                </div>;
              })}
            </div>
          ) : null}
          <div className="mt-3 space-y-2">
            {visibleFlags.length === 0 ? <p className="rounded-xl border border-dashed border-line px-3 py-8 text-center text-sm text-muted">{active.flags.length ? "No flags match your search." : "This profile is empty. Add a flag or import a JSON file."}</p> : visibleFlags.map(flag => {
              const type = typeof flag.value;
              return <div key={flag.key} className="grid gap-2 rounded-xl border border-line bg-ink p-3 sm:grid-cols-[1fr_150px_auto] sm:items-center">
                <div className="min-w-0"><p className="break-all font-mono text-sm">{flag.key}</p><p className="text-xs text-muted">{type}</p></div>
                {type === "boolean" ? <select aria-label={"Value for " + flag.key} value={String(flag.value)} onChange={e => updateFlagValue(flag.key, e.target.value, "boolean")} className="rounded-lg border border-line bg-panel px-2 py-2 text-sm"><option value="false">false</option><option value="true">true</option></select> : <input aria-label={"Value for " + flag.key} value={String(flag.value)} onChange={e => updateFlagValue(flag.key, e.target.value, type)} className="min-w-0 rounded-lg border border-line bg-panel px-2 py-2 text-sm" />}
                <button aria-label={"Delete " + flag.key} onClick={() => updateActive({ flags: active.flags.filter(f => f.key !== flag.key) })} className="rounded-lg p-2 text-muted hover:bg-raised hover:text-red-300"><Trash2 className="size-4" /></button>
              </div>;
            })}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-panel p-4">
            <h3 className="font-semibold">Profile manager</h3>
            <p className="mt-1 text-sm text-muted">Profiles are stored separately inside Vela's private app data.</p>
            <div className="mt-3 flex gap-2"><input value={profileName} onChange={e => setProfileName(e.target.value)} placeholder="New profile name" maxLength={32} className="min-w-0 flex-1 rounded-xl border border-line bg-ink px-3 py-3 text-sm" /><button onClick={createProfile} disabled={!profileName.trim()} aria-label="Create profile" className="rounded-xl bg-raised px-3 disabled:opacity-40"><Plus className="size-4" /></button></div>
            <ul className="mt-3 space-y-2">{data.profiles.map(p => <li key={p.id} className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2"><button onClick={() => setData(current => ({ ...current, activeId: p.id }))} className="min-w-0 flex-1 text-left"><span className="block truncate text-sm font-medium">{p.name}</span><span className="text-xs text-muted">{p.flags.length} flags</span></button>{p.id === active.id ? <Check className="size-4 text-accent" /> : null}</li>)}</ul>
          </div>
          <div className="rounded-2xl border border-line bg-panel p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2"><ShieldCheck className="size-4 text-accent" /><h3 className="font-semibold">Shizuku integration</h3></div>
              <span className={`rounded-full border px-2 py-1 text-xs ${shizuku?.permissionGranted ? "border-emerald-500/40 text-emerald-300" : "border-line text-muted"}`}>
                {shizuku?.permissionGranted ? "Connected" : shizuku?.running ? "Permission needed" : "Not connected"}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted">
              {shizuku?.running
                ? shizuku.permissionGranted ? "Vela has Shizuku permission." : "Shizuku is running. Grant Vela permission to continue."
                : "Start Shizuku from its app. Vela cannot start the Shizuku service for you."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={ghostBtn} onClick={() => void refreshShizuku()} disabled={shizukuBusy}>
                <RefreshCw className="mr-1 inline size-4" />Refresh
              </button>
              <button type="button" className={primaryBtn} onClick={() => void connectShizuku()} disabled={shizukuBusy}>
                {shizukuBusy ? "Working…" : shizuku?.permissionGranted ? "Check permission" : "Connect / grant access"}
              </button>
            </div>
            <button type="button" className="mt-3 w-full rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-ink disabled:opacity-40"
              onClick={() => void stageWithShizuku()} disabled={shizukuBusy || !shizuku?.permissionGranted || active.flags.length === 0}>
              {shizukuBusy ? "Working…" : "Stage profile & restart Roblox"}
            </button>
            <button type="button" className="mt-2 w-full rounded-xl border border-line px-4 py-2 text-sm text-muted disabled:opacity-40"
              onClick={() => void clearShizukuStage()} disabled={shizukuBusy || !shizuku?.permissionGranted}>
              Remove staged configuration
            </button>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Experimental: writes the selected JSON to /data/local/tmp/ClientAppSettings.json, then restarts the official app. This is not Roblox's private configuration directory, and Vela cannot verify that Roblox reads or applies it.
            </p>
            {shizukuMessage ? <p role="status" className="mt-3 rounded-xl border border-line bg-ink p-3 text-sm text-muted">{shizukuMessage}</p> : null}
            {shizukuError ? <p role="alert" className="mt-3 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-200">{shizukuError}</p> : null}
          </div>
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
            <div className="flex items-center gap-2 text-amber-200"><AlertTriangle className="size-4" /><h3 className="font-semibold">Important limitation</h3></div>
            <p className="mt-2 text-sm leading-relaxed text-muted">Experimental mode disables Vela’s local allowlist validation only. Roblox still controls which flags it accepts and may ignore flags that are not published or supported. Mobile configuration behaviour may differ from desktop. Staging this file through Shizuku does not prove Roblox reads or applies it.</p>
          </div>
          {error ? <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-200">{error}</p> : null}
          {notice ? <p role="status" className="rounded-xl border border-line bg-panel p-3 text-sm text-muted">{notice}</p> : null}
        </aside>
      </div>
    </section>
  );
}


class FFlagEditorBoundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };

  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error.message : String(error) };
  }

  render() {
    if (this.state.error) {
      return (
        <section className="px-4 py-8 md:px-8" role="alert">
          <div className="mx-auto max-w-xl rounded-2xl border border-red-500/30 bg-red-500/5 p-5">
            <h1 className="text-xl font-semibold">Roblox Editor couldn't open</h1>
            <p className="mt-2 text-sm text-muted">Vela caught an error instead of leaving this page blank. Please report this message.</p>
            <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-ink p-3 text-xs">{this.state.error}</pre>
            <button type="button" className="mt-4 rounded-xl border border-line px-4 py-2 text-sm" onClick={() => this.setState({ error: null })}>Try again</button>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}

export function FFlagEditor() {
  return <FFlagEditorBoundary><FFlagEditorContent /></FFlagEditorBoundary>;
}
