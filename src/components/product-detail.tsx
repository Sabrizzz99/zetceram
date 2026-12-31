import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Download, FileText, LayoutGrid } from "lucide-react";
import { technical } from "../lib/business";
import type { FilterSearch } from "../lib/catalogue-search";
import { coloursOf, describe, destinationLabel, formats, relatedProducts, thicknessLabel, type Product } from "../lib/products";
import { cn } from "../lib/utils";
import { AvailabilityButton } from "./availability-button";
import { Picture } from "./picture";
import { ProductCard } from "./product-card";
import { Tile3D } from "./tile-3d";
import { ZoomViewer, type Visual } from "./zoom-viewer";
import { TileFrame } from "./tile-frame";
import { useQuote } from "./quote-dialog";
import { Button } from "./ui/button";

const pagerLink = "flex h-10 w-10 items-center justify-center rounded-sm text-cobalt transition-colors duration-150 hover:bg-ivory";
const galleryArrow = "absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-md transition-colors duration-150 hover:bg-muted";
const thumb = (active: boolean) => cn("block overflow-hidden rounded-md border-2 transition-colors duration-150", active ? "border-cobalt" : "border-transparent hover:border-border");

/** Body of a model's page: name on top, room shot with the tile on its right, then description and specifications. */
export function ProductDetail({ product, search, previous, next }: { product: Product; search: FilterSearch; previous?: Product | undefined; next?: Product | undefined }) {
  const [roomIndex, setRoomIndex] = useState(0);
  const [tileIndex, setTileIndex] = useState(0);
  const openQuote = useQuote();
  const spec = formats[product.format];
  const sheet = technical[product.format];
  const room = product.ambiances[Math.min(roomIndex, Math.max(product.ambiances.length - 1, 0))];
  const tile = product.tiles[Math.min(tileIndex, Math.max(product.tiles.length - 1, 0))];
  const tileCount = product.tiles.length;

  // The viewer runs through the tile visuals first, then the room shots.
  const [viewer, setViewer] = useState<number | null>(null);
  const [roomOrigin, setRoomOrigin] = useState<string | null>(null);
  const visuals = useMemo<Visual[]>(() => [
    ...product.tiles.map((photo) => ({ photo, alt: `Carreau ${product.name}, ${photo.label}`, caption: `${product.name} · ${photo.label}` })),
    ...product.ambiances.map((photo) => ({ photo, alt: `Mise en situation : ${product.name}`, caption: `${product.name} · Mise en situation` })),
  ], [product]);

  useEffect(() => { setRoomIndex(0); setTileIndex(0); setViewer(null); }, [product.id]);

  const interest = `${product.name} · ${spec.label}`;
  const family = spec.shape === "Hexagonal" ? "Hexagonal" : spec.family;
  // A value that has not been supplied is left out: nothing is shown until the official figure exists.
  const features = ([
    ["Format", spec.label],
    ["Finition", sheet.finish],
    ["Couleurs", coloursOf(product).join(", ")],
    ["Épaisseur", thicknessLabel(product.format) ?? ""],
    ["Forme", spec.shape],
    ["Usage", [destinationLabel(product.format), spec.setting].filter(Boolean).join(" · ")],
    ["Classement antidérapant", sheet.slipRating],
    ["Résistance", sheet.resistance],
    ["Entretien", sheet.care],
    ["Surface par boîte", sheet.m2PerBox],
    ["Surface par palette", sheet.m2PerPallet],
  ] satisfies [string, string][]).filter(([, v]) => v !== "");
  const others = relatedProducts(product);
  const [intro, usage] = describe(product, sheet.finish);

  return (
    <article className="mx-auto max-w-7xl px-5 pb-16 pt-6 lg:px-8">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <nav aria-label="Fil d’Ariane" className="min-w-0 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li><Link to="/" className="transition-colors duration-150 hover:text-cobalt">Accueil</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link to="/produits" search={{ format: [product.format] }} className="transition-colors duration-150 hover:text-cobalt">{family}</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="truncate font-semibold text-foreground">{product.name}</li>
          </ol>
        </nav>
        <div className="flex items-center">
          {previous && <Link to="/produits/$slug" params={{ slug: previous.slug }} search={search} replace className={pagerLink} aria-label={`Modèle précédent : ${previous.name}`}><ChevronLeft size={18} /></Link>}
          <Link to="/produits" search={search} className={pagerLink} aria-label="Retour à la grille des produits"><LayoutGrid size={16} /></Link>
          {next && <Link to="/produits/$slug" params={{ slug: next.slug }} search={search} replace className={pagerLink} aria-label={`Modèle suivant : ${next.name}`}><ChevronRight size={18} /></Link>}
        </div>
      </div>

      <header className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-4xl sm:text-5xl">{product.name}</h1>
        <p className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-primary px-4 py-1.5 text-primary-foreground">{spec.label}</span>
          <span className="rounded-full border border-border px-4 py-1.5">Finition {sheet.finish.toLowerCase()}</span>
        </p>
      </header>

      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-8">
        <div className="min-w-0">
          {room ? (
            <section aria-label="Mises en situation">
              <div className="relative">
              <button
                type="button"
                data-testid="room-photo"
                onClick={() => setViewer(tileCount + product.ambiances.indexOf(room))}
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse") return;
                  const r = e.currentTarget.getBoundingClientRect();
                  setRoomOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
                }}
                onPointerLeave={() => setRoomOrigin(null)}
                aria-label={`Agrandir la mise en situation du modèle ${product.name}`}
                className="block w-full cursor-zoom-in overflow-hidden rounded-xl"
              >
                <Picture key={room.url} photo={room} alt={`Mise en situation : ${product.name}`} eager className="aspect-[4/3] w-full animate-fade-in" imgClassName="transition-[opacity,transform] ease-out" imgStyle={roomOrigin ? { transform: "scale(2)", transformOrigin: roomOrigin } : undefined} />
              </button>
              {product.ambiances.length > 1 && (
                <>
                  <button type="button" className={cn(galleryArrow, "left-3")} onClick={() => setRoomIndex((product.ambiances.indexOf(room) + product.ambiances.length - 1) % product.ambiances.length)} aria-label="Mise en situation précédente"><ChevronLeft size={18} /></button>
                  <button type="button" className={cn(galleryArrow, "right-3")} onClick={() => setRoomIndex((product.ambiances.indexOf(room) + 1) % product.ambiances.length)} aria-label="Mise en situation suivante"><ChevronRight size={18} /></button>
                </>
              )}
              </div>
              {product.ambiances.length > 1 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {product.ambiances.map((photo, i) => (
                    <li key={photo.url}>
                      <button type="button" onClick={() => setRoomIndex(i)} aria-label={`Afficher la mise en situation ${i + 1} sur ${product.ambiances.length}`} aria-pressed={i === roomIndex} className={cn(thumb(i === roomIndex), "h-16 w-24")}>
                        <Picture photo={photo} alt="" className="h-full w-full" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : (
            <p className="rounded-xl border border-border bg-muted p-6 text-sm text-muted-foreground">Mise en situation à venir.</p>
          )}
        </div>

        <div className="grid min-w-0 content-start gap-4">
          {tile ? (
            <section aria-label="Galerie du carreau">
              <div className="relative overflow-hidden rounded-xl bg-background">
                <Tile3D key={tile.url} photo={tile} format={product.format} name={product.name} onOpen={() => setViewer(tileIndex)} />
                {tileCount > 1 && (
                  <>
                    <button type="button" className={cn(galleryArrow, "left-3")} onClick={() => setTileIndex((tileIndex + tileCount - 1) % tileCount)} aria-label="Visuel précédent du carreau"><ChevronLeft size={18} /></button>
                    <button type="button" className={cn(galleryArrow, "right-3")} onClick={() => setTileIndex((tileIndex + 1) % tileCount)} aria-label="Visuel suivant du carreau"><ChevronRight size={18} /></button>
                  </>
                )}
              </div>
              {tileCount > 1 && (
                <>
                  <ul className="mt-3 flex flex-wrap gap-2" aria-label="Unis et décors">
                    {product.tiles.map((photo, i) => (
                      <li key={photo.url}>
                        <button type="button" onClick={() => setTileIndex(i)} aria-label={`Visuel ${photo.label}`} aria-pressed={i === tileIndex} title={photo.label} className={cn(thumb(i === tileIndex), "h-14 w-14")}>
                          <Picture photo={photo} alt="" className="h-full w-full bg-background" {...(photo.contain ? { imgClassName: "object-contain" } : {})} />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">Visuel affiché : <span className="font-medium text-foreground">{tile.label}</span> ({tileIndex + 1} sur {tileCount})</p>
                </>
              )}
            </section>
          ) : !room && (
            <section aria-label="Le carreau">
              <TileFrame product={product} className="w-full rounded-xl border border-border p-3.5" />
              <p className="mt-2 text-sm text-muted-foreground">Visuel du carreau à venir.</p>
            </section>
          )}

          <section aria-labelledby="product-actions">
            <h2 id="product-actions" className="sr-only">Ce modèle vous intéresse ?</h2>
            <div className="grid gap-3">
              <AvailabilityButton product={interest} size="lg">Vérifier la disponibilité</AvailabilityButton>
              {sheet.datasheetUrl ? (
                <Button variant="outline" asChild><a href={sheet.datasheetUrl} download><Download size={16} /> Télécharger la fiche technique</a></Button>
              ) : (
                <Button variant="outline" onClick={() => openQuote({ type: "fiche-technique", products: interest })}><FileText size={16} /> Demander la fiche technique</Button>
              )}
            </div>
          </section>
        </div>
      </div>

      <div className="mt-10 grid gap-8 border-t border-border pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
        <div className="min-w-0">
          <p className="text-sm leading-relaxed text-foreground/80"><strong className="font-semibold text-foreground">{product.name}</strong>{intro.slice(product.name.length)}</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">{usage}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Nos carreaux sont vendus par notre réseau de grossistes et de détaillants : nous vérifions la disponibilité près de chez vous.</p>
        </div>

        <section className="min-w-0" aria-labelledby="product-features">
          <h2 id="product-features" className="text-2xl">Caractéristiques techniques</h2>
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3">
            {features.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{k}</dt>
                <dd className="mt-1.5 text-sm font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {others.length > 0 && (
        <section className="mt-14" aria-labelledby="product-autres">
          <h2 id="product-autres" className="text-2xl">Autres modèles</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-6">{others.map((p) => <ProductCard key={p.id} product={p} search={search} />)}</div>
        </section>
      )}
      <ZoomViewer visuals={visuals} index={viewer} onChange={setViewer} onClose={() => setViewer(null)} />
    </article>
  );
}
