import { useEffect, useMemo, useState } from "react";
import { Search, Square, VolumeX } from "lucide-react";
import {
  channelLabel,
  experienceById,
  EXPERIENCES,
  versionById,
  type Experience,
} from "@/lib/launcher/catalog";
import { dataPath, graphicsLabel, processId } from "@/lib/launcher/format";
import { lobbyOf } from "@/lib/launcher/lobby";
import { useLauncher, type Instance } from "@/lib/launcher/store";
import { PlaceStage } from "@/components/launcher/PlaceStage";
import { ghostBtn, primaryBtn, quietBtn } from "@/components/launcher/chrome";

function useInstance(id: string | undefined) {
  return useLauncher((s) => s.instances.find((item) => item.id === id) ?? null);
}

export function ClientOverlay() {
  const running = useLauncher((s) => s.running);
  const instance = useInstance(running?.instanceId);
  if (!running || !instance) return null;
  if (running.phase === "boot") return <BootScreen instance={instance} />;
  if (running.phase === "joining") return <JoinScreen instance={instance} />;
  if (running.phase === "place" && running.placeId) {
    return <PlaceScreen instance={instance} placeId={running.placeId} />;
  }
  return <ClientHome instance={instance} />;
}

function BootScreen({ instance }: { instance: Instance }) {
  const bootFast = useLauncher((s) => s.bootFast);
  const finishBoot = useLauncher((s) => s.finishBoot);
  const stopClient = useLauncher((s) => s.stopClient);
  const account = useLauncher((s) => s.accounts.find((a) => a.id === instance.accountId) ?? null);
  const version = versionById(instance.versionId);
  const [progress, setProgress] = useState(0);
  const duration = bootFast ? 700 : 2800;

  useEffect(() => {
    const started = performance.now();
    let timeout = 0;
    const id = window.setInterval(() => {
      const next = Math.min(1, (performance.now() - started) / duration);
      setProgress(next);
      if (next >= 1) {
        window.clearInterval(id);
        timeout = window.setTimeout(() => finishBoot(), 200);
      }
    }, 40);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(timeout);
    };
  }, [duration, finishBoot]);

  const lines = useMemo(() => {
    const path = dataPath(instance.id, instance.isolation);
    const profile = account ? account.username : "signed out";
    const build = version ? `${channelLabel(version.channel)} ${version.label}` : "unknown build";
    return [
      { at: 0.05, text: `runtime   vela  attached` },
      { at: 0.22, text: `build     ${build}` },
      { at: 0.4, text: `folder    ${path}` },
      {
        at: 0.55,
        text: instance.isolation ? "isolate  on   data stays in this instance" : "isolate  off  using the shared folder",
      },
      {
        at: 0.7,
        text: instance.freshCache ? "cache     cleared before start" : "cache     kept from the last boot",
      },
      {
        at: 0.82,
        text: `options   gfx ${instance.graphics}   ${instance.fps} fps   ${instance.startMuted ? "muted" : "sound on"}`,
      },
      { at: 0.93, text: `profile   ${profile}` },
      { at: 1, text: `process   ${processId(instance.id)}   client session up` },
    ].filter((line) => progress + 0.001 >= line.at);
  }, [account, instance, progress, version]);

  return (
    <main className="flex min-h-dvh flex-col bg-ink px-5 py-6 md:px-10">
      <p className="font-mono text-xs tracking-wide text-muted">Vela client boot</p>
      <h1 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight md:text-5xl">{instance.name}</h1>
      <p className="mt-2 max-w-lg text-muted">
        Starting a fresh client for this instance. It does not open the Roblox icon on your phone.
      </p>
      <div className="mt-8 h-1.5 w-full max-w-xl overflow-hidden rounded-full bg-raised" aria-hidden="true">
        <div className="h-full bg-accent" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <p className="mt-3 font-mono text-sm text-fg">{Math.round(progress * 100)}%</p>
      <ol className="mt-6 max-w-3xl flex-1 space-y-1 font-mono text-sm break-all text-muted">
        {lines.map((line) => (
          <li key={line.text}>{line.text}</li>
        ))}
      </ol>
      <div className="mt-6">
        <button type="button" className={quietBtn} onClick={() => stopClient()}>
          Cancel boot
        </button>
        <button type="button" className={`${ghostBtn} ml-2`} onClick={() => finishBoot()}>
          Skip
        </button>
      </div>
    </main>
  );
}

function ClientHome({ instance }: { instance: Instance }) {
  const account = useLauncher((s) => s.accounts.find((a) => a.id === instance.accountId) ?? null);
  const beginJoin = useLauncher((s) => s.beginJoin);
  const stopClient = useLauncher((s) => s.stopClient);
  const version = versionById(instance.versionId);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  useEffect(() => {
    if (!instance.autoJoinId) return;
    const running = useLauncher.getState().running;
    if (!running || running.autoConsumed || running.phase !== "home") return;
    const timeout = window.setTimeout(() => beginJoin(instance.autoJoinId as string), 900);
    return () => window.clearTimeout(timeout);
  }, [beginJoin, instance.autoJoinId, instance.id]);

  const match = (exp: Experience) =>
    !q || exp.name.toLowerCase().includes(q) || exp.genre.toLowerCase().includes(q);

  const favorites = instance.favorites
    .map((id) => experienceById(id))
    .filter((exp): exp is Experience => Boolean(exp))
    .filter(match);
  const recents = instance.recents
    .map((id) => experienceById(id))
    .filter((exp): exp is Experience => Boolean(exp))
    .filter(match);
  const rest = EXPERIENCES.filter((exp) => !instance.favorites.includes(exp.id)).filter(match);

  return (
    <main className="flex min-h-dvh flex-col bg-ink">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-6">
        <div className="min-w-0">
          <p className="font-mono text-xs text-accent">pid {processId(instance.id)} \u00b7 running</p>
          <h1 className="truncate text-lg font-semibold">{instance.name}</h1>
        </div>
        <button type="button" className={ghostBtn} onClick={() => stopClient()}>
          <Square className="size-4" />
          Stop client
        </button>
      </header>
      <div className="grid flex-1 md:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="border-b border-line px-4 py-4 md:border-r md:border-b-0 md:px-5">
          <p className="text-sm text-muted">This process only reads this instance.</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-muted">Build</dt>
              <dd className="font-medium">
                {version ? `${channelLabel(version.channel)} ${version.label}` : "Missing build"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Profile</dt>
              <dd className="font-medium">{account ? account.username : "Signed out"}</dd>
            </div>
            <div>
              <dt className="text-muted">Graphics</dt>
              <dd className="font-medium">
                {graphicsLabel(instance.graphics)} \u00b7 {instance.fps} fps
                {instance.startMuted ? " \u00b7 muted" : ""}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Data folder</dt>
              <dd className="font-mono text-xs leading-relaxed break-all text-fg">
                {dataPath(instance.id, instance.isolation)}
              </dd>
            </div>
          </dl>
          {version && version.channel !== "live" ? (
            <p className="mt-4 rounded-xl border border-line bg-raised px-3 py-2 text-sm text-muted">
              {channelLabel(version.channel)} build. Places may fail to join. Isolation keeps that
              failure out of your other instances.
            </p>
          ) : null}
        </aside>
        <section className="px-4 py-5 md:px-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Client home</h2>
              <p className="mt-1 text-sm text-muted">
                Favorites and recents were loaded from this folder only.
              </p>
            </div>
            {instance.startMuted ? (
              <span className="inline-flex items-center gap-1 text-sm text-muted">
                <VolumeX className="size-4" /> Muted
              </span>
            ) : null}
          </div>
          <label className="mt-4 flex h-11 items-center gap-2 rounded-xl border border-line bg-panel px-3">
            <Search className="size-4 text-muted" />
            <span className="sr-only">Search places</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search places"
              className="h-full w-full bg-transparent text-fg outline-none placeholder:text-muted"
            />
          </label>
          {q && favorites.length + recents.length + rest.length === 0 ? (
            <p className="mt-6 text-sm text-muted">Nothing in this client matches.</p>
          ) : null}
          {q ? (
            <PlaceRow title="Matches" items={[...favorites, ...recents, ...rest]} onJoin={beginJoin} />
          ) : (
            <>
              <PlaceRow title="Recent in this instance" items={recents} onJoin={beginJoin} />
              <PlaceRow title="Favorites" items={favorites} onJoin={beginJoin} />
              <PlaceRow title="Directory" items={rest} onJoin={beginJoin} />
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function PlaceRow({
  title,
  items,
  onJoin,
}: {
  title: string;
  items: Experience[];
  onJoin: (id: string) => void;
}) {
  if (!items.length) return null;
  const unique = items.filter((item, index) => items.findIndex((other) => other.id === item.id) === index);
  return (
    <div className="mt-6">
      <h3 className="text-sm font-medium text-muted">{title}</h3>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {unique.map((exp) => (
          <button
            key={`${title}-${exp.id}`}
            type="button"
            onClick={() => onJoin(exp.id)}
            className="overflow-hidden rounded-2xl border border-line bg-panel text-left"
          >
            <div className={`h-16 bg-raised pat-${exp.pattern}`} />
            <div className="px-3 py-3">
              <p className="font-medium">{exp.name}</p>
              <p className="text-sm text-muted">
                {exp.genre} \u00b7 {exp.creator}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function JoinScreen({ instance }: { instance: Instance }) {
  const placeId = useLauncher((s) => s.running?.placeId ?? null);
  const enterPlace = useLauncher((s) => s.enterPlace);
  const cancelJoin = useLauncher((s) => s.cancelJoin);
  const bootFast = useLauncher((s) => s.bootFast);
  const exp = placeId ? experienceById(placeId) : null;
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = bootFast ? 500 : 1400;
    const started = performance.now();
    let timeout = 0;
    const id = window.setInterval(() => {
      const next = Math.min(1, (performance.now() - started) / duration);
      setProgress(next);
      if (next >= 1) {
        window.clearInterval(id);
        timeout = window.setTimeout(() => enterPlace(), 120);
      }
    }, 40);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(timeout);
    };
  }, [bootFast, enterPlace]);

  return (
    <main className="flex min-h-dvh flex-col items-start justify-center bg-ink px-5 py-8 md:px-10">
      <p className="font-mono text-xs text-muted">Joining from {instance.name}</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">{exp?.name ?? "Unknown place"}</h1>
      <p className="mt-2 max-w-md text-muted">{exp?.blurb}</p>
      <div className="mt-8 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-raised">
        <div className="h-full bg-accent" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <p className="mt-3 font-mono text-sm text-muted">
        {progress < 0.45 ? "Requesting a server for this instance" : "Spawning"}
      </p>
      <button type="button" className={`${quietBtn} mt-6`} onClick={() => cancelJoin()}>
        Cancel join
      </button>
    </main>
  );
}

function PlaceScreen({ instance, placeId }: { instance: Instance; placeId: string }) {
  const exp = experienceById(placeId);
  const leavePlace = useLauncher((s) => s.leavePlace);
  const stopClient = useLauncher((s) => s.stopClient);
  const account = useLauncher((s) => s.accounts.find((a) => a.id === instance.accountId) ?? null);
  const you = account?.username ?? "Guest";
  const seedKey = `${instance.id}:${placeId}`;
  const lobby = useMemo(() => lobbyOf(seedKey), [seedKey]);
  const [chat, setChat] = useState<{ name: string; text: string }[]>([]);
  const [draft, setDraft] = useState("");

  const opening = useMemo(() => {
    const first = lobby.others[0];
    const second = lobby.others[1];
    return [
      first ? { name: first, text: "in" } : null,
      second ? { name: second, text: "this lobby is just us" } : null,
    ].filter((line): line is { name: string; text: string } => Boolean(line));
  }, [lobby.others]);

  const lines = [...opening, ...chat];

  return (
    <main className="flex min-h-dvh flex-col bg-ink">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{exp?.name ?? "Place"}</p>
          <p className="truncate font-mono text-xs text-muted">
            {instance.name} \u00b7 server {lobby.server} \u00b7 not shared with other instances
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" className={ghostBtn} onClick={() => leavePlace()}>
            Leave
          </button>
          <button type="button" className={primaryBtn} onClick={() => stopClient()}>
            Stop
          </button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <PlaceStage seedKey={seedKey} you={you} />
        <aside className="flex h-64 flex-col border-t border-line md:h-auto md:w-80 md:border-t-0 md:border-l">
          <div className="border-b border-line px-3 py-3">
            <p className="text-sm font-medium">In this server</p>
            <ul className="mt-2 space-y-1 text-sm text-muted">
              <li className="text-fg">{you} \u00b7 you</li>
              {lobby.others.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto px-3 py-3 text-sm">
            {lines.map((line, index) => (
              <p key={`${line.name}-${index}`}>
                <span className="text-muted">{line.name}</span> {line.text}
              </p>
            ))}
          </div>
          <form
            className="flex gap-2 border-t border-line p-3"
            onSubmit={(event) => {
              event.preventDefault();
              const text = draft.trim();
              if (!text) return;
              setChat((prev) => [...prev, { name: you, text }]);
              setDraft("");
            }}
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Local chat"
              className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-ink px-3 text-fg outline-none"
              aria-label="Local chat"
            />
            <button type="submit" className={ghostBtn}>
              Send
            </button>
          </form>
        </aside>
      </div>
    </main>
  );
}
