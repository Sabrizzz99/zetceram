import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "../components/ui/button";
import { PageHero } from "../components/page-hero";
import { Picture } from "../components/picture";
import { ZoomViewer, type Visual } from "../components/zoom-viewer";
import { SiteFooter, SiteHeader } from "../components/site-chrome";
import { filterInspirations, inspirations, placeFilterLabels, placesWithPhotos, readPlace } from "../lib/inspirations";
import { tileOf } from "../lib/products";
import { cn } from "../lib/utils";

export const Route = createFileRoute("/inspirations")({
  head: () => ({
    meta: [
      { title: "Inspirations — ZET CERAM" },
      { name: "description", content: "Imaginez autrement vos espaces : photos réelles des carreaux ZET CERAM posés, classées par type de lieu." },
      { property: "og:title", content: "Inspirations ZET CERAM — Imaginez autrement vos espaces" },
      { property: "og:description", content: "Photos réelles de nos carreaux posés." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/inspirations" }],
  }),
  validateSearch: (search: Record<string, unknown>): { lieu?: string } => (typeof search["lieu"] === "string" ? { lieu: search["lieu"] } : {}),
  component: InspirationsPage,
});

const heroTexture = tileOf("15x30/Zellige", 1);
const places = placesWithPhotos(inspirations);
const filterChip = "inline-flex h-10 items-center rounded-full border px-4 text-sm transition-colors duration-150";

function InspirationsPage() {
  const { lieu } = Route.useSearch();
  const place = readPlace(lieu, places);
  const shown = filterInspirations(inspirations, place);
  const visuals: Visual[] = shown.map((item) => ({ photo: item.photo, alt: `${item.label}, carreaux posés`, caption: item.label }));
  const [open, setOpen] = useState<number | null>(null);

  return (
    <main>
      <SiteHeader />

      <PageHero texture={heroTexture} textureAlt="Motif du carreau Zellige">
        <p className="text-xs uppercase tracking-[0.25em] text-gold">Inspirations</p>
        <h1 className="mt-3 max-w-4xl text-4xl leading-[1.08] sm:text-6xl">Imaginez autrement vos espaces.</h1>
        <p className="mt-5 max-w-xl border-l-2 border-gold pl-4 text-sm leading-relaxed text-background/90">Des photos réelles de nos carreaux posés.</p>
      </PageHero>

      <section className="bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          {places.length > 0 && (
            <nav aria-label="Filtrer par type de lieu" className="flex flex-wrap gap-2">
              <Link to="/inspirations" search={{}} replace resetScroll={false} aria-current={place === null ? "true" : undefined} className={cn(filterChip, place === null ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white hover:border-foreground")}>Tout</Link>
              {places.map((p) => (
                <Link key={p} to="/inspirations" search={{ lieu: p }} replace resetScroll={false} aria-current={place === p ? "true" : undefined} className={cn(filterChip, place === p ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white hover:border-foreground")}>{placeFilterLabels[p]}</Link>
              ))}
            </nav>
          )}

          {shown.length === 0 ? (
            <p className="mt-8 text-muted-foreground">Les photos arrivent bientôt.</p>
          ) : (
            <ul className="mt-8 gap-4 sm:columns-2 lg:columns-3">
              {shown.map((item, i) => (
                <li key={item.photo.url} className="relative mb-4 break-inside-avoid overflow-hidden rounded-lg">
                  <button type="button" onClick={() => setOpen(i)} className="group block w-full cursor-zoom-in" aria-label={`Agrandir la photo : ${item.label}`}>
                    <Picture photo={item.photo} alt={`${item.label}, carreaux posés`} eager={i < 3} className="w-full bg-white" imgClassName="h-auto transition-[opacity,transform] duration-200 group-hover:scale-[1.02]" />
                  </button>
                  {item.productSlug ? (
                    <Link to="/produits/$slug" params={{ slug: item.productSlug }} className="absolute bottom-3 left-3 rounded-sm bg-ink/75 px-2.5 py-1.5 text-xs text-background underline-offset-2 transition-colors duration-150 hover:bg-ink hover:underline">{item.label}</Link>
                  ) : (
                    <p className="pointer-events-none absolute bottom-3 left-3 rounded-sm bg-ink/75 px-2.5 py-1.5 text-xs text-background">{item.label}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="bg-muted py-14 sm:py-16">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 lg:px-8">
          <h2 className="text-3xl sm:text-4xl">Trouvez le modèle de votre espace.</h2>
          <Button asChild><Link to="/produits">Voir les produits <ArrowRight size={16} /></Link></Button>
        </div>
      </section>

      <SiteFooter />

      <ZoomViewer visuals={visuals} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
    </main>
  );
}
