import { describe, expect, it } from "vitest";
import { quoteSchema, wilayas, type QuoteInput, ownerNotice } from "./quote";
import { availabilityLink, whatsappLink } from "./business";

const valid: QuoteInput = { requestType: "devis", name: "Amine B.", company: "Atelier Bâti", jobTitle: "", phone: "0550 12 34 56", email: "amine@example.com", wilaya: "Alger", commune: "", projectType: "Villa / résidence", surfaceM2: "", products: "", timeline: "", message: "" };

describe("demande de devis", () => {
  it("accepte une demande avec les seuls champs obligatoires", () => {
    const r = quoteSchema.parse(valid);
    expect(r.surfaceM2).toBeNull();
  });
  it("convertit la surface en nombre", () => {
    expect(quoteSchema.parse({ ...valid, surfaceM2: "250" }).surfaceM2).toBe(250);
  });
  it.each(["name", "company", "phone", "email", "wilaya", "projectType"] as const)("refuse une demande sans %s", (field) => {
    expect(quoteSchema.safeParse({ ...valid, [field]: "" }).success).toBe(false);
  });
  it("refuse une surface négative et une wilaya inconnue", () => {
    expect(quoteSchema.safeParse({ ...valid, surfaceM2: "-5" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, wilaya: "Paris" }).success).toBe(false);
  });
  it("accepte une demande de disponibilité d'un particulier, sans société ni e-mail ni type de projet", () => {
    const visitor = { ...valid, requestType: "disponibilite" as const, company: "", email: "", projectType: "" as const, commune: "Bab Ezzouar", products: "Casbah" };
    expect(quoteSchema.safeParse(visitor).success).toBe(true);
    expect(quoteSchema.safeParse({ ...visitor, wilaya: "" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...visitor, phone: "" }).success).toBe(false);
  });
  it("refuse les demandes d’échantillon", () => {
    expect(quoteSchema.safeParse({ ...valid, requestType: "echantillon" }).success).toBe(false);
  });
  it("propose les 58 wilayas", () => {
    expect(new Set(wilayas).size).toBe(58);
  });
});

describe("données commerciales", () => {
  it("n'affiche pas de bouton WhatsApp sans numéro", () => {
    expect(whatsappLink("")).toBeNull();
    expect(whatsappLink("+213 550 12 34 56")).toBe("https://wa.me/213550123456");
  });
  it("prépare la demande de disponibilité WhatsApp avec le modèle", () => {
    expect(availabilityLink("Casbah · 15 × 30 cm", "")).toBeNull();
    const link = availabilityLink("Casbah · 15 × 30 cm", "213555623987");
    expect(link).toContain("https://wa.me/213555623987?text=");
    expect(decodeURIComponent(link ?? "")).toContain("disponibilité du modèle Casbah · 15 × 30 cm");
  });
});

describe("e-mail au propriétaire", () => {
  const base = { name: "Amine", company: "Bâti Sud", jobTitle: "", phone: "0555 12 34 56", email: "amine@example.com", wilaya: "Alger", commune: "", projectType: "Villa / résidence", surfaceM2: "", products: "Akfadou · Hexagonal 29 × 33 cm", timeline: "", message: "" } as const;
  it("part pour une demande de fiche technique", () => {
    const sheet = ownerNotice(quoteSchema.parse({ ...base, requestType: "fiche-technique" }));
    expect(sheet?.subject).toContain("fiche technique");
    expect(sheet?.text).toContain("Produits : Akfadou · Hexagonal 29 × 33 cm");
    expect(sheet?.text).not.toContain("Commune");
  });
  it("ne part pas pour les autres demandes", () => {
    expect(ownerNotice(quoteSchema.parse({ ...base, requestType: "disponibilite" }))).toBeNull();
    expect(ownerNotice(quoteSchema.parse({ ...base, requestType: "devis" }))).toBeNull();
  });
});
