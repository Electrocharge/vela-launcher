export type Channel = "live" | "beta" | "canary";

export type VersionInfo = {
  id: string;
  channel: Channel;
  label: string;
  build: string;
  sizeMb: number;
  notes: string;
};

export type Experience = {
  id: string;
  name: string;
  creator: string;
  genre: string;
  traffic: string;
  pattern: 0 | 1 | 2 | 3 | 4;
  blurb: string;
};

export const VERSIONS: VersionInfo[] = [
  {
    id: "live-2714",
    channel: "live",
    label: "2.714.591",
    build: "vela-live-8c1e",
    sizeMb: 186,
    notes: "Current live channel. Use this for everyday instances.",
  },
  {
    id: "live-2702",
    channel: "live",
    label: "2.702.114",
    build: "vela-live-41aa",
    sizeMb: 184,
    notes: "Previous live channel. Kept for places that lag a week behind.",
  },
  {
    id: "beta-2720",
    channel: "beta",
    label: "2.720.044",
    build: "vela-beta-b77e",
    sizeMb: 191,
    notes: "Beta channel. Client settings and cache should stay isolated.",
  },
  {
    id: "canary-2726",
    channel: "canary",
    label: "2.726.008",
    build: "vela-canary-0ea4",
    sizeMb: 198,
    notes: "Canary channel. Expect broken joins. Do not share its folder.",
  },
];

export const EXPERIENCES: Experience[] = [
  {
    id: "brookhaven",
    name: "Brookhaven",
    creator: "Wolfpaq",
    genre: "Roleplay",
    traffic: "412K",
    pattern: 0,
    blurb: "Neighborhood roleplay. Houses, jobs, and a driveway full of cars.",
  },
  {
    id: "blox-fruits",
    name: "Blox Fruits",
    creator: "Gamer Robot",
    genre: "Adventure",
    traffic: "188K",
    pattern: 1,
    blurb: "Island hopping and fruit abilities. Heavy on content cache.",
  },
  {
    id: "adopt-me",
    name: "Adopt Me",
    creator: "DreamCraft",
    genre: "Roleplay",
    traffic: "96K",
    pattern: 2,
    blurb: "Pets, trades, and a house that fills the instance cache fast.",
  },
  {
    id: "doors",
    name: "DOORS",
    creator: "LSplash",
    genre: "Horror",
    traffic: "54K",
    pattern: 3,
    blurb: "A hallway of doors. Short sessions, sharp restarts.",
  },
  {
    id: "arsenal",
    name: "Arsenal",
    creator: "ROLVe",
    genre: "Shooter",
    traffic: "41K",
    pattern: 4,
    blurb: "Quick rounds and a new weapon every life.",
  },
  {
    id: "tower",
    name: "Tower of Hell",
    creator: "YXCeptional",
    genre: "Obby",
    traffic: "33K",
    pattern: 0,
    blurb: "A tower that rebuilds itself. Good for a throwaway instance.",
  },
  {
    id: "garden",
    name: "Grow a Garden",
    creator: "The Garden Game",
    genre: "Simulator",
    traffic: "210K",
    pattern: 1,
    blurb: "Plant, harvest, expand. Long sessions on one profile.",
  },
  {
    id: "mm2",
    name: "Murder Mystery 2",
    creator: "Nikilis",
    genre: "Mystery",
    traffic: "47K",
    pattern: 2,
    blurb: "Innocent, sheriff, or murderer. Rounds are a few minutes.",
  },
  {
    id: "royale",
    name: "Royale High",
    creator: "callmehbob",
    genre: "Roleplay",
    traffic: "62K",
    pattern: 3,
    blurb: "Campus days, classes, and a closet that never ends.",
  },
  {
    id: "petsim",
    name: "Pet Simulator 99",
    creator: "BIG Games",
    genre: "Simulator",
    traffic: "28K",
    pattern: 4,
    blurb: "Hatch, grind, change zones. Keep this off your canary build.",
  },
];

export function versionById(id: string) {
  return VERSIONS.find((v) => v.id === id) ?? null;
}

export function experienceById(id: string) {
  return EXPERIENCES.find((e) => e.id === id) ?? null;
}

export function channelLabel(channel: Channel) {
  if (channel === "live") return "Live";
  if (channel === "beta") return "Beta";
  return "Canary";
}
