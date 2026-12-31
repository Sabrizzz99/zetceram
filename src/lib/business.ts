import { products, type FormatId } from "./products";

/**
 * Commercial details supplied by ZET CERAM. Everything here is meant to be edited.
 * An empty string means "not supplied yet": the site hides the matching element rather than show a made-up value.
 */
export const contact = {
  phone: "",
  email: "",
  address: "",
  /** International format, digits only, e.g. "213…". The floating WhatsApp button appears once this is set. */
  whatsapp: "213555623987",
  hours: "",
};

export function whatsappLink(number: string): string | null {
  const digits = number.replace(/\D/g, "");
  return digits.length >= 8 ? `https://wa.me/${digits}` : null;
}

/** WhatsApp link with a ready-made availability request, for one model or for the catalogue in general. */
export function availabilityLink(product?: string, number: string = contact.whatsapp): string | null {
  const base = whatsappLink(number);
  if (!base) return null;
  const text = product
    ? `Bonjour, je souhaite vérifier la disponibilité du modèle ${product} près de chez moi. Ma wilaya : `
    : "Bonjour, je souhaite vérifier la disponibilité d’un carreau ZET CERAM près de chez moi. Modèle : ";
  return `${base}?text=${encodeURIComponent(text)}`;
}

export type SalesPoint = { wilaya: string; commune: string; name: string; address: string; phone: string };

/** Resellers shown on the "Points de vente" page. Add them only from the owner's official list. */
export const salesPoints: SalesPoint[] = [];

/** Proof band under the home hero. `value` is the highlighted figure; leave it empty when there is none. */
export const proofs: { title: string; value: string; detail: string }[] = [
  { title: "Catalogue", value: `${products.length} modèles`, detail: "Quatre formats, pour le sol et pour le mur." },
  { title: "Réseau de distribution", value: "", detail: "Nos carreaux sont vendus par des grossistes et des détaillants." },
  { title: "Disponibilité", value: "", detail: "Vérifiée auprès du revendeur le plus proche de chez vous." },
  { title: "Échantillons", value: "", detail: "Pour valider teintes et motifs avant de choisir." },
];

export type TechnicalSheet = {
  finish: string;
  slipRating: string;
  resistance: string;
  care: string;
  m2PerBox: string;
  m2PerPallet: string;
  /** Link to the PDF technical sheet. Empty: the sheet is requested through the form instead. */
  datasheetUrl: string;
};

const emptySheet: TechnicalSheet = { finish: "Émaillée brillante", slipRating: "", resistance: "", care: "", m2PerBox: "", m2PerPallet: "", datasheetUrl: "" };

/** Technical values per format. Fill them in as the official figures arrive; never guess. */
export const technical: Record<FormatId, TechnicalSheet> = {
  "28x45": { ...emptySheet },
  "15x30": { ...emptySheet },
  "hex-29x33": { ...emptySheet, finish: "Mate" },
  "30x30": { ...emptySheet, finish: "Mate" },
};
