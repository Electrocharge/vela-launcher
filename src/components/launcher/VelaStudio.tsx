import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CloudSun,
  Gauge,
  ImagePlus,
  MonitorSmartphone,
  Palette,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { ghostBtn, primaryBtn, ToggleRow } from "@/components/launcher/chrome";

type StudioTab = "appearance" | "skybox" | "display" | "performance";
type Theme = "midnight" | "amoled" | "dusk";
type Accent = "ember" | "violet" | "cyan";
type Texture = "none" | "grid" | "grain" | "aurora";

const STORAGE_KEY = "vela-studio-preferences-v1";

const accents: Record<Accent, string> = {
  ember: "#ff684a",
  violet: "#a78bfa",
  cyan: "#55d6e8",
};

const textureNames: { id: Texture; label: string; description: string }[] = [
  { id: "none", label: "Clean", description: "Minimal, flat surfaces" },
  { id: "grid", label: "Grid", description: "Subtle technical pattern" },
  { id: "grain", label: "Grain", description: "Soft dotted texture" },
  { id: "aurora", label: "Aurora", description: "Gentle colour glow" },
];

const tabs: { id: StudioTab; label: string; icon: typeof Palette }[] = [
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "skybox", label: "Skybox Studio", icon: CloudSun },
  { id: "display", label: "Display", icon: MonitorSmartphone },
  { id: "performance", label: "Performance", icon: Gauge },
];

function readPreferences() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as {
      theme?: Theme; accent?: Accent; texture?: Texture; reduceMotion?: boolean;
    };
  } catch {
    // Ignore invalid or unavailable local preferences.
  }
  return {};
}

export function VelaStudio() {
  const initial = useMemo(readPreferences, []);
  const [active, setActive] = useState<StudioTab>("appearance");
  const [theme, setTheme] = useState<Theme>(initial.theme ?? "midnight");
  const [accent, setAccent] = useState<Accent>(initial.accent ?? "ember");
  const [texture, setTexture] = useState<Texture>(initial.texture ?? "aurora");
  const [reduceMotion, setReduceMotion] = useState(Boolean(initial.reduceMotion));
  const [skyboxName, setSkyboxName] = useState("");
  const [skyboxUrl, setSkyboxUrl] = useState("");
  const [stretch, setStretch] = useState(100);
  const [checklist, setChecklist] = useState([false, false, false]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.velaTheme = theme;
    root.dataset.velaTexture = texture;
    root.style.setProperty("--vela-accent", accents[accent]);
    root.style.setProperty("--color-accent", accents[accent]);
    root.style.setProperty("--color-accent-ink", "#08090c");
    root.classList.toggle("vela-reduce-motion", reduceMotion);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, accent, texture, reduceMotion }));
    } catch {
      // Preferences still apply for this session if storage is unavailable.
    }
  }, [theme, accent, texture, reduceMotion]);

  useEffect(() => () => {
    if (skyboxUrl) URL.revokeObjectURL(skyboxUrl);
  }, [skyboxUrl]);

  const pickSkybox = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (file.size > 12 * 1024 * 1024) {
      setSkyboxName("Image is too large (12 MB maximum)");
      return;
    }
    setSkyboxUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return URL.createObjectURL(file);
    });
    setSkyboxName(file.name);
  };

  const toggleChecklist = (index: number) =>
    setChecklist((items) => items.map((item, i) => i === index ? !item : item));

  return (
    <section className="px-4 py-5 md:px-8 md:py-8">
      <header className="studio-hero relative overflow-hidden rounded-3xl border border-line p-5 md:p-7">
        <div className="relative z-10 max-w-xl">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            <Sparkles className="size-4" /> Vela Studio
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">Make Vela yours.</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            A personal control room for Vela's look, previews and device setup.
            These customisations affect Vela itself, not Roblox's protected client assets.
          </p>
        </div>
        <div className="studio-orb pointer-events-none absolute -right-12 -top-20 size-64 rounded-full" />
      </header>

      <nav className="studio-tabs mt-5 flex gap-2 overflow-x-auto pb-1" aria-label="Studio sections">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => setActive(id)}
            className={`studio-tab ${active === id ? "studio-tab-active" : ""}`}
            aria-pressed={active === id}>
            <Icon className="size-4" /> <span>{label}</span>
          </button>
        ))}
      </nav>

      <div key={active} className="studio-panel mt-4">
        {active === "appearance" && (
          <div className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
            <article className="studio-card">
              <div className="flex items-center gap-2"><Palette className="size-5 text-accent" /><h2 className="text-lg font-semibold">Interface theme</h2></div>
              <p className="mt-1 text-sm text-muted">Choose the atmosphere for the entire launcher.</p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {([
                  ["midnight", "Midnight", "#151b25"],
                  ["amoled", "AMOLED", "#050607"],
                  ["dusk", "Dusk", "#211b2c"],
                ] as [Theme, string, string][]).map(([id, label, color]) => (
                  <button key={id} type="button" onClick={() => setTheme(id)}
                    className={`theme-swatch ${theme === id ? "theme-swatch-active" : ""}`}>
                    <span className="block h-12 rounded-lg border border-white/10" style={{ background: color }} />
                    <span className="mt-2 block text-sm font-medium">{label}</span>
                    {theme === id && <Check className="mt-1 size-4 text-accent" />}
                  </button>
                ))}
              </div>
              <h3 className="mt-6 text-sm font-semibold">Accent colour</h3>
              <div className="mt-3 flex gap-3">
                {(["ember", "violet", "cyan"] as Accent[]).map((id) => (
                  <button key={id} type="button" aria-label={id + " accent"} aria-pressed={accent === id}
                    onClick={() => setAccent(id)} className={`accent-dot ${accent === id ? "accent-dot-active" : ""}`}
                    style={{ background: accents[id] }} />
                ))}
              </div>
            </article>
            <article className="studio-card">
              <div className="flex items-center gap-2"><ImagePlus className="size-5 text-accent" /><h2 className="text-lg font-semibold">Dark textures</h2></div>
              <p className="mt-1 text-sm text-muted">Give Vela's surfaces a little depth.</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {textureNames.map((item) => (
                  <button key={item.id} type="button" onClick={() => setTexture(item.id)}
                    className={`texture-choice ${texture === item.id ? "texture-choice-active" : ""}`}>
                    <span className={`texture-preview texture-${item.id}`} />
                    <span className="mt-2 block text-sm font-medium">{item.label}</span>
                    <span className="mt-1 block text-xs text-muted">{item.description}</span>
                  </button>
                ))}
              </div>
              <div className="mt-5">
                <ToggleRow on={reduceMotion} label="Reduce motion" hint="Use calmer transitions throughout Vela." onClick={() => setReduceMotion(!reduceMotion)} />
              </div>
            </article>
            <article className="studio-card lg:col-span-2">
              <h2 className="font-semibold">Live preview</h2>
              <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-ink p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><span className="size-8 rounded-xl bg-raised p-2 text-accent">V</span><span className="font-semibold">Vela</span></div>
                  <span className="rounded-full border border-line px-3 py-1 text-xs text-muted">Preview</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {["Launch", "FFlags", "Studio"].map((label, i) => <div key={label} className="rounded-xl border border-line bg-panel p-3"><span className="block text-xs text-muted">0{i + 1}</span><span className="mt-2 block text-sm font-medium">{label}</span><span className="mt-3 block h-1 w-10 rounded-full" style={{ background: "var(--vela-accent)" }} /></div>)}
                </div>
              </div>
            </article>
          </div>
        )}

        {active === "skybox" && (
          <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
            <article className="studio-card">
              <div className="flex items-center gap-2"><CloudSun className="size-5 text-accent" /><h2 className="text-lg font-semibold">Skybox Studio</h2></div>
              <p className="mt-1 text-sm text-muted">Import a panorama and preview it as a creator asset reference.</p>
              <label className="mt-5 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-ink p-5 text-center transition hover:border-accent">
                <Upload className="size-7 text-accent" />
                <span className="mt-2 font-medium">Choose panorama image</span>
                <span className="mt-1 text-xs text-muted">PNG, JPG or WebP · up to 12 MB</span>
                <input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => pickSkybox(event.target.files?.[0])} />
              </label>
              {skyboxName && <p className="mt-3 break-all text-xs text-muted">{skyboxName}</p>}
              <p className="mt-4 rounded-xl border border-line bg-ink p-3 text-xs leading-relaxed text-muted">
                Preview and organise assets for experiences you own. Vela does not install or replace Roblox client skyboxes or textures.
              </p>
            </article>
            <article className="studio-card">
              <h2 className="font-semibold">Panorama preview</h2>
              <div className="skybox-preview mt-3">
                {skyboxUrl ? <img src={skyboxUrl} alt="Selected skybox panorama preview" /> : <div className="skybox-empty"><CloudSun className="size-10" /><span>Select an image to preview it here</span></div>}
              </div>
              <p className="mt-3 text-xs text-muted">Local preview only · image stays on this device</p>
            </article>
          </div>
        )}

        {active === "display" && (
          <div className="grid gap-4 lg:grid-cols-[.9fr_1.1fr]">
            <article className="studio-card">
              <div className="flex items-center gap-2"><MonitorSmartphone className="size-5 text-accent" /><h2 className="text-lg font-semibold">Screen layout preview</h2></div>
              <p className="mt-1 text-sm text-muted">Experiment with aspect ratios before changing Android's display settings.</p>
              <label className="mt-6 block text-sm">
                <span className="flex justify-between"><span>Preview width</span><strong>{stretch}%</strong></span>
                <input className="mt-3 w-full accent-accent" type="range" min="65" max="100" step="1" value={stretch} onChange={(event) => setStretch(Number(event.target.value))} />
              </label>
              <button type="button" className={`${ghostBtn} mt-4 w-full`} onClick={() => setStretch(100)}><RotateCcw className="size-4" /> Reset preview</button>
            </article>
            <article className="studio-card">
              <h2 className="font-semibold">Stretch simulation</h2>
              <div className="display-stage mt-3">
                <div className="display-frame" style={{ width: `${stretch}%` }}>
                  <div className="display-top"><span>VELA DEMO</span><span>● ● ●</span></div>
                  <div className="display-content"><div className="display-chip">DISPLAY PREVIEW</div><div className="display-sample" /><div className="display-sample short" /><div className="display-sample" /></div>
                  <div className="display-bottom"><span>Home</span><span>Menu</span></div>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">This is only a visual simulator. It does not stretch Roblox or change its rendering. Android's per-app aspect-ratio options, where available, are controlled by the device manufacturer.</p>
            </article>
          </div>
        )}

        {active === "performance" && (
          <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
            <article className="studio-card">
              <div className="flex items-center gap-2"><Gauge className="size-5 text-accent" /><h2 className="text-lg font-semibold">Performance Centre</h2></div>
              <p className="mt-1 text-sm text-muted">A practical checklist for a smoother session on Android.</p>
              <div className="mt-4 space-y-2">
                {[
                  "Close apps you are not using before launching Roblox",
                  "Keep enough free storage for cache and updates",
                  "Use a stable Wi-Fi connection where possible",
                ].map((label, index) => (
                  <button key={label} type="button" onClick={() => toggleChecklist(index)}
                    className="flex w-full items-center gap-3 rounded-xl border border-line bg-ink p-3 text-left">
                    <span className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${checklist[index] ? "border-accent bg-accent text-black" : "border-line"}`}>{checklist[index] ? <Check className="size-3" /> : null}</span>
                    <span className={`text-sm ${checklist[index] ? "text-muted line-through" : ""}`}>{label}</span>
                  </button>
                ))}
              </div>
            </article>
            <article className="studio-card">
              <div className="flex items-center gap-2"><Sparkles className="size-5 text-accent" /><h2 className="text-lg font-semibold">FFlag profiles</h2></div>
              <p className="mt-2 text-sm leading-relaxed text-muted">Keep performance experiments organised in separate profiles. Vela validates supported flags and can stage an experimental configuration through Shizuku, but staging is not proof Roblox has loaded or applied it.</p>
              <div className="mt-4 rounded-xl border border-line bg-ink p-3">
                <p className="text-xs uppercase tracking-wider text-muted">Current integration</p>
                <p className="mt-1 font-medium">Profile manager + experimental Shizuku staging</p>
                <p className="mt-2 text-xs text-muted">No client injection, asset replacement or private-data modification.</p>
              </div>
            </article>
          </div>
        )}
      </div>
    </section>
  );
}
