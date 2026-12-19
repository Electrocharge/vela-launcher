import { useEffect, useMemo, useState } from "react";
import { RobloxLauncher } from "@/lib/roblox";
import {
  Boxes,
  CircleUserRound,
  Layers,
  Map,
  Play,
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
import { FFlagEditor } from "@/components/launcher/FFlagEditor";
import { FFlagEditor } from "@/components/launcher/FFlagEditor";
import {
  fieldClass,
  ghostBtn,
  Mark,
  primaryBtn,
  quietBtn,
  Sheet,
  ToggleRow,
} from "@/components/launcher/chrome";

type Tab = "fflags" | "instances" | "builds" | "profiles" | "places" | "setup";

const TABS: { id: Tab; label: string; icon: typeof Boxes }[] = [
  { id: "fflags", label: "FFlags", icon: SlidersHorizontal },
  { id: "instances", label: "Instances", icon: Boxes },
  { id: "builds", label: "Builds", icon: Layers },
  { id: "profiles", label: "Profiles", icon: CircleUserRound },
  { id: "places", label: "Places", icon: Map },
  { id: "setup", label: "Setup", icon: Settings2 },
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
  const [tab, setTab] = useState<Tab>("fflags");
  const [editId, setEditId] = useState<string | null>(null);

  if (running) return <ClientOverlay />;

  return (
    <div className="min-h-dvh bg-ink text-fg">
      <div className="mx-auto flex min-h-dvh max-w-6xl">
        <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r border-line px-3 py-5 md:flex">
          <div className="flex items-center gap-3 px-2">
            <Mark className="size-9" />
            <div>
              <p className="font-semibold leading-none">Vela</p>
              <p className="mt-1 text-xs text-muted">FFlag configuration</p>
            </div>
          </div>
          <nav className="mt-8 flex flex-1 flex-col gap-1">
            {TABS.map((item) => (
              <NavButton key={item.id} item={item} active={tab === item.id} onSelect={setTab} />
            ))}
          </nav>
          <p className="px-2 text-xs leading-relaxed text-muted">
            Manage independent FFlag profiles without modifying Roblox.
          </p>
        </aside>
        <div className="min-w-0 flex-1 pb-20 md:pb-0">
          <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-ink px-4 py-3 md:hidden">
            <Mark className="size-8" />
            <div>
              <p className="font-semibold leading-none">Vela</p>
              <p className="mt-1 text-xs text-muted">FFlag configuration</p>
            </div>
          </header>
          {tab === "fflags" ? <FFlagEditor /> : null}
          {tab === "instances" ? <InstancesView onEdit={setEditId} /> : null}
          {tab === "builds" ? <BuildsView onCreated={() => setTab("instances")} /> : null}
          {tab === "profiles" ? <ProfilesView /> : null}
          {tab === "places" ? <PlacesView /> : null}
          {tab === "setup" ? <SetupView /> : null}
        </div>
      </div>
      <nav className="nav-safe fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t border-line bg-panel md:hidden">
        {TABS.map((item) => (
          <NavButton key={item.id} item={item} active={tab === item.id} onSelect={setTab} compact />
        ))}
      </nav>
      {editId ? <InstanceEditor id={editId} onClose={() => setEditId(null)} /> : null}
    </div>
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
        className={`flex min-h-14 flex-col items-center justify-center gap-1 text-xs ${active ? "text-fg" : "text-muted"}`}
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
      className={`flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium ${active ? "bg-raised text-fg" : "text-muted"}`}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="size-4" />
      {item.label}
    </button>
  );
}

function InstancesView({ onEdit }: { onEdit: (id: string) => void }) {
  const instances = useLauncher((s) => s.instances);
  const accounts = useLauncher((s) => s.accounts);
  const now = useNow();
  const [launching, setLaunching] = useState(false);
  const launchRealRoblox = async () => {
    if (launching) return;
    setLaunching(true);
    try {
      await RobloxLauncher.launch();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      window.alert(message.includes("ROBLOX_NOT_INSTALLED")
        ? "Roblox is not installed. Install the official Roblox app, then try again."
        : `Could not launch Roblox: ${message}`);
    } finally {
      setLaunching(false);
    }
  };
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const sorted = useMemo(() => {
    return [...instances]
      .filter((item) => !q || item.name.toLowerCase().includes(q))
      .sort((a, b) => (b.lastPlayed ?? -1e15) - (a.lastPlayed ?? -1e15));
  }, [instances, q]);

  return (
    <section className="px-4 py-5 md:px-8 md:py-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Instances</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Vela opens the real Roblox app installed on your device. Instance profiles are launcher labels only.
          </p>
        </div>
        <p className="font-mono text-xs text-muted">{instances.length} on device</p>
      </header>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Filter instances"
        aria-label="Filter instances"
        className={`${fieldClass} mt-4 max-w-sm`}
      />
      {sorted.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-line px-4 py-8 text-sm text-muted">
          {instances.length === 0
            ? "No instances yet. Add an instance, then launch Roblox from here."
            : "No instance uses that name."}
        </p>
      ) : (
        <div className="mt-5 grid gap-3 lg:grid-cols-2">
          {sorted.map((instance) => {
            const version = versionById(instance.versionId);
            const account = accounts.find((item) => item.id === instance.accountId);
            return (
              <article key={instance.id} className="flex flex-col rounded-2xl border border-line bg-panel p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold">{instance.name}</h2>
                    <p className="mt-1 font-mono text-sm text-muted">
                      {version ? `${version.label} · ${version.build}` : "Missing build"}
                    </p>
                  </div>
                  <span className="rounded-md border border-line px-2 py-1 font-mono text-xs text-muted">
                    {version ? channelLabel(version.channel) : "—"}
                  </span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-muted">Folder</dt>
                    <dd className="mt-1 flex items-center gap-1 font-medium">
                      <Shield className="size-4 text-accent" />
                      {instance.isolation ? "Isolated" : "Shared"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Profile</dt>
                    <dd className="mt-1 font-medium">{account ? account.username : "Signed out"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Last boot</dt>
                    <dd className="mt-1 font-medium">{relTime(instance.lastPlayed, now)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Time in client</dt>
                    <dd className="mt-1 font-medium">{fmtDuration(instance.playSeconds)}</dd>
                  </div>
                </dl>
                {instance.autoJoinId ? (
                  <p className="mt-3 text-sm text-muted">
                    Auto-joins {experienceById(instance.autoJoinId)?.name ?? "a place"}
                  </p>
                ) : null}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button type="button" className={ghostBtn} onClick={() => onEdit(instance.id)}>
                    Details
                  </button>
                  <button
                    type="button"
                    className={primaryBtn}
                    aria-label={`Launch Roblox from ${instance.name}`}
                    onClick={launchRealRoblox}
                    disabled={launching}
                  >
                    <Play className="size-4" />
                    {launching ? "Opening…" : "Play Roblox"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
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
    <section className="px-4 py-5 md:px-8 md:py-8">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Setup</h1>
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
