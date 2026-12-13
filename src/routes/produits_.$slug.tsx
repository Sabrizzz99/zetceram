import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { ProductDetail } from "../components/product-detail";
import { SiteFooter, SiteHeader } from "../components/site-chrome";
import { filterSearchSchema, filtersOnly, visibleProducts } from "../lib/catalogue-search";
import { formats, productBySlug, products, sortProductsAlphabetically } from "../lib/products";

export const Route = createFileRoute("/produits_/$slug")({
  validateSearch: zodValidator(filterSearchSchema),
  loader: ({ params }) => {
    if (!productBySlug(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const product = productBySlug(params.slug);
    if (!product) return { meta: [{ title: "Modèle introuvable — ZET CERAM" }, { name: "robots", content: "noindex" }] };
    const label = formats[product.format].label;
    const title = `${product.name} · ${label} — ZET CERAM`;
    const description = `${product.name}, carreau ZET CERAM en terre cuite émaillée au format ${label} : mises en situation, visuels du carreau et caractéristiques techniques.`;
    const image = product.ambiances[0] ?? product.tiles[0];
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image?.url.startsWith("https://") ? [{ property: "og:image", content: image.url }, { name: "twitter:image", content: image.url }] : []),
      ],
      links: [{ rel: "canonical", href: `/produits/${product.slug}` }],
    };
  },
  component: ProductPage,
  notFoundComponent: ProductNotFound,
  errorComponent: ProductError,
});

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main>
      <SiteHeader />
      {/* Dark band behind the header, which is drawn in light colours. */}
      <div className="h-20 bg-ink" />
      {children}
      <SiteFooter />
    </main>
  );
}

function ProductPage() {
  const { slug } = Route.useParams();
  const search = filtersOnly(Route.useSearch());
  const product = productBySlug(slug);
  if (!product) return <ProductNotFound />;

  // Previous and next follow the filtered grid the visitor came from, or the whole catalogue.
  const filtered = visibleProducts(search);
  const pool = filtered.some((p) => p.id === product.id) ? filtered : sortProductsAlphabetically(products);
  const at = pool.findIndex((p) => p.id === product.id);
  const previous = pool.length > 1 ? pool[(at + pool.length - 1) % pool.length] : undefined;
  const next = pool.length > 1 ? pool[(at + 1) % pool.length] : undefined;

  return (
    <Shell>
      <ProductDetail product={product} search={search} previous={previous} next={next} />
    </Shell>
  );
}

function Message({ title, text }: { title: string; text: string }) {
  return (
    <Shell>
      <section className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="text-4xl">{title}</h1>
        <p className="mt-4 text-muted-foreground">{text}</p>
        <Link to="/produits" className="mt-8 inline-flex h-11 items-center rounded-sm bg-primary px-6 text-xs font-semibold uppercase tracking-wider text-primary-foreground transition-colors duration-150 hover:bg-primary/90">Voir tous les produits</Link>
      </section>
    </Shell>
  );
}

function ProductNotFound() {
  return <Message title="Modèle introuvable" text="Ce modèle ne figure pas dans notre catalogue." />;
}

function ProductError({ error }: ErrorComponentProps) {
  console.error(error);
  return <Message title="Cette page n’a pas pu s’afficher" text="Revenez au catalogue pour choisir un modèle." />;
}
