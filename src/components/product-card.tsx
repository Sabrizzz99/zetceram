import { Link } from "@tanstack/react-router";
import type { FilterSearch } from "../lib/catalogue-search";
import { formats, type Product } from "../lib/products";
import { TileFrame } from "./tile-frame";

function preload(product: Product) {
  const first = product.ambiances[0] ?? product.tiles[0];
  if (first) new Image().src = first.url;
}

/** Catalogue card: opens the model's own page, carrying the current filters along. */
export function ProductCard({ product, search }: { product: Product; search: FilterSearch }) {
  return (
    <Link
      to="/produits/$slug"
      params={{ slug: product.slug }}
      search={search}
      onMouseEnter={() => preload(product)}
      onFocus={() => preload(product)}
      aria-label={`Voir le modèle ${product.name}, ${formats[product.format].label}`}
      className="group block rounded-lg border border-foreground/10 bg-background p-3.5 text-center shadow-xs transition-[border-color,box-shadow] duration-200 hover:border-foreground/25 hover:shadow-md"
    >
      <TileFrame product={product} />
      <p className="mt-3 truncate font-sans text-base font-medium transition-colors duration-150 group-hover:text-terracotta sm:text-lg">{product.name}</p>
      <p className="mt-0.5 text-sm text-muted-foreground">{formats[product.format].filterLabel} cm</p>
    </Link>
  );
}
