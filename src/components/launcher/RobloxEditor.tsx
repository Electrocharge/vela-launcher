import { useState } from "react";
import { Image, SlidersHorizontal, CloudSun, MonitorSmartphone } from "lucide-react";
import { FFlagEditor } from "@/components/launcher/FFlagEditor";
import { VelaStudio } from "@/components/launcher/VelaStudio";

type EditorTab = "flags" | "textures" | "skybox" | "display";

const editorTabs: { id: EditorTab; label: string; icon: typeof SlidersHorizontal }[] = [
  { id: "flags", label: "FFlags", icon: SlidersHorizontal },
  { id: "textures", label: "Dark Textures", icon: Image },
  { id: "skybox", label: "Custom Skybox", icon: CloudSun },
  { id: "display", label: "Screen Stretch", icon: MonitorSmartphone },
];

export function RobloxEditor() {
  const [active, setActive] = useState<EditorTab>("flags");

  return (
    <section className="px-4 py-5 md:px-8 md:py-8">
      <header>
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Roblox customization</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">Roblox Editor</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Manage FFlag profiles and creator-side visual tools. Texture and skybox exports are not automatically installed into Roblox or applied to experiences you do not control.
        </p>
      </header>
      <nav className="studio-tabs mt-5 flex gap-2 overflow-x-auto pb-1" aria-label="Roblox Editor sections">
        {editorTabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActive(id)}
            className={`studio-tab ${active === id ? "studio-tab-active" : ""}`}
            aria-pressed={active === id}
          >
            <Icon className="size-4" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="mt-4">
        {active === "flags" ? <FFlagEditor /> : null}
        {active === "textures" ? <VelaStudio embedded initialTab="textures" /> : null}
        {active === "skybox" ? <VelaStudio embedded initialTab="skybox" /> : null}
        {active === "display" ? <VelaStudio embedded initialTab="display" /> : null}
      </div>
    </section>
  );
}
