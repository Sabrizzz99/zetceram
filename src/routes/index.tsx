import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Building2, ChevronLeft, ChevronRight, Home, Pause, Play, Ruler, Store } from "lucide-react";
import { Button } from "../components/ui/button";
import { Picture } from "../components/picture";
import { SiteFooter, SiteHeader } from "../components/site-chrome";
import { useQuote } from "../components/quote-dialog";
import { AvailabilityButton } from "../components/availability-button";
import { proofs } from "../lib/business";
import { ambianceOf, type Photo } from "../lib/products";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ZET CERAM — Carreaux algériens en terre cuite émaillée" },
      { name: "description", content: "Fabricant algérien de faïences murales et de carreaux en terre cuite émaillée, vendus par un réseau de grossistes et de détaillants. Choisissez votre modèle et vérifiez sa disponibilité près de chez vous." },
      { property: "og:title", content: "ZET CERAM — L’âme des carreaux algériens" },
      { property: "og:description", content: "Choisissez votre modèle et vérifiez sa disponibilité chez le revendeur le plus proche de chez vous." },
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

const audiences = [
  { icon: Home, title: "Particuliers", benefit: "Vous construisez ou rénovez ? Indiquez le modèle et votre wilaya : nous vérifions sa disponibilité chez le revendeur le plus proche.", action: "Vérifier la disponibilité", request: null },
  { icon: Ruler, title: "Architectes et décorateurs", benefit: "Des motifs et des formats documentés, avec des échantillons pour valider vos choix avec vos clients.", action: "Demander des échantillons", request: { type: "echantillon" } },
  { icon: Building2, title: "Entreprises et promoteurs", benefit: "Indiquez vos modèles et vos surfaces : nous vous orientons vers le grossiste de votre région.", action: "Vérifier la disponibilité", request: null },
  { icon: Store, title: "Grossistes et détaillants", benefit: "Un catalogue de 63 modèles à proposer à vos clients, avec des conditions établies selon vos volumes.", action: "Nous écrire", request: null },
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
            <h1 className="text-5xl leading-[1.06] text-card sm:text-6xl">L’âme des carreaux algériens.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-background/90 sm:text-xl">Faïences murales et terres cuites émaillées pour le revêtement de tous vos espaces, disponibles chez nos grossistes et détaillants.</p>
            <div className="mt-7 flex flex-wrap gap-3 [text-shadow:none]"><AvailabilityButton>Trouver près de chez moi</AvailabilityButton><Button variant="outline" className="border-background text-background hover:bg-background hover:text-foreground" asChild><Link to="/produits">Découvrir les produits</Link></Button></div>
          </div>
        </div>
        <div className="on-dark absolute bottom-5 right-20 flex items-center gap-1 bg-ink p-1 lg:right-24">
          <p className="mx-3 text-sm tabular-nums text-background" aria-live="polite">{slide + 1} / {count}</p>
          <Button variant="ghost" className={heroControl} onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Mettre le défilement en pause" : "Lancer le défilement"}>{playing ? <Pause size={18} /> : <Play size={18} />}</Button>
          <Button variant="ghost" className={heroControl} onClick={() => go(-1)} aria-label="Image précédente"><ChevronLeft /></Button>
          <Button variant="ghost" className={heroControl} onClick={() => go(1)} aria-label="Image suivante"><ChevronRight /></Button>
        </div>
      </section>

      <section className="border-b border-border bg-muted" aria-label="Nos services">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
          {proofs.map((p) => (
            <div key={p.title} className="border-border px-5 py-7 odd:border-r lg:border-r lg:px-8 lg:last:border-r-0 max-lg:[&:nth-child(-n+2)]:border-b">
              <dt className="text-xs uppercase tracking-[0.18em] text-terracotta">{p.title}</dt>
              <dd className="mt-2">
                {p.value && <span className="block font-display text-3xl">{p.value}</span>}
                <span className="mt-1 block text-base leading-relaxed text-foreground/75">{p.detail}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-background py-16 sm:py-24" aria-labelledby="pros-title">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="text-xs uppercase tracking-[0.25em] text-terracotta">Particuliers et professionnels</p>
          <h2 id="pros-title" className="mt-3 max-w-3xl text-4xl sm:text-5xl">Un réseau de revendeurs, près de chez vous.</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {audiences.map((a) => (
              <li key={a.title} className="flex flex-col border border-border bg-card p-6 transition-colors duration-200 hover:border-terracotta">
                <a.icon className="text-cobalt" size={26} strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-5 text-2xl leading-snug">{a.title}</h3>
                <p className="mt-3 flex-1 text-base leading-relaxed text-foreground/75">{a.benefit}</p>
                {a.request ? <Button variant="outline" size="sm" className="mt-6 self-start" onClick={() => openQuote(a.request)}>{a.action}</Button> : <AvailabilityButton variant="outline" size="sm" className="mt-6 self-start">{a.action}</AvailabilityButton>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="on-dark bg-ink py-16 text-background sm:py-24" aria-labelledby="steps-title">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="text-xs uppercase tracking-[0.25em] text-gold">Comment ça marche</p>
          <h2 id="steps-title" className="mt-3 max-w-3xl text-4xl sm:text-5xl">Du choix du modèle au point de vente, en quatre étapes.</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t border-background/25 pt-5">
                <span className="font-display text-4xl text-gold" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-2xl">{step.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-background/85">{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-2xl text-base leading-relaxed text-background/85">ZET CERAM n’assure pas de livraison : nos carreaux sont vendus par notre réseau de grossistes et de détaillants.</p>
          <div className="mt-6"><AvailabilityButton /></div>
        </div>
      </section>

      <section className="bg-background py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[1fr_1.25fr] lg:px-8">
          <p className="text-xs uppercase tracking-[0.25em] text-terracotta">La matière comme héritage</p>
          <div>
            <h2 className="text-3xl leading-tight sm:text-5xl">Chaque carreau porte la signature des espaces traditionnels algériens.</h2>
            <p className="mt-6 max-w-2xl leading-relaxed text-muted-foreground">Façonnées en pâte rouge, nos faïences murales et terres cuites révèlent sous l’émail brillant les nuances de la main, du feu et du temps.</p>
            <div className="mt-8"><Button asChild><Link to="/produits">Voir les produits <ArrowRight size={16} /></Link></Button></div>
          </div>
        </div>
      </section>

      <section className="bg-muted py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-terracotta">Inspirations</p>
              <h2 className="mt-3 max-w-2xl text-4xl sm:text-5xl">Imaginez autrement vos espaces.</h2>
            </div>
            <Button variant="outline" asChild><Link to="/inspirations">Toutes les inspirations <ArrowRight size={16} /></Link></Button>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {teasers.map((x) => (
              <Link key={x.photo.url} to="/inspirations" className="group block">
                <Picture photo={x.photo} alt={`Mise en situation : ${x.name}`} className="aspect-[4/3] w-full" imgClassName="transition-[opacity,transform] duration-200 group-hover:scale-[1.02]" />
                <p className="mt-2.5 font-display text-xl transition-colors duration-150 group-hover:text-terracotta">{x.name}</p>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-xs text-muted-foreground">Visuels : mises en situation, pas des réalisations.</p>
        </div>
      </section>

      <section className="bg-background py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-2 lg:px-8">
          {maisonImage && <Picture photo={maisonImage} alt="Mise en situation : salon en carreaux Casbah" className="aspect-[4/3] w-full" />}
          <div className="flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.25em] text-terracotta">La maison ZET CERAM</p>
            <h2 className="mt-3 text-4xl sm:text-5xl">Le geste ancien, tourné vers demain.</h2>
            <p className="mt-6 leading-relaxed text-muted-foreground">Notre passion naît de la terre cuite algérienne et des géométries historiques de ses faïences. Nous les réinterprétons avec un émail brillant, pour les architectures contemporaines comme pour les maisons de caractère.</p>
            <p className="mt-5 leading-relaxed text-muted-foreground">Une fierté issue de la tradition des faïenceries algériennes.</p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
