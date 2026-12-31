import { createFileRoute } from "@tanstack/react-router";
import { AvailabilityButton } from "../components/availability-button";
import { PageHero } from "../components/page-hero";
import { SiteFooter, SiteHeader } from "../components/site-chrome";
import { salesPoints } from "../lib/business";
import { tileOf } from "../lib/products";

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
const wilayas = [...new Set(salesPoints.map((p) => p.wilaya))].sort((a, b) => a.localeCompare(b, "fr"));

function SalesPointsPage() {
  const { modele } = Route.useSearch();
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
          {wilayas.map((wilaya) => (
            <section key={wilaya} className="mb-10" aria-label={wilaya}>
              <h2 className="text-2xl">{wilaya}</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {salesPoints.filter((p) => p.wilaya === wilaya).map((p) => (
                  <li key={`${p.name}-${p.address}`} className="border border-border p-5 text-sm leading-relaxed">
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-muted-foreground">{p.address}</p>
                    {p.phone && <a className="text-cobalt" href={`tel:${p.phone.replace(/\s/g, "")}`}>{p.phone}</a>}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <div className="border border-border bg-ivory p-8 text-center sm:p-12">
            <h2 className="text-2xl sm:text-3xl">{salesPoints.length > 0 ? "Besoin d’aide ?" : "La liste des points de vente arrive bientôt."}</h2>
            <p className="mx-auto mt-3 max-w-xl leading-relaxed text-foreground/75">Indiquez-nous votre wilaya{modele ? ` et le modèle ${modele}` : " et le modèle recherché"} : nous vous orientons vers le revendeur le plus proche.</p>
            <AvailabilityButton {...(modele ? { product: modele } : {})} size="lg" className="mt-6">Contactez-nous</AvailabilityButton>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
