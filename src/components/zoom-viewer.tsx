import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Photo } from "../lib/products";
import { Modal } from "./modal";

export type Visual = { photo: Photo; alt: string; caption: string };

const arrow = "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-sm border border-background/30 bg-ink/60 text-background transition-colors duration-150 hover:bg-background/15";
const HOVER_ZOOM = 2.5;
const PINCH_MAX = 4;
const clamp = (v: number, limit: number) => Math.max(-limit, Math.min(limit, v));

/** One visual: the mouse zooms on the detail under it; on a touch screen, pinch to zoom and drag to move. */
function ZoomStage({ visual }: { visual: Visual }) {
  const { photo } = visual;
  const [origin, setOrigin] = useState<string | null>(null);
  const [touch, setTouch] = useState({ scale: 1, x: 0, y: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ distance: number; scale: number; x: number; y: number; px: number; py: number } | null>(null);

  const start = () => {
    const pts = [...pointers.current.values()];
    const [a, b] = pts;
    if (!a) { gesture.current = null; return; }
    gesture.current = { distance: b ? Math.hypot(a.x - b.x, a.y - b.y) : 0, scale: touch.scale, x: touch.x, y: touch.y, px: a.x, py: a.y };
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    start();
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (e.pointerType === "mouse") {
      setOrigin(`${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`);
      return;
    }
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    const [a, b] = [...pointers.current.values()];
    if (!g || !a) return;
    const scale = b && g.distance > 0 ? Math.max(1, Math.min(PINCH_MAX, (g.scale * Math.hypot(a.x - b.x, a.y - b.y)) / g.distance)) : g.scale;
    const x = b ? g.x : g.x + (a.x - g.px);
    const y = b ? g.y : g.y + (a.y - g.py);
    setTouch({ scale, x: clamp(x, ((scale - 1) * rect.width) / 2), y: clamp(y, ((scale - 1) * rect.height) / 2) });
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    start();
  };

  const ratio = photo.width / photo.height;
  const pinched = touch.scale > 1 || touch.x !== 0 || touch.y !== 0;
  return (
    <div
      data-testid="zoom-stage"
      className="relative cursor-zoom-in touch-none overflow-hidden rounded-md bg-background [--side:2rem] sm:[--side:9rem]"
      style={{ aspectRatio: `${photo.width} / ${photo.height}`, width: `min(100vw - var(--side), (100svh - 9rem) * ${ratio})` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setOrigin(null); }}
    >
      <img
        src={photo.url}
        alt={visual.alt}
        width={photo.width}
        height={photo.height}
        draggable={false}
        className="h-full w-full animate-fade-in select-none object-contain transition-transform duration-150 ease-out"
        style={pinched ? { transform: `translate(${touch.x}px, ${touch.y}px) scale(${touch.scale})`, transitionDuration: "0ms" } : origin ? { transform: `scale(${HOVER_ZOOM})`, transformOrigin: origin } : undefined}
      />
    </div>
  );
}

/** Full-screen viewer on a dark background: zoom on the detail, arrows for the model's other visuals; Escape, the cross or a click outside closes it. */
export function ZoomViewer({ visuals, index, onChange, onClose }: { visuals: Visual[]; index: number | null; onChange: (index: number) => void; onClose: () => void }) {
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") onChange((index + visuals.length - 1) % visuals.length);
      if (e.key === "ArrowRight") onChange((index + 1) % visuals.length);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, visuals.length, onChange]);

  return (
    <Modal item={index} onClose={onClose} label="Visionneuse" variant="lightbox">
      {(i) => {
        const visual = visuals[i];
        if (!visual) return null;
        const outside = (e: React.MouseEvent) => { if (e.target === e.currentTarget) onClose(); };
        return (
          <div className="flex h-full flex-col" onMouseDown={outside}>
            <div className="relative flex min-h-0 flex-1 items-center justify-center pt-14" onMouseDown={outside}>
              <ZoomStage key={visual.photo.url} visual={visual} />
              {visuals.length > 1 && (
                <>
                  <button type="button" className={`${arrow} left-3`} onClick={() => onChange((i + visuals.length - 1) % visuals.length)} aria-label="Visuel précédent"><ChevronLeft /></button>
                  <button type="button" className={`${arrow} right-3`} onClick={() => onChange((i + 1) % visuals.length)} aria-label="Visuel suivant"><ChevronRight /></button>
                </>
              )}
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 px-5 py-4 sm:px-16" onMouseDown={outside}>
              <p className="truncate text-sm text-background/80">{visual.caption}</p>
              <p className="text-xs tabular-nums text-background/60" aria-live="polite">{i + 1} / {visuals.length}</p>
            </div>
          </div>
        );
      }}
    </Modal>
  );
}
