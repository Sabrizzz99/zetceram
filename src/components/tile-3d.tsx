import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { formats, thicknessLabel, tileBox, type FormatId, type Photo } from "../lib/products";
import { technical } from "../lib/business";
import { createRelief, reliefMode } from "../lib/relief";
import { cn } from "../lib/utils";

const START = { x: 6, y: -18 };
const LIMIT = 72;
/** Largest tilt, in degrees, when the mouse reaches an edge of the view. */
const HOVER_TILT = 40;
const LAYER_GAP = 0.75;
const clamp = (v: number) => Math.max(-LIMIT, Math.min(LIMIT, v));
const HEXAGON_FLAT = "polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)";
const HEXAGON_POINTY = "polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)";

/**
 * The tile as a slab: it tilts under the mouse and returns to rest when the mouse leaves; a finger drags it,
 * the arrow keys turn it, and a click, a tap or Enter asks to enlarge it.
 * The slab is a stack of flat layers, so the same code draws rectangles, squares and hexagons.
 * The drawn thickness is only a visual cue: the official thickness is stated in the specifications.
 */
export function Tile3D({ photo, format, name, className, onOpen }: { photo: Photo; format: FormatId; name: string; className?: string; onOpen?: () => void }) {
  const [angle, setAngle] = useState(START);
  const [mode, setMode] = useState<"rest" | "hover" | "drag">("rest");
  const drag = useRef<{ px: number; py: number; x: number; y: number; moved: boolean } | null>(null);
  const landscape = photo.width >= photo.height;
  const box = tileBox(format, landscape);
  const isHex = formats[format].shape === "Hexagonal";
  const clipPath = isHex ? (landscape ? HEXAGON_FLAT : HEXAGON_POINTY) : undefined;
  const layers = Math.round((thicknessLabel(format) ? 11 : 7) / LAYER_GAP);

  useEffect(() => setAngle(START), [photo.url]);

  const relief = reliefMode(photo.url);
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const light = useRef<((x: number, y: number) => void) | null>(null);
  const [lit, setLit] = useState(false);

  // The relief is drawn over the photo once it has loaded; without WebGL the photo stays as it is.
  useEffect(() => {
    const img = image.current;
    if (!relief || !img) return;
    const start = () => {
      if (!canvas.current) return;
      light.current = createRelief(canvas.current, img, relief);
      setLit(light.current !== null);
    };
    if (img.complete && img.naturalWidth > 0) start();
    else img.addEventListener("load", start, { once: true });
    return () => img.removeEventListener("load", start);
  }, [photo.url, relief]);

  // The light comes from the upper left at rest, then from where the pointer is.
  useEffect(() => {
    light.current?.((angle.y - START.y) / 42 - 0.6, -0.6 - (angle.x - START.x) / 42);
  }, [angle, lit]);

  // Mouse: the tilt follows the pointer, no button needed. Touch: drag to turn, tap to enlarge.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    drag.current = { px: e.clientX, py: e.clientY, x: angle.x, y: angle.y, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") {
      const r = e.currentTarget.getBoundingClientRect();
      setMode("hover");
      setAngle({ x: clamp(-(((e.clientY - r.top) / r.height) * 2 - 1) * HOVER_TILT), y: clamp((((e.clientX - r.left) / r.width) * 2 - 1) * HOVER_TILT) });
      return;
    }
    const d = drag.current;
    if (!d) return;
    if (Math.hypot(e.clientX - d.px, e.clientY - d.py) > 6) d.moved = true;
    if (!d.moved) return;
    setMode("drag");
    setAngle({ x: clamp(d.x - (e.clientY - d.py) * 0.45), y: clamp(d.y + (e.clientX - d.px) * 0.45) });
  };
  const rest = () => { setMode("rest"); setAngle(START); };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => { if (e.pointerType !== "mouse" && drag.current?.moved) rest(); };
  const onClick = () => {
    const moved = drag.current?.moved ?? false;
    drag.current = null;
    if (!moved) onOpen?.();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen?.(); return; }
    const step = { ArrowLeft: [0, -8], ArrowRight: [0, 8], ArrowUp: [8, 0], ArrowDown: [-8, 0] }[e.key];
    if (!step) return;
    e.preventDefault();
    e.stopPropagation();
    setAngle((a) => ({ x: clamp(a.x + (step[0] ?? 0)), y: clamp(a.y + (step[1] ?? 0)) }));
  };

  return (
    <div className={cn("relative", className)}>
      <div
        role="button"
        tabIndex={0}
        aria-label={`Vue 3D du carreau ${name}. Survolez pour le faire tourner, cliquez pour agrandir.`}
        data-testid="tile-3d"
        className="flex w-full cursor-zoom-in touch-pan-y select-none items-center justify-center pb-9 pt-4 bg-background [perspective:1100px]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={rest}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") rest(); }}
        onClick={onClick}
        onKeyDown={onKeyDown}
      >
        <div
          data-testid="tile-3d-slab"
          className={cn("relative ease-out", mode === "hover" ? "transition-transform duration-100" : mode === "rest" && "transition-transform duration-500")}
          style={{ width: `min(${Math.min(box.widthPct * 1.1, 76)}%, max(10rem, calc((100svh - 25rem) * ${box.widthPct / box.heightPct})))`, aspectRatio: `${box.widthPct} / ${box.heightPct}`, transformStyle: "preserve-3d", transform: `rotateX(${angle.x}deg) rotateY(${angle.y}deg)` }}
        >
          {Array.from({ length: layers }, (_, i) => (
            <div key={i} aria-hidden="true" className="absolute inset-0 bg-terracotta" style={{ clipPath, transform: `translateZ(${-(i + 1) * LAYER_GAP}px)`, filter: `brightness(${0.62 + (i % 2) * 0.05})` }} />
          ))}
          <img ref={image} src={photo.url} alt={`Carreau ${name}, ${photo.label}`} width={photo.width} height={photo.height} draggable={false} className={cn("absolute inset-0 h-full w-full", photo.contain ? "object-contain" : "object-cover")} style={{ clipPath }} />
          {relief && <canvas ref={canvas} aria-hidden="true" data-testid="tile-3d-relief" className={cn("pointer-events-none absolute inset-0 h-full w-full", photo.contain ? "object-contain" : "object-cover", !lit && "invisible")} style={{ clipPath, transform: "translateZ(0.25px)" }} />}
          {technical[format].finish !== "Mate" && <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ clipPath, transform: "translateZ(0.5px)", backgroundImage: "linear-gradient(105deg, transparent 38%, color-mix(in oklab, var(--background) 38%, transparent) 50%, transparent 62%)", backgroundSize: "260% 100%", backgroundPosition: `${50 + angle.y * 0.9}% 0` }} />}
        </div>
      </div>
      <p className="pointer-events-none absolute bottom-3 left-3 text-xs text-muted-foreground">Survolez pour faire tourner · cliquez pour agrandir</p>
    </div>
  );
}
