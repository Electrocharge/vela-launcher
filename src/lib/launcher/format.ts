export function relTime(ts: number | null, now: number) {
  const played = resolvePlayed(ts, now);
  if (played === null) return "Never booted";
  const s = Math.max(0, Math.round((now - played) / 1000));
  if (s < 45) return "Just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 36) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

/** Negative timestamps are offsets from now, used by the first-run seed. */
export function resolvePlayed(ts: number | null, now: number) {
  if (ts === null) return null;
  if (ts < 0) return now + ts;
  return ts;
}

export function fmtDuration(totalSeconds: number) {
  const sec = Math.max(0, Math.round(totalSeconds));
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem === 0 ? `${h}h` : `${h}h ${rem}m`;
}

export function dataPath(instanceId: string, isolation: boolean) {
  if (!isolation) return "Android/data/app.vela.launcher/files/shared";
  return `Android/data/app.vela.launcher/files/instances/${instanceId.slice(0, 8)}`;
}

export function graphicsLabel(level: number) {
  if (level <= 2) return "Low";
  if (level <= 4) return "Balanced";
  if (level <= 7) return "High";
  return "Max";
}

export function folderMegabytes(boots: number, favorites: number, isolation: boolean) {
  if (!isolation) return null;
  return 86 + boots * 11 + favorites * 6;
}

export function processId(instanceId: string) {
  let h = 0;
  for (const char of instanceId) h = (Math.imul(h, 33) + char.charCodeAt(0)) >>> 0;
  return 1400 + (h % 7600);
}

const HOUR = 60 * 60 * 1000;

export const SEED_PLAYED_DAILY = -2 * HOUR;
export const SEED_PLAYED_ALT = -26 * HOUR;
