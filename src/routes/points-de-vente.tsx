import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { AvailabilityButton } from "../components/availability-button";
import { PageHero } from "../components/page-hero";
import { SiteFooter, SiteHeader } from "../components/site-chrome";
import { salesPoints, type SalesPoint } from "../lib/business";
import { tileOf } from "../lib/products";
import { communesOf, searchCommunes, searchWilayas } from "../lib/wilayas";
import { cn } from "../lib/utils";

export const Route = createFileRoute("/points-de-vente")({
  head: () => ({
    meta: [
      { title: "Points de vente — ZET CERAM" },
      { name: "description", content: "Où acheter les carreaux ZET CERAM : grossistes et détaillants en Algérie." },
      { property: "og:title", content: "Points de vente — ZET CERAM" },
      { property: "og:description", content: "Où acheter les carreaux ZET CERAM en Algérie." },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/points-de-vente" }],
  }),
  validateSearch: (search: Record<string, unknown>): { modele?: string } => (typeof search["modele"] === "string" ? { modele: search["modele"] } : {}),
  component: SalesPointsPage,
});

const heroTexture = tileOf("28x45/Nedjma", 1);
function PointsList({ points }: { points: SalesPoint[] }) {
  return (
    <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {points.map((p) => (
        <li key={`${p.name}-${p.phone}`} className="border border-border p-5 text-sm leading-relaxed">
          <p className="font-semibold">{p.name}</p>
          <p className="text-muted-foreground">{p.address}</p>
          <p className="mt-2 flex flex-wrap gap-x-4">
            {p.phone && <a className="text-cobalt" href={`tel:${p.phone.split("/")[0]?.replace(/[^\d+]/g, "")}`}>{p.phone}</a>}
            {p.map && <a className="text-cobalt underline underline-offset-4" href={p.map} target="_blank" rel="noopener noreferrer">Voir sur la carte</a>}
          </p>
        </li>
      ))}
    </ul>
  );
}

function SalesPointsPage() {
  const { modele } = Route.useSearch();
  const [text, setText] = useState("");
  const [wilaya, setWilaya] = useState<string | null>(null);
  const [commune, setCommune] = useState("");
  const matches = searchWilayas(text);
  const communeMatches = searchCommunes(text);
  const inWilaya = salesPoints.filter((p) => p.wilaya === wilaya);
  const inCommune = inWilaya.filter((p) => p.commune === commune);
  const points = inCommune.length > 0 ? inCommune : inWilaya;
  const place = commune && wilaya ? `la commune de ${commune} (wilaya de ${wilaya})` : wilaya ? `la wilaya de ${wilaya}` : null;
  const pick = (w: string, c = "") => { setWilaya(w); setCommune(c); };
  return (
    <main>
      <SiteHeader />

      <PageHero texture={heroTexture} textureAlt="Motif du carreau Nedjma">
        <p className="eyebrow text-sun">Points de vente</p>
        <h1 className="mt-3 max-w-4xl text-4xl leading-[1.08] sm:text-6xl">Où acheter nos carreaux.</h1>
        <p className="mt-5 max-w-xl border-l-2 border-sun pl-4 text-sm leading-relaxed text-background/90">ZET CERAM est vendu par un réseau de grossistes et de détaillants en Algérie.</p>
      </PageHero>

      <section className="bg-background py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <label className="relative block max-w-xl">
            <span className="mb-2 block text-sm font-semibold">Rechercher par wilaya ou par commune</span>
            <Search size={18} className="pointer-events-none absolute bottom-3.5 left-3.5 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={text}
              onChange={(e) => { setText(e.target.value); setWilaya(null); setCommune(""); }}
              placeholder="Alger, Hydra, Sétif…"
              className="h-12 w-full rounded-sm border border-input bg-background pl-11 pr-3 text-sm focus:border-cobalt"
            />
          </label>

          <ul className="mt-4 flex max-h-56 flex-wrap gap-2 overflow-y-auto" aria-label="Wilayas">
            {matches.map((w) => (
              <li key={w}>
                <button type="button" onClick={() => pick(w)} aria-pressed={w === wilaya} className={cn("h-10 rounded-full border px-4 text-sm transition-colors duration-150", w === wilaya ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-foreground")}>{w}</button>
              </li>
            ))}
          </ul>
          {communeMatches.length > 0 && (
            <ul className="mt-4 flex max-h-56 flex-wrap gap-2 overflow-y-auto" aria-label="Communes">
              {communeMatches.map((c) => {
                const active = c.wilaya === wilaya && c.commune === commune;
                return (
                  <li key={`${c.wilaya}-${c.commune}`}>
                    <button type="button" onClick={() => pick(c.wilaya, c.commune)} aria-pressed={active} className={cn("h-10 rounded-full border px-4 text-sm transition-colors duration-150", active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-foreground")}>{c.commune} <span className="opacity-60">· {c.wilaya}</span></button>
                  </li>
                );
              })}
            </ul>
          )}
          {matches.length === 0 && communeMatches.length === 0 && <p className="mt-4 text-sm text-muted-foreground">Aucune wilaya ni commune ne correspond.</p>}

          <div className="my-10" aria-live="polite">
            {!wilaya && text === "" && (
              <div className="grid gap-8">
                {searchWilayas("").filter((w) => salesPoints.some((p) => p.wilaya === w)).map((w) => (
                  <section key={w} aria-label={`Points de vente : ${w}`}>
                    <h2 className="text-2xl">{w}</h2>
                    <PointsList points={salesPoints.filter((p) => p.wilaya === w)} />
                  </section>
                ))}
              </div>
            )}
            {wilaya && (
              <section aria-label={`Points de vente : ${wilaya}`}>
                <h2 className="text-2xl">{commune ? `${commune}, ${wilaya}` : wilaya}</h2>
                <label className="mt-3 flex flex-wrap items-center gap-3 text-sm font-semibold">
                  Commune
                  <select value={commune} onChange={(e) => setCommune(e.target.value)} className="h-11 min-w-56 rounded-sm border border-input bg-background px-3 font-normal">
                    <option value="">Toutes les communes</option>
                    {communesOf(wilaya).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                {points.length === 0 ? (
                  <p className="mt-3 text-sm text-muted-foreground">Pas encore de point de vente référencé dans cette wilaya. Contactez-nous, nous vous orientons.</p>
                ) : (
                  <>
                    {commune && inCommune.length === 0 && <p className="mt-3 text-sm text-muted-foreground">Aucun point de vente référencé à {commune}. Voici ceux de la wilaya.</p>}
                    <PointsList points={points} />
                  </>
                )}
              </section>
            )}
          </div>

          <div className="border border-border bg-ivory p-8 text-center sm:p-12">
            <h2 className="text-2xl sm:text-3xl">Besoin d’aide ?</h2>
            <p className="mx-auto mt-3 max-w-xl leading-relaxed text-foreground/75">Indiquez-nous {place ? `que vous êtes dans ${place}` : "votre wilaya et votre commune"}{modele ? ` et le modèle ${modele}` : " et le modèle recherché"} : nous vous orientons vers le revendeur le plus proche.</p>
            <AvailabilityButton {...(modele ? { product: modele } : {})} size="lg" className="mt-6">Contactez-nous</AvailabilityButton>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
