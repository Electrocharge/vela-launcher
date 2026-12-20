import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check, CloudSun, Download, Gauge, ImagePlus, MonitorSmartphone, Palette,
  RotateCcw, Sparkles, Upload, WandSparkles, Smartphone,
} from "lucide-react";
import { ghostBtn, ToggleRow } from "@/components/launcher/chrome";
import { RobloxLauncher } from "@/lib/roblox";

type StudioTab = "appearance" | "textures" | "skybox" | "display" | "performance";
type Theme = "midnight" | "amoled" | "dusk";
type Accent = "ember" | "violet" | "cyan";
type Texture = "none" | "grid" | "grain" | "aurora";
type TexturePattern = "grid" | "diagonal" | "speckle";
type SkyFace = "front" | "back" | "left" | "right" | "top" | "bottom";
const STORAGE_KEY = "vela-studio-preferences-v1";
const accents: Record<Accent, string> = { ember: "#ff684a", violet: "#a78bfa", cyan: "#55d6e8" };
const textureNames: { id: Texture; label: string; description: string }[] = [
  { id: "none", label: "Clean", description: "Minimal, flat surfaces" },
  { id: "grid", label: "Grid", description: "Subtle technical pattern" },
  { id: "grain", label: "Grain", description: "Soft dotted texture" },
  { id: "aurora", label: "Aurora", description: "Gentle colour glow" },
];
const faces: SkyFace[] = ["front", "back", "left", "right", "top", "bottom"];
const tabs: { id: StudioTab; label: string; icon: typeof Palette }[] = [
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "textures", label: "Texture Lab", icon: WandSparkles },
  { id: "skybox", label: "Skybox Studio", icon: CloudSun },
  { id: "display", label: "Display", icon: MonitorSmartphone },
  { id: "performance", label: "Performance", icon: Gauge },
];
function readPreferences() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as { theme?: Theme; accent?: Accent; texture?: Texture; reduceMotion?: boolean };
  } catch { /* Keep defaults when storage is unavailable. */ }
  return {};
}
function makeTexture(pattern: TexturePattern, tone: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.fillStyle = tone; ctx.fillRect(0, 0, 256, 256);
  if (pattern === "grid") {
    ctx.strokeStyle = "rgba(190,205,225,.12)"; ctx.lineWidth = 1;
    for (let p = 0; p <= 256; p += 16) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(256, p); ctx.stroke();
    }
  } else if (pattern === "diagonal") {
    ctx.strokeStyle = "rgba(220,230,245,.10)"; ctx.lineWidth = 3;
    for (let p = -256; p < 512; p += 18) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p + 256, 256); ctx.stroke();
    }
  } else {
    let seed = 918273;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 1900; i++) {
      const alpha = 0.025 + random() * 0.11;
      ctx.fillStyle = random() > 0.5 ? `rgba(235,242,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      const size = random() > .94 ? 2 : 1;
      ctx.fillRect(Math.floor(random() * 256), Math.floor(random() * 256), size, size);
    }
  }
  return canvas;
}
function saveCanvas(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement("a");
  link.download = filename; link.href = canvas.toDataURL("image/png"); link.click();
}

async function makeDarkReplacement(file: File) {
  const sourceUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = sourceUrl;
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Could not read that image."));
    });
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Image processing is unavailable.");
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      pixels.data[i] = Math.round(pixels.data[i] * 0.38);
      pixels.data[i + 1] = Math.round(pixels.data[i + 1] * 0.38);
      pixels.data[i + 2] = Math.round(pixels.data[i + 2] * 0.38);
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas;
  } finally {
    URL.revokeObjectURL(sourceUrl);
  }
}

export function VelaStudio({ embedded = false, initialTab = "appearance" }: { embedded?: boolean; initialTab?: StudioTab }) {
  const initial = useMemo(readPreferences, []);
  const [active, setActive] = useState<StudioTab>(initialTab);
  const [theme, setTheme] = useState<Theme>(initial.theme ?? "midnight");
  const [accent, setAccent] = useState<Accent>(initial.accent ?? "ember");
  const [texture, setTexture] = useState<Texture>(initial.texture ?? "aurora");
  const [reduceMotion, setReduceMotion] = useState(Boolean(initial.reduceMotion));
  const [skyboxName, setSkyboxName] = useState("");
  const [skyboxUrl, setSkyboxUrl] = useState("");
  const [skyFaces, setSkyFaces] = useState<Partial<Record<SkyFace, { name: string; url: string }>>>({});
  const [stretch, setStretch] = useState(100);
  const [resolutionPreset, setResolutionPreset] = useState("20:9");
  const [customWidth, setCustomWidth] = useState("2400");
  const [customHeight, setCustomHeight] = useState("1080");
  const [checklist, setChecklist] = useState([false, false, false]);
  const [pattern, setPattern] = useState<TexturePattern>("speckle");
  const [tone, setTone] = useState("#171b22");
  const [darkSourceName, setDarkSourceName] = useState("");
  const [darkCanvas, setDarkCanvas] = useState<HTMLCanvasElement | null>(null);
  const [darkError, setDarkError] = useState("");
  const [displayMessage, setDisplayMessage] = useState("");
  const textureCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.velaTheme = theme; root.dataset.velaTexture = texture;
    root.style.setProperty("--vela-accent", accents[accent]);
    root.style.setProperty("--color-accent", accents[accent]);
    root.style.setProperty("--color-accent-ink", "#08090c");
    root.classList.toggle("vela-reduce-motion", reduceMotion);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, accent, texture, reduceMotion })); } catch { /* Session-only preference. */ }
  }, [theme, accent, texture, reduceMotion]);

  useEffect(() => {
    if (!textureCanvasRef.current) return;
    const ctx = textureCanvasRef.current.getContext("2d");
    if (ctx) ctx.drawImage(makeTexture(pattern, tone), 0, 0);
  }, [pattern, tone]);

  useEffect(() => () => {
    if (skyboxUrl) URL.revokeObjectURL(skyboxUrl);
  }, [skyboxUrl]);

  const pickSkybox = (file?: File) => {
    if (!file || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) return;
    if (file.size > 12 * 1024 * 1024) { setSkyboxName("Image too large (12 MB maximum)"); return; }
    setSkyboxUrl(previous => { if (previous) URL.revokeObjectURL(previous); return URL.createObjectURL(file); });
    setSkyboxName(file.name);
  };
  const pickFace = (face: SkyFace, file?: File) => {
    if (!file || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) return;
    if (file.size > 12 * 1024 * 1024) return;
    setSkyFaces(current => {
      const previous = current[face];
      if (previous?.url) URL.revokeObjectURL(previous.url);
      return { ...current, [face]: { name: file.name, url: URL.createObjectURL(file) } };
    });
  };
  const openRobloxSettings = async () => {
    setDisplayMessage("");
    try { await RobloxLauncher.openAppSettings(); setDisplayMessage("Opened Android's Roblox app settings. Available aspect-ratio controls depend on your Samsung/Android version."); }
    catch (error) { setDisplayMessage(error instanceof Error ? error.message : "Could not open Roblox app settings."); }
  };
  const openDisplaySettings = async () => {
    setDisplayMessage("");
    try { await RobloxLauncher.openDisplaySettings(); setDisplayMessage("Opened Android display settings. These are device-level settings and may affect other apps."); }
    catch (error) { setDisplayMessage(error instanceof Error ? error.message : "Could not open Android display settings."); }
  };
  const toggleChecklist = (index: number) => setChecklist(items => items.map((item, i) => i === index ? !item : item));

  return (
    <section className="px-4 py-5 md:px-8 md:py-8">
      {!embedded && <>
        <header className="studio-hero relative overflow-hidden rounded-3xl border border-line p-5 md:p-7">
          <div className="relative z-10 max-w-xl">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent"><Sparkles className="size-4" /> Vela Studio</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">Make Vela yours.</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">Creator tools for textures and skyboxes, plus Android display shortcuts. Exported assets are for experiences you own; Vela does not replace Roblox's protected client files.</p>
          </div>
          <div className="studio-orb pointer-events-none absolute -right-12 -top-20 size-64 rounded-full" />
        </header>
        <nav className="studio-tabs mt-5 flex gap-2 overflow-x-auto pb-1" aria-label="Studio sections">
          {tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setActive(id)} className={`studio-tab ${active === id ? "studio-tab-active" : ""}`} aria-pressed={active === id}><Icon className="size-4" /><span>{label}</span></button>)}
        </nav>
      </>}
      <div key={active} className={embedded ? "studio-panel" : "studio-panel mt-4"}>
        {active === "appearance" && (
          <div className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
            <article className="studio-card">
              <div className="flex items-center gap-2"><Palette className="size-5 text-accent" /><h2 className="text-lg font-semibold">Interface theme</h2></div>
              <p className="mt-1 text-sm text-muted">Choose the atmosphere for the entire launcher.</p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {([["midnight","Midnight","#151b25"],["amoled","AMOLED","#050607"],["dusk","Dusk","#211b2c"]] as [Theme,string,string][]).map(([id,label,color]) => <button key={id} type="button" onClick={() => setTheme(id)} className={`theme-swatch ${theme === id ? "theme-swatch-active" : ""}`}><span className="block h-12 rounded-lg border border-white/10" style={{background:color}}/><span className="mt-2 block text-sm font-medium">{label}</span>{theme === id && <Check className="mt-1 size-4 text-accent"/>}</button>)}
              </div>
              <h3 className="mt-6 text-sm font-semibold">Accent colour</h3>
              <div className="mt-3 flex gap-3">{(["ember","violet","cyan"] as Accent[]).map(id => <button key={id} type="button" aria-label={id+" accent"} aria-pressed={accent===id} onClick={()=>setAccent(id)} className={`accent-dot ${accent===id?"accent-dot-active":""}`} style={{background:accents[id]}}/>)}</div>
            </article>
            <article className="studio-card">
              <div className="flex items-center gap-2"><ImagePlus className="size-5 text-accent"/><h2 className="text-lg font-semibold">Vela dark surfaces</h2></div>
              <p className="mt-1 text-sm text-muted">Set the launcher's own background texture.</p>
              <div className="mt-4 grid grid-cols-2 gap-3">{textureNames.map(item=><button key={item.id} type="button" onClick={()=>setTexture(item.id)} className={`texture-choice ${texture===item.id?"texture-choice-active":""}`}><span className={`texture-preview texture-${item.id}`}/><span className="mt-2 block text-sm font-medium">{item.label}</span><span className="mt-1 block text-xs text-muted">{item.description}</span></button>)}</div>
              <div className="mt-5"><ToggleRow on={reduceMotion} label="Reduce motion" hint="Use calmer transitions throughout Vela." onClick={()=>setReduceMotion(!reduceMotion)}/></div>
            </article>
            <article className="studio-card lg:col-span-2">
              <h2 className="font-semibold">Live preview</h2>
              <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-ink p-4"><div className="flex items-center justify-between"><div className="flex items-center gap-2"><span className="size-8 rounded-xl bg-raised p-2 text-accent">V</span><span className="font-semibold">Vela</span></div><span className="rounded-full border border-line px-3 py-1 text-xs text-muted">Preview</span></div><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{["Launch","FFlags","Studio"].map((label,i)=><div key={label} className="rounded-xl border border-line bg-panel p-3"><span className="block text-xs text-muted">0{i+1}</span><span className="mt-2 block text-sm font-medium">{label}</span><span className="mt-3 block h-1 w-10 rounded-full" style={{background:"var(--vela-accent)"}}/></div>)}</div></div>
            </article>
          </div>
        )}
        {active === "textures" && (
          <div className="grid gap-4 lg:grid-cols-[.85fr_1.15fr]">
            <article className="studio-card">
              <div className="flex items-center gap-2"><WandSparkles className="size-5 text-accent"/><h2 className="text-lg font-semibold">Dark Texture Lab</h2></div>
              <p className="mt-1 text-sm text-muted">Generate seamless 256×256 PNG texture tiles for your own Roblox Studio experiences.</p>
              <label className="mt-5 block text-sm font-medium">Pattern<select value={pattern} onChange={e=>setPattern(e.target.value as TexturePattern)} className="mt-2 w-full rounded-xl border border-line bg-ink px-3 py-3"><option value="speckle">Soft speckle</option><option value="grid">Technical grid</option><option value="diagonal">Diagonal grain</option></select></label>
              <label className="mt-4 block text-sm font-medium">Base colour<div className="mt-2 flex items-center gap-3 rounded-xl border border-line bg-ink p-3"><input type="color" value={tone} onChange={e=>setTone(e.target.value)} className="h-10 w-14 rounded bg-transparent"/><span className="font-mono text-sm">{tone.toUpperCase()}</span></div></label>
              <button type="button" className={`${ghostBtn} mt-5 w-full justify-center`} onClick={()=>{const c=makeTexture(pattern,tone);saveCanvas(c,"vela-dark-texture-"+pattern+".png");}}><Download className="size-4"/> Export seamless PNG</button>
              <div className="mt-6 border-t border-line pt-5">
                <h3 className="font-semibold">Darken an existing texture</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">Import a texture image to create a darker replacement for an experience you own. The original file is left untouched.</p>
                <label className={`${ghostBtn} mt-3 w-full justify-center`}><Upload className="size-4"/> Choose texture image<input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>12*1024*1024){setDarkError("Image too large (12 MB maximum).");return;}setDarkError("");try{setDarkCanvas(await makeDarkReplacement(file));setDarkSourceName(file.name);}catch(error){setDarkError(error instanceof Error?error.message:"Could not process image.");}}}/></label>
                {darkSourceName && <p className="mt-2 truncate text-xs text-muted">Source: {darkSourceName}</p>}
                {darkCanvas && <><canvas ref={node=>{if(node){node.width=darkCanvas.width;node.height=darkCanvas.height;const ctx=node.getContext("2d");if(ctx)ctx.drawImage(darkCanvas,0,0);}}} className="mt-3 max-h-56 w-full rounded-xl border border-line object-contain"/><button type="button" className={`${ghostBtn} mt-3 w-full justify-center`} onClick={()=>saveCanvas(darkCanvas,"vela-dark-"+darkSourceName.replace(/\\.[^.]+$/,"")+".png")}><Download className="size-4"/> Export dark replacement</button></>}
                {darkError && <p role="alert" className="mt-2 text-xs text-red-400">{darkError}</p>}
              </div>
              <p className="mt-4 rounded-xl border border-line bg-ink p-3 text-xs leading-relaxed text-muted">This exports a creator asset. Upload it through Roblox Studio for an experience you own; Vela does not install it into the Roblox app or modify other creators' games.</p>
            </article>
            <article className="studio-card">
              <h2 className="font-semibold">Tile preview</h2>
              <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-ink p-3"><canvas ref={textureCanvasRef} width={256} height={256} className="mx-auto aspect-square w-full max-w-sm rounded-xl" /></div>
              <p className="mt-3 text-xs text-muted">256 × 256 · PNG · generated locally on your device</p>
            </article>
          </div>
        )}
        {active === "skybox" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="studio-card">
              <div className="flex items-center gap-2"><CloudSun className="size-5 text-accent"/><h2 className="text-lg font-semibold">Skybox Studio</h2></div>
              <p className="mt-1 text-sm text-muted">Preview an equirectangular panorama or organise six cube faces for your own experience.</p>
              <label className="mt-5 flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-ink p-5 text-center"><Upload className="size-7 text-accent"/><span className="mt-2 font-medium">Import panorama</span><span className="mt-1 text-xs text-muted">PNG, JPG or WebP · up to 12 MB</span><input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>pickSkybox(e.target.files?.[0])}/></label>
              {skyboxName && <p className="mt-2 break-all text-xs text-muted">{skyboxName}</p>}
              <h3 className="mt-5 font-semibold">Six-face skybox set</h3>
              <p className="mt-1 text-xs text-muted">Add each image separately. Export each face for Roblox Studio.</p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{faces.map(face=><label key={face} className="cursor-pointer rounded-xl border border-line bg-ink p-2"><span className="block text-xs font-semibold uppercase">{face}</span>{skyFaces[face] ? <img src={skyFaces[face]?.url} alt={face+" skybox face"} className="mt-2 aspect-square w-full rounded-lg object-cover"/> : <span className="mt-2 flex aspect-square items-center justify-center rounded-lg border border-dashed border-line text-xs text-muted">Add image</span>}<span className="mt-2 block truncate text-xs text-muted">{skyFaces[face]?.name ?? "Choose file"}</span><input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>pickFace(face,e.target.files?.[0])}/></label>)}</div>
              <div className="mt-3 flex flex-wrap gap-2">{faces.filter(face=>skyFaces[face]).map(face=><a key={face} href={skyFaces[face]?.url} download={"vela-skybox-"+face+"."+((skyFaces[face]?.name.split(".").pop()||"png").toLowerCase())} className={`${ghostBtn} text-xs`}><Download className="size-3"/> {face}</a>)}</div>
              <p className="mt-4 rounded-xl border border-line bg-ink p-3 text-xs leading-relaxed text-muted">Creator workflow only: these files are not applied to the Roblox client. Import them into an experience you own using Roblox Studio's supported asset workflow.</p>
            </article>
            <article className="studio-card">
              <h2 className="font-semibold">Panorama preview</h2>
              <div className="skybox-preview mt-3">{skyboxUrl?<img src={skyboxUrl} alt="Selected skybox panorama preview"/>:<div className="skybox-empty"><CloudSun className="size-10"/><span>Select a panorama to preview it here</span></div>}</div>
              {skyboxUrl && <a href={skyboxUrl} download={skyboxName || "vela-skybox-panorama.png"} className={`${ghostBtn} mt-3 w-full justify-center`}><Download className="size-4"/> Export panorama</a>}
              <p className="mt-3 text-xs text-muted">Local preview only · images stay on this device</p>
            </article>
          </div>
        )}
        {active === "display" && (
          <div className="grid gap-4 lg:grid-cols-[.9fr_1.1fr]">
            <article className="studio-card">
              <div className="flex items-center gap-2"><MonitorSmartphone className="size-5 text-accent"/><h2 className="text-lg font-semibold">Display controls</h2></div>
              <p className="mt-1 text-sm text-muted">Preview aspect-ratio changes and open Android's supported settings for Roblox.</p>
              <label className="mt-6 block text-sm"><span className="flex justify-between"><span>Preview width</span><strong>{stretch}%</strong></span><input className="mt-3 w-full accent-accent" type="range" min="65" max="100" step="1" value={stretch} onChange={e=>setStretch(Number(e.target.value))}/></label>
              <div className="mt-5 border-t border-line pt-4">
                <h3 className="text-sm font-semibold">Resolution presets</h3>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {["16:9","20:9","21:9"].map(preset => <button key={preset} type="button" onClick={() => { setResolutionPreset(preset); setStretch(preset === "16:9" ? 80 : preset === "20:9" ? 92 : 100); }} aria-pressed={resolutionPreset === preset} className={"rounded-xl border px-3 py-3 text-sm font-semibold " + (resolutionPreset === preset ? "border-accent bg-accent/10 text-fg" : "border-line text-muted")}>{preset}</button>)}
                </div>
                <h3 className="mt-5 text-sm font-semibold">Custom resolution</h3>
                <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <input aria-label="Custom resolution width" inputMode="numeric" value={customWidth} onChange={e => { setCustomWidth(e.target.value.replace(/[^0-9]/g, "")); setResolutionPreset("custom"); }} placeholder="Width" className="min-w-0 rounded-xl border border-line bg-ink px-3 py-3 text-sm"/>
                  <span className="text-muted">×</span>
                  <input aria-label="Custom resolution height" inputMode="numeric" value={customHeight} onChange={e => { setCustomHeight(e.target.value.replace(/[^0-9]/g, "")); setResolutionPreset("custom"); }} placeholder="Height" className="min-w-0 rounded-xl border border-line bg-ink px-3 py-3 text-sm"/>
                </div>
                <p className="mt-2 text-xs text-muted">Preview only. Vela cannot force Roblox's internal render resolution or viewport ratio.</p>
              </div>
              <button type="button" className={`${ghostBtn} mt-4 w-full justify-center`} onClick={()=>setStretch(100)}><RotateCcw className="size-4"/> Reset preview</button>
              <div className="mt-5 grid gap-2"><button type="button" className={`${ghostBtn} w-full justify-center`} onClick={()=>void openRobloxSettings()}><Smartphone className="size-4"/> Open Roblox app settings</button><button type="button" className={`${ghostBtn} w-full justify-center`} onClick={()=>void openDisplaySettings()}><MonitorSmartphone className="size-4"/> Open Android display settings</button></div>
              {displayMessage && <p role="status" className="mt-3 rounded-xl border border-line bg-ink p-3 text-xs text-muted">{displayMessage}</p>}
            </article>
            <article className="studio-card"><h2 className="font-semibold">Stretch simulation</h2><div className="display-stage mt-3"><div className="display-frame" style={{width:`${stretch}%`}}><div className="display-top"><span>ROBLOX LAYOUT</span><span>● ● ●</span></div><div className="display-content"><div className="display-chip">DISPLAY PREVIEW</div><div className="display-sample"/><div className="display-sample short"/><div className="display-sample"/></div><div className="display-bottom"><span>Home</span><span>Menu</span></div></div></div><p className="mt-3 text-xs leading-relaxed text-muted">The slider is a preview only. Android/Samsung may expose per-app aspect-ratio or full-screen controls in app settings. Availability varies by device and OS; the display settings shortcut may affect the whole phone.</p></article>
          </div>
        )}
        {active === "performance" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="studio-card"><div className="flex items-center gap-2"><Gauge className="size-5 text-accent"/><h2 className="text-lg font-semibold">Performance Centre</h2></div><p className="mt-1 text-sm text-muted">A practical checklist for smoother Android sessions.</p><div className="mt-4 space-y-2">{["Close apps you are not using before launching Roblox","Keep enough free storage for cache and updates","Use a stable Wi-Fi connection where possible"].map((label,index)=><button key={label} type="button" onClick={()=>toggleChecklist(index)} className="flex w-full items-center gap-3 rounded-xl border border-line bg-ink p-3 text-left"><span className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${checklist[index]?"border-accent bg-accent text-black":"border-line"}`}>{checklist[index]?<Check className="size-3"/>:null}</span><span className={`text-sm ${checklist[index]?"text-muted line-through":""}`}>{label}</span></button>)}</div></article>
            <article className="studio-card"><div className="flex items-center gap-2"><Sparkles className="size-5 text-accent"/><h2 className="text-lg font-semibold">FFlag profiles</h2></div><p className="mt-2 text-sm leading-relaxed text-muted">Use the FFlag Editor to manage allowlisted profile values and export JSON. Shizuku staging is experimental and does not prove Roblox loaded the file.</p><div className="mt-4 rounded-xl border border-line bg-ink p-3"><p className="text-xs uppercase tracking-wider text-muted">Integration state</p><p className="mt-1 font-medium">Profile manager + experimental Shizuku staging</p><p className="mt-2 text-xs text-muted">No client injection, asset replacement or private-data modification.</p></div></article>
            <article className="studio-card lg:col-span-2"><h2 className="font-semibold">Credits & inspiration</h2><p className="mt-2 text-sm text-muted">Vela's Shizuku/FFlag workflow was independently implemented with FastStrap as a learning reference. Vela does not copy FastStrap's source code.</p><a className="mt-2 inline-block text-sm text-accent underline" href="https://github.com/chardxDev/FastStrap" target="_blank" rel="noreferrer">FastStrap by chardxDev — source and credit</a><p className="mt-2 text-xs text-muted">Launcher concepts were informed by the broader Bloxstrap/Fishstrap ecosystem; Vela's implementation and interface are its own.</p></article>
          </div>
        )}
      </div>
    </section>
  );
}
