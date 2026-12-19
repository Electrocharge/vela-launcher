const NAMES = [
  "Kai",
  "Noor",
  "Sable",
  "Vesper",
  "Remy",
  "Io",
  "Quill",
  "Nim",
  "Arlo",
  "Tess",
  "Pax",
  "Briar",
  "Sol",
  "Wren",
  "Indra",
];

export function hashSeed(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function lobbyOf(seedKey: string) {
  const rng = mulberry32(hashSeed(seedKey));
  const count = 4 + Math.floor(rng() * 3);
  const pool = [...NAMES];
  const others: string[] = [];
  for (let i = 0; i < count && pool.length; i += 1) {
    const index = Math.floor(rng() * pool.length);
    others.push(pool.splice(index, 1)[0] ?? "Guest");
  }
  const server = (hashSeed(seedKey) % 9000) + 1000;
  return { others, server };
}
