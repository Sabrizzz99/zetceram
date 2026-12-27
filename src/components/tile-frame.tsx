import { cardBox, formats, thumbnail, type Product } from "../lib/products";
import { cn } from "../lib/utils";
import { Picture } from "./picture";

const HEXAGON = "polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)";

/**
 * Square white photo area, identical for every model. Inside, the tile is drawn whole, in its real
 * shape and horizontally, its longest side filling the area.
 */
export function TileFrame({ product, className, eager = false }: { product: Product; className?: string; eager?: boolean }) {
  const photo = thumbnail(product);
  const isHex = formats[product.format].shape === "Hexagonal";
  const box = cardBox(product.format, true);
  const rotate = photo !== undefined && photo.height > photo.width;
  // Slightly inset, so the shadow has room around the tile.
  const shape = { width: `${box.widthPct * 0.93}%`, height: `${box.heightPct * 0.93}%` };
  const clip = isHex ? { clipPath: HEXAGON } : undefined;

  return (
    <div className={cn("relative flex aspect-square items-center justify-center bg-background", className)}>
      {photo ? (
        <div style={shape} className="tile-shadow">
        <div style={clip} className={cn("relative h-full w-full overflow-hidden", !isHex && "rounded-md")}>
          <div className="absolute left-1/2 top-1/2" style={rotate ? { width: `${box.heightPct / box.widthPct * 100}%`, height: `${box.widthPct / box.heightPct * 100}%`, transform: "translate(-50%, -50%) rotate(90deg)" } : { width: "100%", height: "100%", transform: "translate(-50%, -50%)" }}>
            <Picture photo={photo} alt={`Carreau ${product.name}, ${formats[product.format].label}`} className="h-full w-full bg-background" {...(photo.contain ? { imgClassName: "object-contain" } : {})} eager={eager} />
          </div>
        </div>
        </div>
      ) : product.cover ? (
        <div style={shape} className="tile-shadow">
          <Picture photo={product.cover} alt={`Mise en situation : ${product.name}, ${formats[product.format].label}`} className="h-full w-full rounded-md bg-background" eager={eager} />
        </div>
      ) : (
        <div style={shape} className="tile-shadow">
          <div style={clip} role="img" aria-label={`${product.name}, ${formats[product.format].label} : visuel à venir`} className={cn("h-full w-full bg-foreground/5 [background-image:repeating-linear-gradient(45deg,transparent_0,transparent_7px,var(--border)_7px,var(--border)_8px)]", !isHex && "rounded-md")} />
        </div>
      )}
    </div>
  );
}
