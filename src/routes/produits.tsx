import { createFileRoute, redirect } from "@tanstack/react-router";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { useEffect, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { z } from "zod";
import { PageHero } from "../components/page-hero";
import { ProductCard } from "../components/product-card";
import { SiteFooter, SiteHeader } from "../components/site-chrome";
import { filterSearchFields, filtersOnly, readFilters, visibleProducts } from "../lib/catalogue-search";
import { countReferences, destinationOptions, formatFilterOptions, formats, products, finishOptions, tileOf } from "../lib/products";
import { cn } from "../lib/utils";

const searchSchema = z.object({
  ...filterSearchFields,
  /** Former address of a model (when it opened over the list): sent on to the model's page. */
  modele: fallback(z.string().optional(), undefined),
});

export const Route = createFileRoute("/produits")({
  validateSearch: zodValidator(searchSchema),
  beforeLoad: ({ search }) => {
    if (search.modele === undefined) return;
    const product = products.find((p) => p.id === search.modele);
    const filters = filtersOnly(search);
    throw product ? redirect({ to: "/produits/$slug", params: { slug: product.slug }, search: filters, replace: true }) : redirect({ to: "/produits", search: filters, replace: true });
  },
  head: () => ({
    meta: [
      { title: "Produits — ZET CERAM" },
      { name: "description", content: "Le catalogue ZET CERAM : murs 28 × 45 et 15 × 30 cm, hexagonal 29 × 33 cm, sol 30 × 30 cm. Recherchez et filtrez les modèles par destination, format et finition." },
      { property: "og:title", content: "Les produits ZET CERAM — Carreaux algériens en terre cuite émaillée" },
      { property: "og:description", content: "Faïences murales, carreaux de sol et hexagones : trouvez votre modèle par destination, format et finition." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/produits" }],
  }),
  component: ProduitsPage,
});

const heroTexture = tileOf("28x45/Nedjma", 1);

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function FilterGroup<T extends string>({ title, options, selected, label, count, onToggle }: { title: string; options: readonly T[]; selected: T[]; label: (v: T) => string; /** Number of models of the whole catalogue the option keeps. */ count: (v: T) => number; onToggle: (v: T) => void }) {
  return (
    <fieldset className="border-t border-border py-4">
      <legend className="eyebrow float-left mb-2.5 w-full text-terracotta-deep">{title}</legend>
      <div className="clear-both grid gap-1">
        {options.map((o) => {
          const active = selected.includes(o);
          return (
            <label key={o} className={cn("flex min-h-10 cursor-pointer items-center gap-3 rounded-sm border px-2.5 py-1.5 text-sm transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt", active ? "border-cobalt bg-cobalt/5 font-semibold text-cobalt" : "border-transparent hover:bg-ivory")}>
              <input type="checkbox" className="h-4 w-4 accent-[var(--cobalt)] outline-none" checked={active} onChange={() => onToggle(o)} />
              <span className="min-w-0 flex-1">{label(o)}</span>
              <span className="text-xs font-normal tabular-nums text-muted-foreground" aria-label={`${count(o)} modèles`}>{count(o)}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function ProduitsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [text, setText] = useState(search.q ?? "");
  useEffect(() => setText(search.q ?? ""), [search.q]);

  const filters = filtersOnly(search);
  const { destinations, formats: formatSel, finishes } = readFilters(filters);
  const visible = visibleProducts(filters);
  const activeCount = destinations.length + formatSel.length + finishes.length;
  const hasFilters = activeCount > 0 || (search.q ?? "") !== "";
  const references = countReferences(visible);

  const list = (values: string[]) => (values.length > 0 ? values : undefined);
  const setFilters = (patch: Partial<Pick<typeof search, "dest" | "format" | "finition" | "q">>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });
  const reset = () => navigate({ search: {}, replace: true, resetScroll: false });

  return (
    <main>
      <SiteHeader />

      <PageHero texture={heroTexture} textureAlt="Motif du carreau Nedjma" compact>
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <h1 className="text-3xl sm:text-4xl">Produits</h1>
          <p className="text-sm font-light text-background/85">Faïences murales, hexagones et carreaux de sol.</p>
        </div>
      </PageHero>

      <section className="bg-background pb-16 pt-4">
        <div className="mx-auto grid max-w-7xl gap-x-8 gap-y-5 px-5 md:grid-cols-[12.5rem_minmax(0,1fr)] lg:px-8">
          <aside aria-label="Recherche et filtres" className="md:sticky md:top-4 md:max-h-[calc(100svh-2rem)] md:self-start md:overflow-y-auto md:pr-1">
            <label className="relative block">
              <span className="sr-only">Rechercher un modèle</span>
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                type="search"
                value={text}
                onChange={(e) => { setText(e.target.value); void setFilters({ q: e.target.value.trim() === "" ? undefined : e.target.value }); }}
                placeholder="Rechercher un modèle"
                className="h-10 w-full rounded-sm border border-input bg-background pl-9 pr-3 text-sm transition-colors duration-150 placeholder:text-muted-foreground focus:border-cobalt"
              />
            </label>
            <p className="mt-3 text-xs font-medium uppercase tracking-wider text-muted-foreground" role="status">
              {visible.length} {visible.length > 1 ? "modèles" : "modèle"} · {references} {references > 1 ? "références" : "référence"}
            </p>
            <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 md:grid-cols-1">
              <button type="button" className="flex h-10 items-center justify-between gap-2 rounded-sm border border-border px-3 text-sm font-medium transition-colors duration-150 hover:bg-muted md:hidden" aria-expanded={filtersOpen} aria-controls="filtres" onClick={() => setFiltersOpen((o) => !o)}>
                <span>Filtres{activeCount > 0 ? ` (${activeCount})` : ""}</span>
                <ChevronDown size={16} className={cn("transition-transform duration-200", filtersOpen && "rotate-180")} aria-hidden="true" />
              </button>
              <button type="button" onClick={reset} disabled={!hasFilters} className="h-10 rounded-sm border border-border px-3 text-xs font-semibold uppercase tracking-wider transition-colors duration-150 hover:bg-muted disabled:opacity-40 md:h-9">Réinitialiser</button>
            </div>
            <div id="filtres" className={cn("mt-3 md:block", filtersOpen ? "block animate-fade-in" : "hidden")}>
              <FilterGroup title="Destination" options={destinationOptions} selected={destinations} label={(v) => v} count={(v) => visibleProducts({ dest: [v] }).length} onToggle={(v) => { void setFilters({ dest: list(toggle(destinations, v)) }); }} />
              <FilterGroup title="Format" options={formatFilterOptions} selected={formatSel} label={(v) => `${formats[v].filterLabel} cm`} count={(v) => visibleProducts({ format: [v] }).length} onToggle={(v) => { void setFilters({ format: list(toggle(formatSel, v)) }); }} />
              <FilterGroup title="Finition" options={finishOptions} selected={finishes} label={(v) => v} count={(v) => visibleProducts({ finition: [v] }).length} onToggle={(v) => { void setFilters({ finition: list(toggle(finishes, v)) }); }} />
            </div>
          </aside>

          <div key={`${destinations.join()}|${formatSel.join()}|${finishes.join()}`} className="animate-fade-in">
            {visible.length === 0 && (
              <div className="border border-border bg-muted p-10 text-center">
                <p className="font-display text-2xl">Aucun modèle ne correspond.</p>
                <p className="mt-2 text-sm text-muted-foreground">Modifiez votre recherche ou retirez un filtre.</p>
                <button type="button" onClick={reset} className="mt-5 h-10 rounded-sm bg-primary px-5 text-xs font-semibold uppercase tracking-wider text-primary-foreground transition-colors duration-150 hover:bg-primary/90">Réinitialiser</button>
              </div>
            )}
            <div aria-label="Catalogue des produits" className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
              {visible.map((item) => <ProductCard key={item.id} product={item} search={filters} />)}
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
