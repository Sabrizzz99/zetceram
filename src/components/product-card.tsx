import { useState, type PointerEvent } from "react";
import { Link } from "@tanstack/react-router";
import type { FilterSearch } from "../lib/catalogue-search";
import { formats, type Product } from "../lib/products";
import { TileFrame } from "./tile-frame";
import { cn } from "../lib/utils";

function preload(product: Product) {
  const first = product.ambiances[0] ?? product.tiles[0];
  if (first) new Image().src = first.url;
}

/** Catalogue card: opens the model's own page, carrying the current filters along. */
export function ProductCard({ product, search }: { product: Product; search: FilterSearch }) {
  const room = product.ambiances[0];
  // The room shot is only downloaded once a card is first hovered or focused.
  const [wanted, setWanted] = useState(false);
  const [ready, setReady] = useState(false);
  const onPointerEnter = (e: PointerEvent) => { if (e.pointerType === "mouse") setWanted(true); };

  return (
    <Link
      to="/produits/$slug"
      params={{ slug: product.slug }}
      search={search}
      onMouseEnter={() => preload(product)}
      onFocus={() => { preload(product); setWanted(true); }}
      onPointerEnter={onPointerEnter}
      aria-label={`Voir le modèle ${product.name}, ${formats[product.format].label}`}
      className="group block rounded-lg border border-foreground/10 bg-background p-3.5 text-center shadow-xs transition-[border-color,box-shadow] duration-200 hover:border-cobalt/40 hover:shadow-sm"
    >
      <div className="relative">
        <TileFrame product={product} className={cn("transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none", ready && "group-hover:scale-90 group-hover:opacity-0 group-focus-visible:scale-90 group-focus-visible:opacity-0")} />
        {wanted && room && (
          <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden rounded-md opacity-0 transition-opacity duration-500 ease-out motion-reduce:transition-none", ready && "group-hover:opacity-100 group-focus-visible:opacity-100")}>
            <img src={room.url} alt="" onLoad={() => setReady(true)} className={cn("h-full w-full scale-115 object-cover transition-transform duration-[1200ms] ease-out motion-reduce:scale-100 motion-reduce:transition-none", ready && "group-hover:scale-100 group-focus-visible:scale-100")} />
          </div>
        )}
      </div>
      <p className="mt-3 truncate font-sans text-base font-medium transition-colors duration-150 group-hover:text-cobalt sm:text-lg">{product.name}</p>
      <p className="mt-0.5 text-sm text-muted-foreground">{formats[product.format].filterLabel} cm</p>
    </Link>
  );
}
