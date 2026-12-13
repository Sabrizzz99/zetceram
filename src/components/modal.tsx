import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "../lib/utils";

const FADE_MS = 200;
/** Open dialogs, oldest first: only the top one reacts to the keyboard. */
const stack: symbol[] = [];
const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Dialog that fades in and out. Closes with the cross, Escape or a click outside.
 * It keeps showing the last item while it fades out.
 */
export function Modal<T>({ item, itemKey, onClose, label, variant = "sheet", panelClassName, children }: { item: T | null; itemKey?: string; onClose: () => void; label: string; variant?: "sheet" | "lightbox"; panelClassName?: string; children: (item: T) => ReactNode }) {
  const [shown, setShown] = useState<T | null>(null);
  const [visible, setVisible] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const open = item !== null;

  useEffect(() => {
    if (item !== null) {
      setShown(item);
      const t = window.setTimeout(() => setVisible(true), 20);
      return () => window.clearTimeout(t);
    }
    setVisible(false);
    const t = window.setTimeout(() => setShown(null), FADE_MS);
    return () => window.clearTimeout(t);
  }, [item]);

  // While open: lock page scroll, move focus in, restore it on close, handle Escape and Tab.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => panel.current?.focus(), 30);
    const id = Symbol("dialog");
    stack.push(id);
    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== id) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current();
      } else if (e.key === "Tab" && panel.current) {
        const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        const first = items[0];
        const last = items[items.length - 1];
        if (!first || !last) return;
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === panel.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      stack.splice(stack.indexOf(id), 1);
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    panel.current?.scrollTo({ top: 0 });
  }, [itemKey]);

  if (shown === null) return null;
  const lightbox = variant === "lightbox";

  return (
    <div
      className={cn("fixed inset-0 z-50 flex items-stretch justify-center bg-ink/70 transition-opacity duration-200", !lightbox && "sm:items-center sm:p-6", visible ? "opacity-100" : "opacity-0")}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={cn("relative w-full outline-none", lightbox ? "on-dark h-full bg-ink text-background" : "max-h-full max-w-6xl overflow-y-auto bg-background shadow-2xl sm:max-h-[92svh] sm:rounded-sm", panelClassName)}
      >
        <div className="sticky top-0 z-20 h-0">
          <button type="button" onClick={onClose} aria-label="Fermer" className={cn("absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-sm border transition-colors duration-150", lightbox ? "border-background/30 text-background hover:bg-background/10" : "border-border bg-background text-foreground hover:bg-muted")}>
            <X size={20} />
          </button>
        </div>
        {children(shown)}
      </div>
    </div>
  );
}
