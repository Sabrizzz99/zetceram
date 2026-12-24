import collectionFloorPhoto from "../assets/catalogue/30x30/pompei/ambiances/amb-pompei-b.jpg.asset.json";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Building2, ChevronLeft, ChevronRight, Home, Pause, Play, Ruler, Store } from "lucide-react";
import { Button } from "../components/ui/button";
import { Picture } from "../components/picture";
import { SiteFooter, SiteHeader } from "../components/site-chrome";
import { useQuote } from "../components/quote-dialog";
import { AvailabilityButton } from "../components/availability-button";
import { proofs } from "../lib/business";
import { ProductCard } from "../components/product-card";
import { visibleProducts } from "../lib/catalogue-search";
import { ambianceOf, destinationLabel, formatIds, formats, products, type FormatId, type Photo } from "../lib/products";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ZET CERAM — Carreaux algériens en terre cuite émaillée" },
      { name: "description", content: "Fabricant algérien de faïences murales et de carreaux en terre cuite émaillée, vendus par un réseau de grossistes et de détaillants. Découvrez les collections et vérifiez la disponibilité près de chez vous." },
      { property: "og:title", content: "ZET CERAM — L’âme des carreaux algériens" },
      { property: "og:description", content: "Découvrez les collections et vérifiez la disponibilité d’un modèle chez le revendeur le plus proche de chez vous." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});

const SLIDE_MS = 5000;
const isPhoto = (v: Photo | undefined): v is Photo => v !== undefined;
const heroSlides = [
  { photo: ambianceOf("15x30/Casbah", 2), name: "Casbah" },
  { photo: ambianceOf("28x45/Gazelle"), name: "Gazelle" },
  { photo: ambianceOf("hex-29x33/Florenca"), name: "Florenca" },
].flatMap((s) => (isPhoto(s.photo) ? [{ photo: s.photo, name: s.name }] : []));
const teasers = [
  { photo: ambianceOf("15x30/Chems"), name: "Chems" },
  { photo: ambianceOf("28x45/Hexa"), name: "Hexa" },
  { photo: ambianceOf("30x30/Timimoune", 1), name: "Timimoune" },
].flatMap((s) => (isPhoto(s.photo) ? [{ photo: s.photo, name: s.name }] : []));
const maisonImage = ambianceOf("15x30/Casbah", 1);

/** The four official formats, each shown with a room shot of one of its models. */
const collectionCovers: Record<FormatId, string> = { "28x45": "Britania", "15x30": "Zellige", "hex-29x33": "Heritage", "30x30": "Pompei" };
const collections = formatIds.map((format) => ({
  format,
  title: formats[format].family,
  use: [destinationLabel(format), formats[format].setting].filter(Boolean).join(" · "),
  count: visibleProducts({ format: [format] }).length,
  model: collectionCovers[format],
  photo: format === "30x30" ? { url: collectionFloorPhoto.url, width: 1200, height: 630, label: "B" } : ambianceOf(`${format}/${collectionCovers[format]}`),
}));

/** Models with traditional patterns shown on the home page; only those that have a tile photo. */
const motifs = ["15x30/Zellige", "15x30/Andalous", "30x30/Arabesque", "30x30/Timgad", "28x45/Nedjma", "15x30/Tlemcene"]
  .flatMap((id) => products.filter((p) => p.id === id && p.tiles.length > 0))
  .slice(0, 4);

const audiences = [
  { icon: Home, title: "Particuliers", benefit: "Vous construisez ou rénovez ? Indiquez le modèle et votre wilaya : nous vérifions sa disponibilité chez le revendeur le plus proche.", action: "Vérifier la disponibilité", request: null },
  { icon: Ruler, title: "Architectes et décorateurs", benefit: "Des motifs et des formats documentés, avec des échantillons pour valider vos choix avec vos clients.", action: "Demander des échantillons", request: { type: "echantillon" } },
  { icon: Building2, title: "Entreprises et promoteurs", benefit: "Indiquez vos modèles et vos surfaces : nous vous orientons vers le grossiste de votre région.", action: "Vérifier la disponibilité", request: null },
  { icon: Store, title: "Grossistes et détaillants", benefit: `Un catalogue de ${products.length} modèles à proposer à vos clients, avec des conditions établies selon vos volumes.`, action: "Nous écrire", request: null },
] as const;

const steps = [
  { title: "Choisissez", text: "Parcourez le catalogue et repérez les modèles qui vous plaisent." },
  { title: "Écrivez-nous", text: "Sur WhatsApp, indiquez les modèles, la surface à couvrir et votre wilaya." },
  { title: "Nous vérifions", text: "Nous interrogeons les grossistes et les détaillants les plus proches de chez vous." },
  { title: "En point de vente", text: "Nous vous orientons vers le revendeur où trouver vos carreaux." },
];

const heroControl = "h-10 w-10 px-0 hover:bg-background/15";

function Index() {
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const touchX = useRef<number | null>(null);
  const openQuote = useQuote();
  const count = heroSlides.length;
  const go = (step: number) => setSlide((value) => (value + step + count) % count);

  // Decided after mount: no automatic start for visitors who prefer reduced motion.
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!playing || hovered || count < 2) return;
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % count), SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [playing, hovered, count]);

  return (
    <main>
      <SiteHeader />

      <section
        aria-roledescription="carrousel"
        aria-label="Mises en situation"
        className="relative h-[100svh] touch-pan-y overflow-hidden bg-ink text-background"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onTouchStart={(e) => { touchX.current = e.touches[0]?.clientX ?? null; }}
        onTouchEnd={(e) => {
          const end = e.changedTouches[0]?.clientX;
          if (touchX.current !== null && end !== undefined && Math.abs(end - touchX.current) > 40) go(end < touchX.current ? 1 : -1);
          touchX.current = null;
        }}
      >
        {heroSlides.map((s, i) => (
          <img key={s.photo.url} src={s.photo.url} alt={`Mise en situation : ${s.name}`} aria-hidden={i !== slide} fetchPriority={i === 0 ? "high" : "low"} width={s.photo.width} height={s.photo.height} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${i === slide ? "opacity-100" : "opacity-0"}`} />
        ))}
        {/* Veils that keep the text readable on every photo: the header band, a dark side under the text, a darker foot. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-ink/65" />
        <div aria-hidden="true" data-testid="hero-veil" className="hero-veil pointer-events-none absolute inset-0" />
        <div className="on-dark relative mx-auto flex h-full max-w-7xl items-end px-5 pb-20 pt-24 lg:px-8">
          <div data-testid="hero-text" className="text-shadow-soft max-w-2xl animate-reveal">
            <p className="eyebrow hidden text-sun sm:block">Céramique algérienne · Terre cuite émaillée</p>
            <h1 className="text-5xl leading-[1.06] text-background sm:mt-4 sm:text-7xl">L’âme des carreaux algériens.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-background/90 sm:text-xl">Faïences murales et terres cuites émaillées pour le revêtement de tous vos espaces, disponibles chez nos grossistes et détaillants.</p>
            <div className="mt-8 grid gap-3 [text-shadow:none] sm:flex sm:flex-wrap">
              <Button variant="sun" size="lg" asChild><Link to="/produits">Découvrir les collections <ArrowRight size={16} aria-hidden="true" /></Link></Button>
              <AvailabilityButton variant="outline" size="lg" className="border-background text-background hover:bg-background hover:text-foreground" />
            </div>
          </div>
        </div>
        <div className="on-dark absolute bottom-5 right-20 flex items-center gap-1 bg-ink p-1 lg:right-24">
          <p className="mx-3 text-sm tabular-nums text-background" aria-live="polite">{slide + 1} / {count}</p>
          <Button variant="ghost" className={heroControl} onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Mettre le défilement en pause" : "Lancer le défilement"}>{playing ? <Pause size={18} /> : <Play size={18} />}</Button>
          <Button variant="ghost" className={heroControl} onClick={() => go(-1)} aria-label="Image précédente"><ChevronLeft /></Button>
          <Button variant="ghost" className={heroControl} onClick={() => go(1)} aria-label="Image suivante"><ChevronRight /></Button>
        </div>
      </section>

      <section className="border-b border-border bg-ivory" aria-label="Nos services">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
          {proofs.map((p) => (
            <div key={p.title} className="border-border px-5 py-7 odd:border-r lg:border-r lg:px-8 lg:last:border-r-0 max-lg:[&:nth-child(-n+2)]:border-b">
              <dt className="eyebrow text-terracotta-deep">{p.title}</dt>
              <dd className="mt-2">
                {p.value && <span className="block font-display text-3xl text-cobalt">{p.value}</span>}
                <span className="mt-1 block text-base leading-relaxed text-foreground/75">{p.detail}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-background py-20 sm:py-28" aria-labelledby="collections-title">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-terracotta-deep">Les collections</p>
              <h2 id="collections-title" className="mt-4 max-w-2xl text-4xl leading-tight sm:text-5xl">Quatre formats, pour le sol et pour le mur.</h2>
            </div>
            <Button variant="outline" asChild><Link to="/produits">Tout le catalogue <ArrowRight size={16} aria-hidden="true" /></Link></Button>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {collections.map((c) => (
              <li key={c.format}>
                <Link to="/produits" search={{ format: [c.format] }} className="group block">
                  {c.photo && <Picture photo={c.photo} alt={`Mise en situation : ${c.model}, ${c.title}`} className="aspect-[3/4] w-full" imgClassName="transition-[opacity,transform] duration-200 group-hover:scale-[1.02]" />}
                  <h3 className="mt-4 text-xl leading-snug transition-colors duration-150 group-hover:text-cobalt sm:text-2xl">{c.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{c.count} modèles · {c.use}</p>
                  <p className="mt-3 inline-flex items-center gap-2 border-b border-terracotta pb-1 text-xs font-semibold uppercase tracking-widest text-foreground">Voir la collection <ArrowRight size={14} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" /></p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-ivory py-20 sm:py-28" aria-labelledby="heritage-title">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            {maisonImage && <Picture photo={maisonImage} alt="Mise en situation : salon en carreaux Casbah" className="aspect-[4/3] w-full lg:aspect-auto lg:h-full lg:min-h-[32rem]" />}
            <div className="flex flex-col justify-center">
              <p className="eyebrow text-terracotta-deep">Terre cuite émaillée · Patrimoine algérien</p>
              <h2 id="heritage-title" className="mt-4 text-4xl leading-tight sm:text-5xl">Chaque carreau porte la signature des espaces traditionnels algériens.</h2>
              <p className="mt-7 text-lg leading-relaxed text-foreground/80">Façonnées en pâte rouge, nos faïences murales et terres cuites révèlent sous l’émail brillant les nuances de la main, du feu et du temps.</p>
              <p className="mt-4 leading-relaxed text-foreground/80">Notre passion naît de la terre cuite algérienne et des géométries historiques de ses faïences. Nous les réinterprétons avec un émail brillant, pour les architectures contemporaines comme pour les maisons de caractère.</p>
              <blockquote className="mt-9 border-l-2 border-terracotta pl-5">
                <p className="font-display text-2xl italic leading-snug text-cobalt sm:text-3xl">Le geste ancien, tourné vers demain.</p>
                <footer className="mt-2 text-sm text-muted-foreground">Une fierté issue de la tradition des faïenceries algériennes.</footer>
              </blockquote>
            </div>
          </div>

          {motifs.length > 0 && (
            <div className="mt-16 border-t border-border pt-12 sm:mt-20">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h3 className="text-2xl sm:text-3xl">Des motifs traditionnels, réinterprétés.</h3>
                <Link to="/produits" className="inline-flex items-center gap-2 border-b border-terracotta pb-1 text-xs font-semibold uppercase tracking-widest transition-colors duration-150 hover:text-cobalt">Voir tous les modèles <ArrowRight size={14} aria-hidden="true" /></Link>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
                {motifs.map((p) => <ProductCard key={p.id} product={p} search={{}} />)}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="bg-background py-20 sm:py-28" aria-labelledby="inspirations-title">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-terracotta-deep">Inspirations</p>
              <h2 id="inspirations-title" className="mt-4 max-w-2xl text-4xl leading-tight sm:text-5xl">Imaginez autrement vos espaces.</h2>
            </div>
            <Button variant="outline" asChild><Link to="/inspirations">Toutes les inspirations <ArrowRight size={16} aria-hidden="true" /></Link></Button>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-3 lg:gap-6">
            {teasers.map((x) => (
              <Link key={x.photo.url} to="/inspirations" className="group block">
                <Picture photo={x.photo} alt={`Mise en situation : ${x.name}`} className="aspect-[4/5] w-full" imgClassName="transition-[opacity,transform] duration-200 group-hover:scale-[1.02]" />
                <p className="mt-3 font-display text-xl transition-colors duration-150 group-hover:text-cobalt">{x.name}</p>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-xs text-muted-foreground">Visuels : mises en situation, pas des réalisations.</p>
        </div>
      </section>

      <section className="border-t border-border bg-ivory py-20 sm:py-28" aria-labelledby="pros-title">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="eyebrow text-terracotta-deep">Le réseau de distribution</p>
          <h2 id="pros-title" className="mt-4 max-w-3xl text-4xl leading-tight sm:text-5xl">Un réseau de revendeurs, près de chez vous.</h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/80">ZET CERAM n’assure pas de livraison : nos carreaux sont vendus par notre réseau de grossistes et de détaillants.</p>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {audiences.map((a) => (
              <li key={a.title} className="flex flex-col border border-border bg-background p-6 transition-colors duration-200 hover:border-cobalt">
                <a.icon className="text-cobalt" size={26} strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-5 text-2xl leading-snug">{a.title}</h3>
                <p className="mt-3 flex-1 text-base leading-relaxed text-foreground/75">{a.benefit}</p>
                {a.request ? <Button variant="outline" size="sm" className="mt-6 self-start" onClick={() => openQuote(a.request)}>{a.action}</Button> : <AvailabilityButton variant="outline" size="sm" className="mt-6 self-start">{a.action}</AvailabilityButton>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="on-dark bg-ink py-20 text-background sm:py-28" aria-labelledby="steps-title">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="eyebrow text-sun">Comment ça marche</p>
          <h2 id="steps-title" className="mt-4 max-w-3xl text-4xl leading-tight sm:text-5xl">Du choix du modèle au point de vente, en quatre étapes.</h2>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t border-background/25 pt-5">
                <span className="font-display text-4xl text-sun" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-2xl">{step.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-background/85">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12"><AvailabilityButton variant="sun" size="lg" /></div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
