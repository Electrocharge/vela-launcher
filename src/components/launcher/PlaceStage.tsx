import { useEffect, useRef } from "react";
import { hashSeed, lobbyOf, mulberry32 } from "@/lib/launcher/lobby";

type Walker = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  name: string;
  you: boolean;
};

function cssVar(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function PlaceStage({
  seedKey,
  you,
}: {
  seedKey: string;
  you: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rng = mulberry32(hashSeed(`${seedKey}:walk`));
    const { others } = lobbyOf(seedKey);
    const people: Walker[] = [
      { x: 0.5, y: 0.68, tx: 0.5, ty: 0.68, name: you, you: true },
      ...others.map((name) => {
        const x = 0.12 + rng() * 0.76;
        const y = 0.48 + rng() * 0.4;
        return { x, y, tx: x, ty: y, name, you: false };
      }),
    ];

    const structures = Array.from({ length: 3 + Math.floor(rng() * 3) }, () => ({
      x: 0.08 + rng() * 0.72,
      y: 0.18 + rng() * 0.22,
      w: 0.08 + rng() * 0.1,
      h: 0.08 + rng() * 0.12,
      accent: rng() > 0.55,
    }));

    let raf = 0;
    const started = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const walker = people[0];
      if (!walker || rect.width === 0 || rect.height === 0) return;
      walker.tx = Math.min(0.94, Math.max(0.06, (event.clientX - rect.left) / rect.width));
      walker.ty = Math.min(0.92, Math.max(0.46, (event.clientY - rect.top) / rect.height));
    };

    canvas.addEventListener("pointerdown", onPointer);

    const frame = (now: number) => {
      const width = wrap.clientWidth;
      const height = wrap.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const nextW = Math.max(1, Math.floor(width * dpr));
      const nextH = Math.max(1, Math.floor(height * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const ink = cssVar("--color-ink", "#10141c");
      const panel = cssVar("--color-panel", "#171e28");
      const raised = cssVar("--color-raised", "#212a36");
      const line = cssVar("--color-line", "#313c4c");
      const fg = cssVar("--color-fg", "#eef2f6");
      const muted = cssVar("--color-muted", "#93a0b0");
      const accent = cssVar("--color-accent", "#ff4d32");
      const accentInk = cssVar("--color-accent-ink", "#2a0d08");
      const t = (now - started) / 1000;

      ctx.fillStyle = ink;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = panel;
      ctx.fillRect(0, height * 0.36, width, height);
      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height * 0.36);
      ctx.lineTo(width, height * 0.36);
      ctx.stroke();

      for (const block of structures) {
        const x = block.x * width;
        const y = block.y * height;
        const w = block.w * width;
        const h = block.h * height;
        ctx.fillStyle = block.accent ? accent : raised;
        roundRect(ctx, x, y, w, h, 8);
        ctx.fill();
      }

      if (!reduce) {
        for (const walker of people) {
          if (!walker.you && Math.hypot(walker.tx - walker.x, walker.ty - walker.y) < 0.02) {
            if (rng() > 0.985) {
              walker.tx = 0.1 + rng() * 0.8;
              walker.ty = 0.5 + rng() * 0.38;
            }
          }
        }
      }

      for (const walker of people) {
        walker.x += (walker.tx - walker.x) * (reduce ? 1 : 0.06);
        walker.y += (walker.ty - walker.y) * (reduce ? 1 : 0.06);
      }

      const ordered = [...people].sort((a, b) => a.y - b.y);
      for (const walker of ordered) {
        const x = walker.x * width;
        const y = walker.y * height;
        const bob = reduce ? 0 : Math.sin(t * 3 + walker.x * 8) * 2;
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(x, y + 16, 14, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = walker.you ? accent : raised;
        roundRect(ctx, x - 11, y - 28 + bob, 22, 30, 8);
        ctx.fill();
        ctx.fillStyle = walker.you ? accentInk : fg;
        ctx.beginPath();
        ctx.arc(x, y - 38 + bob, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "500 12px Outfit, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = walker.you ? accent : muted;
        ctx.fillText(walker.name, x, y - 54 + bob);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onPointer);
    };
  }, [seedKey, you]);

  return (
    <div ref={wrapRef} className="relative min-h-[16rem] flex-1 bg-ink">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        aria-label="Running place. Tap the ground to walk your avatar."
      />
    </div>
  );
}
