import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, MessageCircle, X } from "lucide-react";
import { availabilityLink, contact } from "../lib/business";
import { formatIds, formats } from "../lib/products";
import { AvailabilityButton } from "./availability-button";
import { Button } from "./ui/button";
import { BrandLogo } from "./brand-logo";
import { useQuote } from "./quote-dialog";

const navItems = [
  { label: "Accueil", to: "/" },
  { label: "Produits", to: "/produits" },
  { label: "Inspirations", to: "/inspirations" },
] as const;

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="on-dark absolute inset-x-0 top-0 z-30 border-b border-background/20 text-background">
      <div className="mx-auto grid h-20 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center" aria-label="ZET CERAM, accueil">
          <BrandLogo layout="horizontal" />
        </Link>
        <div className="hidden items-center gap-7 md:flex">
          <nav className="flex items-center gap-8 text-xs font-medium uppercase tracking-[0.18em]" aria-label="Navigation principale">
            {navItems.map((item) => (
              <Link key={item.label} to={item.to} className="transition-colors duration-150 hover:text-sun" activeOptions={{ exact: true }} activeProps={{ className: "text-sun" }}>{item.label}</Link>
            ))}
          </nav>
          <AvailabilityButton variant="outline" size="sm" className="border-background/70 px-4 hover:bg-background hover:text-foreground" />
        </div>
        <Button variant="ghost" className="h-10 w-10 px-0 md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</Button>
      </div>
      {menuOpen && (
        <nav className="border-t border-background/20 bg-ink/95 px-5 py-6 md:hidden" aria-label="Navigation principale">
          <div className="grid gap-5 text-sm uppercase tracking-widest">
            {navItems.map((item) => (
              <Link key={item.label} to={item.to} onClick={() => setMenuOpen(false)}>{item.label}</Link>
            ))}
            <AvailabilityButton variant="sun" className="mt-1 w-full" onActivate={() => setMenuOpen(false)} />
          </div>
        </nav>
      )}
    </header>
  );
}

const footerHeading = "eyebrow text-sun";
const footerLink = "underline-offset-4 transition-colors duration-150 hover:text-sun hover:underline";

export function SiteFooter() {
  const openQuote = useQuote();
  const whatsapp = availabilityLink();
  const details = [
    contact.address && { label: "Adresse", node: <span className="whitespace-pre-line">{contact.address}</span> },
    contact.phone && { label: "Téléphone", node: <a className={footerLink} href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a> },
    contact.email && { label: "E-mail", node: <a className={footerLink} href={`mailto:${contact.email}`}>{contact.email}</a> },
  ].filter((d): d is { label: string; node: React.JSX.Element } => Boolean(d));

  return (
    <>
      <section className="border-t border-border bg-ivory py-16 sm:py-20" aria-labelledby="footer-quote">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div>
            <p className="eyebrow text-terracotta-deep">Près de chez vous</p>
            <h2 id="footer-quote" className="mt-3 text-3xl sm:text-5xl">Un modèle vous plaît ?</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-foreground/75">Indiquez le modèle, la surface et votre wilaya : nous vérifions sa disponibilité auprès de notre réseau de grossistes et de détaillants.</p>
          </div>
          <div className="grid shrink-0 gap-3 sm:justify-items-end">
            <AvailabilityButton size="lg" />
            <Button variant="outline" size="lg" onClick={() => openQuote({ type: "echantillon" })}>Demander un échantillon</Button>
          </div>
        </div>
      </section>

      <footer className="on-dark border-t-2 border-sun bg-ink pb-8 pt-16 text-background">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
          <div>
            <BrandLogo layout="horizontal" />
            <p className="mt-6 font-display text-2xl italic leading-snug">L’âme des carreaux algériens.</p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-background/70">Faïences murales et carreaux en terre cuite émaillée, vendus en Algérie par un réseau de grossistes et de détaillants.</p>
          </div>
          <div>
            <h2 className={footerHeading}>Collections</h2>
            <ul className="mt-5 grid gap-3 text-sm">
              {formatIds.map((f) => <li key={f}><Link to="/produits" search={{ format: [f] }} className={footerLink}>{formats[f].family}</Link></li>)}
            </ul>
          </div>
          <div>
            <h2 className={footerHeading}>Service commercial</h2>
            {details.length > 0 ? (
              <dl className="mt-5 grid gap-3 text-sm">
                {details.map((d) => <div key={d.label}><dt className="text-xs text-background/60">{d.label}</dt><dd className="mt-0.5">{d.node}</dd></div>)}
              </dl>
            ) : (
              <p className="mt-5 text-sm leading-relaxed text-background/70">Écrivez-nous sur WhatsApp pour vérifier la disponibilité d’un modèle.</p>
            )}
            <h3 className="mt-6 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-background/60">Horaires</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-background/70">{contact.hours || "Les demandes envoyées par le formulaire sont enregistrées à toute heure."}</p>
          </div>
          <div>
            <h2 className={footerHeading}>Liens utiles</h2>
            <ul className="mt-5 grid gap-3 text-sm">
              {navItems.map((item) => <li key={item.label}><Link to={item.to} className={footerLink}>{item.label}</Link></li>)}
              {whatsapp && <li><a href={whatsapp} target="_blank" rel="noopener noreferrer" className={footerLink}>Vérifier la disponibilité sur WhatsApp</a></li>}
              <li><button type="button" onClick={() => openQuote({ type: "echantillon" })} className={footerLink}>Demander un échantillon</button></li>
            </ul>
          </div>
        </div>
        <p className="mx-auto mt-14 max-w-7xl border-t border-background/15 px-5 pt-6 text-xs uppercase tracking-widest text-background/60 lg:px-8">ZET CERAM · Faïences & terres cuites · Algérie</p>
      </footer>

      {whatsapp && (
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Demander la disponibilité sur WhatsApp" className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-cobalt text-background shadow-md ring-2 ring-background transition-transform duration-200 hover:scale-105">
          <MessageCircle size={22} />
        </a>
      )}
    </>
  );
}
