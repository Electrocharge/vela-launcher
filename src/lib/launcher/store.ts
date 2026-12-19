import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_PLAYED_ALT, SEED_PLAYED_DAILY } from "@/lib/launcher/format";

export type Account = {
  id: string;
  username: string;
  createdAt: number;
};

export type Instance = {
  id: string;
  name: string;
  versionId: string;
  isolation: boolean;
  accountId: string | null;
  fps: 30 | 60 | 120;
  graphics: number;
  startMuted: boolean;
  freshCache: boolean;
  autoJoinId: string | null;
  favorites: string[];
  recents: string[];
  createdAt: number;
  lastPlayed: number | null;
  boots: number;
  playSeconds: number;
};

export type Phase = "boot" | "home" | "joining" | "place";

export type Running = {
  instanceId: string;
  phase: Phase;
  placeId: string | null;
  startedAt: number;
  autoConsumed: boolean;
};

type NewInstance = {
  name: string;
  versionId: string;
  isolation: boolean;
  accountId: string | null;
};

type LauncherState = {
  hydrated: boolean;
  instances: Instance[];
  accounts: Account[];
  cachedVersionIds: string[];
  bootFast: boolean;
  running: Running | null;
  setHydrated: (value: boolean) => void;
  setBootFast: (value: boolean) => void;
  addAccount: (username: string) => { ok: true } | { ok: false; error: string };
  removeAccount: (id: string) => void;
  createInstance: (input: NewInstance) => string;
  updateInstance: (id: string, patch: Partial<Omit<Instance, "id">>) => void;
  toggleFavorite: (instanceId: string, experienceId: string) => void;
  deleteInstance: (id: string) => void;
  clearInstanceContent: (id: string) => void;
  dropUnusedPackages: () => void;
  resetLauncher: () => void;
  startBoot: (instanceId: string) => void;
  finishBoot: () => void;
  beginJoin: (placeId: string) => void;
  cancelJoin: () => void;
  enterPlace: () => void;
  leavePlace: () => void;
  stopClient: () => void;
};

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Math.random().toString(36).slice(2, 10)}`;
}

const SEED_ACCOUNTS: Account[] = [
  { id: "acct-maple", username: "Maple", createdAt: 1 },
  { id: "acct-juniper", username: "Juniper", createdAt: 2 },
];

function seedInstances(): Instance[] {
  return [
    {
      id: "inst-daily",
      name: "Daily",
      versionId: "live-2714",
      isolation: true,
      accountId: "acct-maple",
      fps: 60,
      graphics: 5,
      startMuted: false,
      freshCache: false,
      autoJoinId: null,
      favorites: ["brookhaven", "doors", "arsenal"],
      recents: ["doors", "brookhaven"],
      createdAt: 1,
      lastPlayed: SEED_PLAYED_DAILY,
      boots: 14,
      playSeconds: 86 * 60,
    },
    {
      id: "inst-beta",
      name: "Beta booth",
      versionId: "beta-2720",
      isolation: true,
      accountId: "acct-juniper",
      fps: 30,
      graphics: 3,
      startMuted: true,
      freshCache: true,
      autoJoinId: "blox-fruits",
      favorites: ["blox-fruits", "adopt-me"],
      recents: ["blox-fruits"],
      createdAt: 2,
      lastPlayed: SEED_PLAYED_ALT,
      boots: 3,
      playSeconds: 24 * 60,
    },
  ];
}

function seedState() {
  return {
    instances: seedInstances(),
    accounts: SEED_ACCOUNTS,
    cachedVersionIds: ["live-2714", "beta-2720"],
    bootFast: false,
  };
}

function normalizeInstance(raw: Instance): Instance {
  return {
    id: raw.id,
    name: raw.name || "Instance",
    versionId: raw.versionId,
    isolation: raw.isolation !== false,
    accountId: raw.accountId ?? null,
    fps: raw.fps === 30 || raw.fps === 120 ? raw.fps : 60,
    graphics: Math.min(10, Math.max(1, raw.graphics || 5)),
    startMuted: Boolean(raw.startMuted),
    freshCache: Boolean(raw.freshCache),
    autoJoinId: raw.autoJoinId ?? null,
    favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
    recents: Array.isArray(raw.recents) ? raw.recents : [],
    createdAt: raw.createdAt || Date.now(),
    lastPlayed: raw.lastPlayed ?? null,
    boots: raw.boots || 0,
    playSeconds: raw.playSeconds || 0,
  };
}

function pushRecent(list: string[], id: string) {
  return [id, ...list.filter((item) => item !== id)].slice(0, 8);
}

export const useLauncher = create<LauncherState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      running: null,
      ...seedState(),
      setHydrated: (value) => set({ hydrated: value }),
      setBootFast: (value) => set({ bootFast: value }),
      addAccount: (username) => {
        const clean = username.trim();
        if (!/^[A-Za-z0-9_]{3,20}$/.test(clean)) {
          return { ok: false, error: "Use 3–20 letters, numbers, or underscores." };
        }
        const exists = get().accounts.some((a) => a.username.toLowerCase() === clean.toLowerCase());
        if (exists) return { ok: false, error: "That profile name is already in the launcher." };
        set((s) => ({
          accounts: [...s.accounts, { id: uid(), username: clean, createdAt: Date.now() }],
        }));
        return { ok: true };
      },
      removeAccount: (id) =>
        set((s) => ({
          accounts: s.accounts.filter((a) => a.id !== id),
          instances: s.instances.map((i) => (i.accountId === id ? { ...i, accountId: null } : i)),
        })),
      createInstance: (input) => {
        const id = uid();
        const instance: Instance = {
          id,
          name: input.name.trim().slice(0, 32) || "Instance",
          versionId: input.versionId,
          isolation: input.isolation,
          accountId: input.accountId,
          fps: 60,
          graphics: 5,
          startMuted: false,
          freshCache: false,
          autoJoinId: null,
          favorites: [],
          recents: [],
          createdAt: Date.now(),
          lastPlayed: null,
          boots: 0,
          playSeconds: 0,
        };
        set((s) => ({
          instances: [instance, ...s.instances],
          cachedVersionIds: s.cachedVersionIds.includes(input.versionId)
            ? s.cachedVersionIds
            : [...s.cachedVersionIds, input.versionId],
        }));
        return id;
      },
      updateInstance: (id, patch) =>
        set((s) => ({
          instances: s.instances.map((i) => (i.id === id ? { ...i, ...patch, id: i.id } : i)),
        })),
      toggleFavorite: (instanceId, experienceId) =>
        set((s) => ({
          instances: s.instances.map((i) => {
            if (i.id !== instanceId) return i;
            const has = i.favorites.includes(experienceId);
            return {
              ...i,
              favorites: has
                ? i.favorites.filter((f) => f !== experienceId)
                : [...i.favorites, experienceId],
            };
          }),
        })),
      deleteInstance: (id) =>
        set((s) => ({
          instances: s.instances.filter((i) => i.id !== id),
          running: s.running?.instanceId === id ? null : s.running,
        })),
      clearInstanceContent: (id) =>
        set((s) => ({
          instances: s.instances.map((i) =>
            i.id === id ? { ...i, favorites: [], recents: [], autoJoinId: null } : i,
          ),
        })),
      dropUnusedPackages: () =>
        set((s) => {
          const used = new Set(s.instances.map((i) => i.versionId));
          return { cachedVersionIds: s.cachedVersionIds.filter((id) => used.has(id)) };
        }),
      resetLauncher: () => set({ ...seedState(), running: null }),
      startBoot: (instanceId) =>
        set({
          running: {
            instanceId,
            phase: "boot",
            placeId: null,
            startedAt: Date.now(),
            autoConsumed: false,
          },
        }),
      finishBoot: () =>
        set((s) => {
          if (!s.running || s.running.phase !== "boot") return s;
          return {
            running: { ...s.running, phase: "home" },
            instances: s.instances.map((i) =>
              i.id === s.running?.instanceId
                ? { ...i, boots: i.boots + 1, lastPlayed: Date.now() }
                : i,
            ),
          };
        }),
      beginJoin: (placeId) =>
        set((s) =>
          s.running?.phase === "home"
            ? { running: { ...s.running, phase: "joining", placeId, autoConsumed: true } }
            : s,
        ),
      cancelJoin: () =>
        set((s) =>
          s.running
            ? { running: { ...s.running, phase: "home", placeId: null, autoConsumed: true } }
            : s,
        ),
      enterPlace: () =>
        set((s) =>
          s.running?.phase === "joining" && s.running.placeId
            ? { running: { ...s.running, phase: "place" } }
            : s,
        ),
      leavePlace: () =>
        set((s) => {
          if (!s.running?.placeId) return s;
          const placeId = s.running.placeId;
          return {
            running: { ...s.running, phase: "home", placeId: null },
            instances: s.instances.map((i) =>
              i.id === s.running?.instanceId
                ? { ...i, recents: pushRecent(i.recents, placeId) }
                : i,
            ),
          };
        }),
      stopClient: () =>
        set((s) => {
          if (!s.running) return s;
          const ran = s.running.phase !== "boot";
          const elapsed = ran
            ? Math.max(1, Math.round((Date.now() - s.running.startedAt) / 1000))
            : 0;
          const id = s.running.instanceId;
          return {
            running: null,
            instances: s.instances.map((i) =>
              i.id === id
                ? {
                    ...i,
                    playSeconds: i.playSeconds + elapsed,
                    lastPlayed: ran ? Date.now() : i.lastPlayed,
                  }
                : i,
            ),
          };
        }),
    }),
    {
      name: "vela-launcher-v1",
      skipHydration: true,
      partialize: (s) => ({
        instances: s.instances,
        accounts: s.accounts,
        cachedVersionIds: s.cachedVersionIds,
        bootFast: s.bootFast,
      }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<LauncherState>;
        return {
          ...current,
          ...saved,
          hydrated: false,
          running: null,
          instances: (saved.instances ?? current.instances).map((item) =>
            normalizeInstance(item),
          ),
          accounts: saved.accounts ?? current.accounts,
          cachedVersionIds: saved.cachedVersionIds ?? current.cachedVersionIds,
          bootFast: saved.bootFast ?? current.bootFast,
        };
      },
    },
  ),
);
