import type { ReactNode } from "react";
import type { Photo } from "../lib/products";
import { cn } from "../lib/utils";

/** Page header: a tile pattern from the catalogue behind a dark veil, title on top. */
export function PageHero({ texture, textureAlt, compact = false, children }: { texture: Photo | undefined; textureAlt: string; compact?: boolean; children: ReactNode }) {
  return (
    <section className={cn("on-dark relative isolate overflow-hidden bg-ink text-background", compact ? "pb-5 pt-24" : "pb-12 pt-32 sm:pb-16 sm:pt-40")}>
      {texture && <img src={texture.url} alt={textureAlt} width={texture.width} height={texture.height} fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover" />}
      <div className="absolute inset-0 -z-10 bg-ink/75" />
      <div className="mx-auto max-w-7xl px-5 lg:px-8">{children}</div>
    </section>
  );
}
