import { useEffect, useMemo, useState } from "react";
import { RobloxLauncher } from "@/lib/roblox";
import { ShizukuBridge, type ShizukuStatus } from "@/lib/shizuku";
import {
  Boxes,
  CircleUserRound,
  Layers,
  Map,
  Menu,
  Play,
  X,
  Settings2,
  SlidersHorizontal,
  Shield,
  Star,
  Trash2,
} from "lucide-react";
import {
  channelLabel,
  EXPERIENCES,
  experienceById,
  VERSIONS,
  versionById,
  type Experience,
} from "@/lib/launcher/catalog";
import {
  dataPath,
  folderMegabytes,
  fmtDuration,
  graphicsLabel,
  relTime,
} from "@/lib/launcher/format";
import { useLauncher } from "@/lib/launcher/store";
import { ClientOverlay } from "@/components/launcher/ClientSession";
import { RobloxEditor } from "@/components/launcher/RobloxEditor";
import { ApkImportView } from "@/components/launcher/ApkImportView";
import { VelaStudio } from "@/components/launcher/VelaStudio";
import {
  fieldClass,
  ghostBtn,
  Mark,
  primaryBtn,
  quietBtn,
  Sheet,
  ToggleRow,
} from "@/components/launcher/chrome";

const VELA_LOGO = "data:image/webp;base64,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";

type Tab = "fflags" | "instances" | "setup" | "import";

const TABS: { id: Tab; label: string; icon: typeof Boxes }[] = [
  { id: "instances", label: "Launch", icon: Play },
  { id: "fflags", label: "Roblox Editor", icon: SlidersHorizontal },
  { id: "setup", label: "Customize", icon: Settings2 },
  { id: "import", label: "APK Import", icon: Boxes },
];

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export function LauncherApp() {
  const running = useLauncher((s) => s.running);
  const [tab, setTab] = useState<Tab>("instances");
  const [menuVisible, setMenuVisible] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [showCredits, setShowCredits] = useState(false);
  const [creditsReady, setCreditsReady] = useState(false);
  const [creditsCountdown, setCreditsCountdown] = useState(5);

  useEffect(() => {
    const reveal = window.setTimeout(() => setMenuVisible(true), 1650);
    const remove = window.setTimeout(() => setShowSplash(false), 2250);
    const credits = window.setTimeout(() => setShowCredits(true), 2700);
    return () => { window.clearTimeout(reveal); window.clearTimeout(remove); window.clearTimeout(credits); };
  }, []);

  useEffect(() => {
    if (!showCredits) return;
    setCreditsReady(false);
    setCreditsCountdown(5);
    const startedAt = Date.now();
    const tick = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const remaining = Math.max(0, 5 - elapsed);
      setCreditsCountdown(remaining);
      if (remaining === 0) {
        setCreditsReady(true);
        window.clearInterval(tick);
      }
    }, 100);
    return () => window.clearInterval(tick);
  }, [showCredits]);

  if (running) return <ClientOverlay />;

  return (
    <>
    <div className={menuVisible ? "vela-menu-drop" : "vela-menu-hidden"}>
    <div className="min-h-dvh bg-ink text-fg">
      <div className="mx-auto flex min-h-dvh max-w-6xl">
        <aside className="vela-sidebar sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line px-3 py-5 md:flex">
          <div className="vela-brand flex items-center gap-3 px-2">
            <img src={VELA_LOGO} alt="Vela" className="size-9 shrink-0 rounded-lg object-contain" />
            <div>
              <p className="font-semibold leading-none">Vela</p>
              <p className="mt-1 text-xs text-muted">Roblox companion</p>
            </div>
          </div>
          <nav className="mt-8 flex flex-1 flex-col gap-1">
            {TABS.map((item) => (
              <NavButton key={item.id} item={item} active={tab === item.id} onSelect={setTab} />
            ))}
          </nav>
          <p className="px-2 text-xs leading-relaxed text-muted">
            Manage Roblox configuration profiles and creator tools.
          </p>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="vela-mobile-header sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-ink px-4 py-3 md:hidden">
            <button type="button" onClick={() => setNavOpen(true)} className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-panel text-fg active:scale-95" aria-label="Open navigation" aria-expanded={navOpen} aria-controls="vela-mobile-navigation">
              <Menu className="size-5" />
            </button>
            <img src={VELA_LOGO} alt="Vela" className="size-8 shrink-0 rounded-lg object-contain" />
            <div>
              <p className="font-semibold leading-none">Vela</p>
              <p className="mt-1 text-xs text-muted">FFlag configuration</p>
            </div>
          </header>
          <main key={tab} className="page-transition vela-page-shell">
            {tab === "fflags" ? <RobloxEditor /> : null}
            {tab === "instances" ? <InstancesView /> : null}
            {tab === "builds" ? <BuildsView onCreated={() => setTab("instances")} /> : null}
            {tab === "profiles" ? <ProfilesView /> : null}
            {tab === "places" ? <PlacesView /> : null}
            {tab === "setup" ? <SetupView /> : null}
            {tab === "import" ? <ApkImportView /> : null}
          </main>
        </div>
      </div>
      {navOpen ? (
        <div className="fixed inset-0 z-40 md:hidden" role="presentation">
          <button type="button" className="absolute inset-0 bg-black/60" onClick={() => setNavOpen(false)} aria-label="Close navigation menu" />
          <aside id="vela-mobile-navigation" className="vela-sidebar absolute inset-y-0 left-0 flex w-[min(19rem,85vw)] flex-col border-r border-line bg-panel px-4 py-5 shadow-2xl" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <div className="flex items-center justify-between">
              <div className="vela-brand flex items-center gap-3">
                <img src={VELA_LOGO} alt="Vela" className="size-9 shrink-0 rounded-lg object-contain" />
                <div><p className="font-semibold leading-none">Vela</p><p className="mt-1 text-xs text-muted">Roblox companion</p></div>
              </div>
              <button type="button" onClick={() => setNavOpen(false)} className="grid size-10 place-items-center rounded-xl border border-line text-muted" aria-label="Close navigation"><X className="size-5" /></button>
            </div>
            <nav className="mt-8 flex flex-1 flex-col gap-1">
              {TABS.map((item) => (
                <NavButton key={item.id} item={item} active={tab === item.id} onSelect={(next) => { setTab(next); setNavOpen(false); }} />
              ))}
            </nav>
            <p className="px-2 text-xs leading-relaxed text-muted">Manage Roblox configuration profiles and creator tools.</p>
          </aside>
        </div>
      ) : null}
    </div>
    </div>
    {showSplash ? (
      <div className={menuVisible ? "vela-splash vela-splash-exit" : "vela-splash vela-splash-enter"} aria-label="Vela startup">
        <img
          src={VELA_LOGO}
          alt="Vela logo splash"
          className="vela-splash-logo"
        />
      </div>
    ) : null}
    {showCredits && !showSplash ? (
      <div className="vela-credits-backdrop" role="presentation">
        <section className="vela-credits-card" role="dialog" aria-modal="true" aria-labelledby="vela-credits-title">
          <div className="vela-credits-glow" />
          <div className="relative">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-accent">The people behind Vela</p>
            <h2 id="vela-credits-title" className="mt-2 text-2xl font-semibold tracking-tight">Credits</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">Built with inspiration, open-source work, and a little help along the way.</p>
            <div className="mt-5 space-y-3">
              <a className="vela-credit-link" href="https://github.com/chardxDev/FastStrap" target="_blank" rel="noopener noreferrer">
                <span><strong>FastStrap</strong><small>For inspiration and the FastFlag workflow reference</small></span><span aria-hidden="true">↗</span>
              </a>
              <a className="vela-credit-link" href="https://github.com/Electrocharge" target="_blank" rel="noopener noreferrer">
                <span><strong>me</strong><small>Vela creator · GitHub profile</small></span><span aria-hidden="true">↗</span>
              </a>
              <div className="vela-credit-link">
                <span><strong>LeviLauncher for Android</strong><small>Inspired me to start creating apps for Android, helping set the journey toward Vela in motion.</small></span>
              </div>
            </div>
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
              <p className="text-sm font-semibold text-amber-300">⚠️ Roblox account & moderation disclaimer</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">Roblox controls its own moderation. Vela cannot guarantee protection from warnings, suspensions, or bans. Use Vela and any FFlags or settings at your own risk, and follow Roblox's rules. To the fullest extent permitted by applicable law, Vela's developers are not responsible for Roblox account restrictions or loss of access resulting from your use of Vela or settings you choose to apply.</p>
            </div>
            <div className="mt-4 rounded-xl border border-line bg-ink/70 p-3">
              <p className="text-sm font-medium">AI assistance</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">This project was assisted by ChatGPT.</p>
            </div>
            <button type="button" disabled={!creditsReady} onClick={() => setShowCredits(false)} className="mt-5 w-full rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-ink transition-all active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-45">{creditsReady ? "Let’s go!" : `Please wait ${creditsCountdown} seconds${".".repeat(creditsCountdown)}`}</button>
          </div>
        </section>
      </div>
    ) : null}
    </>
  );
}

function NavButton({
  item,
  active,
  onSelect,
  compact,
}: {
  item: (typeof TABS)[number];
  active: boolean;
  onSelect: (id: Tab) => void;
  compact?: boolean;
}) {
  const Icon = item.icon;
  if (compact) {
    return (
      <button
        type="button"
        onClick={() => onSelect(item.id)}
        className={`vela-nav-mobile flex min-h-14 flex-col items-center justify-center gap-1 text-xs ${active ? "vela-nav-active text-fg" : "text-muted"}`}
        aria-current={active ? "page" : undefined}
      >
        <Icon className="size-5" />
        {item.label}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className={`vela-nav-item flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium ${active ? "vela-nav-active bg-raised text-fg" : "text-muted"}`}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="size-4" />
      {item.label}
    </button>
  );
}

function InstancesView() {
  const [status, setStatus] = useState<{ installed: boolean; packageName: string; versionName: string | null; versionCode: number | null; appLabel: string | null } | null>(null);
  const [checking, setChecking] = useState(true);
  const [launching, setLaunching] = useState(false);
  const [fflagBusy, setFflagBusy] = useState(false);
  const [shizukuStatus, setShizukuStatus] = useState<ShizukuStatus | null>(null);
  const [fflagMessage, setFflagMessage] = useState("");
  const [error, setError] = useState("");

  const refreshStatus = async () => {
    setChecking(true);
    setError("");
    try {
      const result = await RobloxLauncher.getStatus();
      setStatus(result);
    } catch (cause) {
      setStatus(null);
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    void refreshStatus();
    void ShizukuBridge.getStatus().then(setShizukuStatus).catch(() => setShizukuStatus(null));
  }, []);

  const refreshFflagStatus = async () => {
    try { setShizukuStatus(await ShizukuBridge.getStatus()); }
    catch { setShizukuStatus(null); }
  };

  const getActiveFflagJson = () => {
    const raw = localStorage.getItem("vela-fflags-editor-v1");
    if (!raw) throw new Error("No saved FFlag profile was found. Open FFlags and save a profile first.");
    const saved = JSON.parse(raw) as { activeId?: string; profiles?: Array<{ id: string; flags: Array<{ key: string; value: string | number | boolean }> }> };
    const profile = saved.profiles?.find(item => item.id === saved.activeId);
    if (!profile || !Array.isArray(profile.flags) || profile.flags.length === 0) throw new Error("The active FFlag profile is empty. Add flags before launching with FFlags.");
    return JSON.stringify(Object.fromEntries(profile.flags.map(flag => [flag.key, flag.value])), null, 2);
  };

  const launchWithFflags = async () => {
    if (fflagBusy || !status?.installed) return;
    setFflagBusy(true); setError(""); setFflagMessage("");
    try {
      const current = await ShizukuBridge.getStatus();
      setShizukuStatus(current);
      if (!current.permissionGranted) throw new Error(current.running ? "Grant Vela Shizuku permission in the FFlags editor first." : "Start Shizuku, then connect it in the FFlags editor.");
      const json = getActiveFflagJson();
      const result = await ShizukuBridge.stageAndRestart({ json });
      setFflagMessage(result.message);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setFflagBusy(false);
      await refreshFflagStatus();
    }
  };

  const removeFflags = async () => {
    setFflagBusy(true); setError(""); setFflagMessage("");
    try {
      const current = await ShizukuBridge.getStatus();
      setShizukuStatus(current);
      if (!current.permissionGranted) throw new Error("Connect Shizuku and grant Vela permission in the FFlags editor first.");
      const result = await ShizukuBridge.clearStagedConfig();
      setFflagMessage(result.removed ? "Staged FFlags file removed. Roblox has not been modified." : "No staged FFlags file was removed.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setFflagBusy(false);
      await refreshFflagStatus();
    }
  };

  const launchOfficialRoblox = async () => {
    if (launching || !status?.installed) return;
    setLaunching(true);
    setError("");
    try {
      await RobloxLauncher.launch();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      setError(message.includes("ROBLOX_NOT_INSTALLED")
        ? "Roblox is not installed. Install the official app from Google Play first."
        : `Could not launch Roblox: ${message}`);
      await refreshStatus();
    } finally {
      setLaunching(false);
    }
  };

  return (
    <section className="px-4 py-5 md:px-8 md:py-8">
      <header>
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Official app integration</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">Launch Roblox</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">Vela checks for and launches the official Roblox app already installed on this device. It does not clone, repackage, downgrade, or run a second Roblox client.</p>
      </header>
      <aside className="mt-5 max-w-2xl rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
        <h2 className="font-semibold text-amber-100">Important: imported archives are inspection-only</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Files selected in APK Import are checked for metadata but are not installed or used by this launch button.
          Launching here always opens the official Roblox app already installed on Android.
        </p>
      </aside>
      <article className="mt-4 max-w-2xl rounded-2xl border border-line bg-panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Roblox for Android</h2>
            <p className="mt-1 font-mono text-xs text-muted">com.roblox.client</p>
          </div>
          <span className={`rounded-full border px-3 py-1 text-xs ${status?.installed ? "border-emerald-500/40 text-emerald-300" : "border-line text-muted"}`}>
            {checking ? "Checking…" : status?.installed ? "Installed" : status ? "Not installed" : "Status unavailable"}
          </span>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
          <div><dt className="text-muted">App version</dt><dd className="mt-1 font-mono">{status?.versionName ?? "—"}</dd></div>
          <div><dt className="text-muted">Version code</dt><dd className="mt-1 font-mono">{status?.versionCode ?? "—"}</dd></div>
        </dl>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" className={primaryBtn} onClick={() => void launchOfficialRoblox()} disabled={checking || launching || !status?.installed}>
            <Play className="size-4" />
            {launching ? "Opening Roblox…" : "Launch official Roblox"}
          </button>
          <button type="button" className={ghostBtn} onClick={() => void refreshStatus()} disabled={checking}>
            {checking ? "Checking…" : "Refresh status"}
          </button>
        </div>
        {error ? <p role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-200">{error}</p> : null}
      </article>
      <article className="mt-4 max-w-2xl rounded-2xl border border-line bg-panel p-4">
        <div className="flex items-center gap-2"><SlidersHorizontal className="size-5 text-accent" /><div><h2 className="text-lg font-semibold">FFlags</h2><p className="text-xs text-muted">Use the active saved FFlag profile</p></div></div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={primaryBtn} onClick={() => void launchWithFflags()} disabled={checking || fflagBusy || !status?.installed}>
            <Play className="size-4" />{fflagBusy ? "Working…" : "Launch with FFlags"}
          </button>
          <button type="button" className={ghostBtn} onClick={() => void removeFflags()} disabled={fflagBusy || !shizukuStatus?.permissionGranted}>
            <Trash2 className="size-4" />Remove FFlags
          </button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">Requires Shizuku to be running with Vela permission. Connect it in the FFlags editor first. Removing FFlags only removes Vela's staged file; it does not change Roblox's private app data.</p>
        {fflagMessage ? <p role="status" className="mt-3 rounded-xl border border-line bg-ink p-3 text-sm text-muted">{fflagMessage}</p> : null}
      </article>
      <aside className="mt-4 max-w-2xl rounded-2xl border border-line bg-raised p-4">
        <h3 className="font-semibold">About Vela profiles</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">Vela keeps configuration profiles in its own private storage. Roblox currently permits allowlisted local performance settings, but its mobile configuration mechanism is different from desktop. This build does not write into Roblox private files or claim that saved flags have been applied.</p>
      </aside>
    </section>
  );
}
type Draft = {
  versionId: string;
  name: string;
  accountId: string | null;
  isolation: boolean;
  preparing: boolean;
};

function BuildsView({ onCreated }: { onCreated: () => void }) {
  const cached = useLauncher((s) => s.cachedVersionIds);
  const accounts = useLauncher((s) => s.accounts);
  const createInstance = useLauncher((s) => s.createInstance);
  const [draft, setDraft] = useState<Draft | null>(null);

  useEffect(() => {
    if (!draft?.preparing) return;
    const id = window.setTimeout(() => {
      createInstance({
        name: draft.name,
        versionId: draft.versionId,
        isolation: draft.isolation,
        accountId: draft.accountId,
      });
      setDraft(null);
      onCreated();
    }, 1100);
    return () => window.clearTimeout(id);
  }, [createInstance, draft, onCreated]);

  return (
    <section className="px-4 py-5 md:px-8 md:py-8">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Builds</h1>
      <p className="mt-1 max-w-xl text-sm text-muted">
        A build becomes an instance with its own name, profile, and data folder. Packages are registered
        in Vela — this preview does not download the Roblox client.
      </p>
      <ul className="mt-5 space-y-3">
        {VERSIONS.map((version) => {
          const ready = cached.includes(version.id);
          return (
            <li key={version.id} className="rounded-2xl border border-line bg-panel p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-muted">{channelLabel(version.channel)}</p>
                  <h2 className="mt-1 text-lg font-semibold">{version.label}</h2>
                  <p className="mt-1 font-mono text-xs text-muted">{version.build}</p>
                </div>
                <button
                  type="button"
                  className={primaryBtn}
                  onClick={() =>
                    setDraft({
                      versionId: version.id,
                      name: `${channelLabel(version.channel)} ${version.label}`,
                      accountId: accounts[0]?.id ?? null,
                      isolation: true,
                      preparing: false,
                    })
                  }
                >
                  {ready ? "New instance" : "Add build"}
                </button>
              </div>
              <p className="mt-3 text-sm text-muted">{version.notes}</p>
              <p className="mt-2 font-mono text-xs text-muted">
                {version.sizeMb} MB {ready ? "· package cached" : "· not cached yet"}
              </p>
            </li>
          );
        })}
      </ul>
      {draft ? (
        <Sheet title="New instance" onClose={() => (draft.preparing ? undefined : setDraft(null))}>
          <NewInstanceForm
            draft={draft}
            cached={cached.includes(draft.versionId)}
            onChange={setDraft}
            onSubmit={() => setDraft({ ...draft, preparing: true })}
          />
        </Sheet>
      ) : null}
    </section>
  );
}

function NewInstanceForm({
  draft,
  cached,
  onChange,
  onSubmit,
}: {
  draft: Draft;
  cached: boolean;
  onChange: (draft: Draft) => void;
  onSubmit: () => void;
}) {
  const accounts = useLauncher((s) => s.accounts);
  const version = versionById(draft.versionId);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!draft.preparing) onSubmit();
      }}
      className="space-y-4"
    >
      <p className="text-sm text-muted">
        {version ? `${channelLabel(version.channel)} ${version.label}` : "Build"}
        {cached ? " is already cached, so the instance is created immediately." : " will be registered locally, then the instance is created."}
      </p>
      <label className="block text-sm">
        <span className="text-muted">Name</span>
        <input
          value={draft.name}
          onChange={(event) => onChange({ ...draft, name: event.target.value.slice(0, 32) })}
          className={`${fieldClass} mt-1`}
          disabled={draft.preparing}
          required
        />
      </label>
      <div>
        <p className="text-sm text-muted">Profile</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <ProfileChip
            label="Signed out"
            pressed={draft.accountId === null}
            onClick={() => onChange({ ...draft, accountId: null })}
          />
          {accounts.map((account) => (
            <ProfileChip
              key={account.id}
              label={account.username}
              pressed={draft.accountId === account.id}
              onClick={() => onChange({ ...draft, accountId: account.id })}
            />
          ))}
        </div>
      </div>
      <ToggleRow
        on={draft.isolation}
        label="Isolate data"
        hint="Worlds, cache, favorites, and client settings stay in this instance."
        onClick={() => onChange({ ...draft, isolation: !draft.isolation })}
      />
      <button type="submit" className={`${primaryBtn} w-full`} disabled={draft.preparing || !draft.name.trim()}>
        {draft.preparing ? "Preparing instance…" : "Create instance"}
      </button>
    </form>
  );
}

function ProfileChip({
  label,
  pressed,
  onClick,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`h-11 rounded-xl px-3 text-sm font-medium ${pressed ? "bg-accent text-accent-ink" : "border border-line bg-ink text-fg"}`}
    >
      {label}
    </button>
  );
}

function ProfilesView() {
  const accounts = useLauncher((s) => s.accounts);
  const instances = useLauncher((s) => s.instances);
  const addAccount = useLauncher((s) => s.addAccount);
  const removeAccount = useLauncher((s) => s.removeAccount);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  return (
    <section className="px-4 py-5 md:px-8 md:py-8">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Profiles</h1>
      <p className="mt-1 max-w-xl text-sm text-muted">
        A profile is a label for who this instance boots as. Vela never asks for a Roblox password.
      </p>
      <form
        className="mt-5 flex max-w-lg flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          const result = addAccount(name);
          if (!result.ok) {
            setError(result.error);
            return;
          }
          setName("");
          setError("");
        }}
      >
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Profile name"
          aria-label="Profile name"
          className={fieldClass}
        />
        <button type="submit" className={primaryBtn}>
          Add profile
        </button>
      </form>
      {error ? <p className="mt-2 text-sm text-accent">{error}</p> : null}
      <ul className="mt-6 max-w-lg space-y-2">
        {accounts.map((account) => {
          const used = instances.filter((item) => item.accountId === account.id).length;
          return (
            <li key={account.id} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-panel px-4 py-3">
              <div>
                <p className="font-medium">{account.username}</p>
                <p className="text-sm text-muted">
                  {used === 0 ? "Not assigned" : `On ${used} instance${used === 1 ? "" : "s"}`}
                </p>
              </div>
              <button
                type="button"
                className={quietBtn}
                onClick={() => removeAccount(account.id)}
                aria-label={`Remove ${account.username}`}
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function PlacesView() {
  const instances = useLauncher((s) => s.instances);
  const toggleFavorite = useLauncher((s) => s.toggleFavorite);
  const [focus, setFocus] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const selected = instances.find((item) => item.id === focus) ?? instances[0] ?? null;
  const q = query.trim().toLowerCase();
  const list = EXPERIENCES.filter(
    (exp) => !q || exp.name.toLowerCase().includes(q) || exp.genre.toLowerCase().includes(q),
  );

  return (
    <section className="px-4 py-5 md:px-8 md:py-8">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Places</h1>
      <p className="mt-1 max-w-xl text-sm text-muted">
        Pins live in the instance you pick. Another instance will not see them. Player figures are a
        directory snapshot, not a live count.
      </p>
      {selected ? (
        <div className="mt-4 flex gap-2 overflow-x-auto">
          {instances.map((instance) => (
            <ProfileChip
              key={instance.id}
              label={instance.name}
              pressed={instance.id === selected.id}
              onClick={() => setFocus(instance.id)}
            />
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted">Create an instance before pinning places.</p>
      )}
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Filter places"
        aria-label="Filter places"
        className={`${fieldClass} mt-4 max-w-sm`}
      />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {list.map((exp) => (
          <PlaceCard
            key={exp.id}
            exp={exp}
            saved={selected?.favorites.includes(exp.id) ?? false}
            disabled={!selected}
            onToggle={() => selected && toggleFavorite(selected.id, exp.id)}
          />
        ))}
      </div>
    </section>
  );
}

function PlaceCard({
  exp,
  saved,
  disabled,
  onToggle,
}: {
  exp: Experience;
  saved: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-panel">
      <div className={`h-20 bg-raised pat-${exp.pattern}`} />
      <div className="flex items-start gap-3 p-3">
        <div className="min-w-0 flex-1">
          <h2 className="font-medium">{exp.name}</h2>
          <p className="text-sm text-muted">
            {exp.genre} · {exp.creator}
          </p>
          <p className="mt-2 text-sm text-muted">{exp.blurb}</p>
          <p className="mt-2 font-mono text-xs text-muted">Snapshot {exp.traffic}</p>
        </div>
        <button
          type="button"
          className={saved ? primaryBtn : ghostBtn}
          aria-pressed={saved}
          disabled={disabled}
          aria-label={saved ? `Unpin ${exp.name}` : `Pin ${exp.name}`}
          onClick={onToggle}
        >
          <Star className="size-4" />
        </button>
      </div>
    </article>
  );
}

function SetupView() {
  const bootFast = useLauncher((s) => s.bootFast);
  const setBootFast = useLauncher((s) => s.setBootFast);
  const dropUnusedPackages = useLauncher((s) => s.dropUnusedPackages);
  const resetLauncher = useLauncher((s) => s.resetLauncher);
  const [confirm, setConfirm] = useState(false);

  return (
    <>
    <VelaStudio />
    <section className="px-4 py-5 md:px-8 md:py-8">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Launcher settings</h1>
      <div className="mt-5 max-w-xl space-y-3">
        <ToggleRow
          on={bootFast}
          label="Short boot"
          hint="Skip most of the startup log. The client still starts as its own session."
          onClick={() => setBootFast(!bootFast)}
        />
        <article className="rounded-2xl border border-line bg-panel p-4 text-sm leading-relaxed text-muted">
          <h2 className="font-medium text-fg">How a boot works</h2>
          <p className="mt-2">
            Vela keeps a client session per instance. Isolation points that session at its own data
            folder, so favorites, cache, and the signed-in profile do not leak into the next instance.
          </p>
          <p className="mt-2">
            Turning isolation off is the shared folder — the same idea as launching every version into one
            Minecraft data directory. Leave it on if a beta build should not touch your daily instance.
          </p>
          <p className="mt-2">
            This preview runs that session inside Vela. It does not download, unpack, or modify the official
            Roblox app, and it does not inject scripts into it.
          </p>
        </article>
        <button type="button" className={`${ghostBtn} w-full`} onClick={() => dropUnusedPackages()}>
          Drop unused cached builds
        </button>
        {confirm ? (
          <div className="rounded-2xl border border-line bg-panel p-4">
            <p className="text-sm">Reset Vela to the two sample instances? Your added profiles go with them.</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                className={primaryBtn}
                onClick={() => {
                  resetLauncher();
                  setConfirm(false);
                }}
              >
                Reset
              </button>
              <button type="button" className={ghostBtn} onClick={() => setConfirm(false)}>
                Keep
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className={`${quietBtn} px-0`} onClick={() => setConfirm(true)}>
            Reset launcher data
          </button>
        )}
      </div>
    </section>
    </>
  );
}

function InstanceEditor({ id, onClose }: { id: string; onClose: () => void }) {
  const instance = useLauncher((s) => s.instances.find((item) => item.id === id) ?? null);
  const accounts = useLauncher((s) => s.accounts);
  const updateInstance = useLauncher((s) => s.updateInstance);
  const clearInstanceContent = useLauncher((s) => s.clearInstanceContent);
  const deleteInstance = useLauncher((s) => s.deleteInstance);
  const now = useNow();
  const [confirm, setConfirm] = useState(false);

  if (!instance) return null;
  const version = versionById(instance.versionId);
  const megs = folderMegabytes(instance.boots, instance.favorites.length, instance.isolation);

  return (
    <Sheet title={instance.name} onClose={onClose}>
      <div className="space-y-4">
        <label className="block text-sm">
          <span className="text-muted">Name</span>
          <input
            value={instance.name}
            onChange={(event) => updateInstance(id, { name: event.target.value.slice(0, 32) })}
            className={`${fieldClass} mt-1`}
          />
        </label>
        <p className="font-mono text-xs text-muted">
          {version ? `${channelLabel(version.channel)} ${version.label} · ${version.build}` : "Missing build"}
        </p>
        <ToggleRow
          on={instance.isolation}
          label="Isolate data"
          hint="Redirect the client data folder into this instance."
          onClick={() => updateInstance(id, { isolation: !instance.isolation })}
        />
        <p className="font-mono text-xs leading-relaxed break-all text-muted">
          {dataPath(instance.id, instance.isolation)}
          {megs === null ? " · shared" : ` · about ${megs} MB`}
        </p>
        <ToggleRow
          on={instance.freshCache}
          label="Clear cache on boot"
          hint="Drop the content cache before the client starts. Pins and the profile stay."
          onClick={() => updateInstance(id, { freshCache: !instance.freshCache })}
        />
        <ToggleRow
          on={instance.startMuted}
          label="Start muted"
          hint="Applied as a launch option for this instance only."
          onClick={() => updateInstance(id, { startMuted: !instance.startMuted })}
        />
        <div>
          <p className="text-sm text-muted">Profile on boot</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <ProfileChip
              label="Signed out"
              pressed={instance.accountId === null}
              onClick={() => updateInstance(id, { accountId: null })}
            />
            {accounts.map((account) => (
              <ProfileChip
                key={account.id}
                label={account.username}
                pressed={instance.accountId === account.id}
                onClick={() => updateInstance(id, { accountId: account.id })}
              />
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm text-muted">Frame cap</p>
          <div className="mt-2 flex gap-2">
            {([30, 60, 120] as const).map((fps) => (
              <ProfileChip
                key={fps}
                label={`${fps}`}
                pressed={instance.fps === fps}
                onClick={() => updateInstance(id, { fps })}
              />
            ))}
          </div>
        </div>
        <label className="block text-sm">
          <span className="text-muted">
            Graphics {instance.graphics} · {graphicsLabel(instance.graphics)}
          </span>
          <input
            type="range"
            min={1}
            max={10}
            value={instance.graphics}
            onChange={(event) => updateInstance(id, { graphics: Number(event.target.value) })}
            className="mt-3 w-full accent-accent"
            aria-label="Graphics level"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Auto-join</span>
          <select
            value={instance.autoJoinId ?? ""}
            onChange={(event) => updateInstance(id, { autoJoinId: event.target.value || null })}
            className={`${fieldClass} mt-1`}
          >
            <option value="">Open client home</option>
            {EXPERIENCES.map((exp) => (
              <option key={exp.id} value={exp.id}>
                {exp.name}
              </option>
            ))}
          </select>
        </label>
        <p className="text-sm text-muted">
          {instance.boots} boots · {fmtDuration(instance.playSeconds)} in client · last{" "}
          {relTime(instance.lastPlayed, now)}
        </p>
        <button type="button" className={`${ghostBtn} w-full`} onClick={() => clearInstanceContent(id)}>
          Clear pins and recents
        </button>
        {confirm ? (
          <div className="rounded-xl border border-line bg-ink p-3">
            <p className="text-sm">Delete {instance.name} and its folder reference?</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                className={primaryBtn}
                onClick={() => {
                  deleteInstance(id);
                  onClose();
                }}
              >
                Delete
              </button>
              <button type="button" className={ghostBtn} onClick={() => setConfirm(false)}>
                Keep
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className={quietBtn} onClick={() => setConfirm(true)}>
            <Trash2 className="size-4" />
            Delete instance
          </button>
        )}
      </div>
    </Sheet>
  );
}
