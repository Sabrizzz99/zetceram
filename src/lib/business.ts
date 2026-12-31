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

export type SalesPoint = { wilaya: string; commune: string; name: string; address: string; phone: string; map: string };

/** Resellers shown on the "Points de vente" page, the same as on faienceries-dz.com/points-de-vente (31/12/2026). */
export const salesPoints: SalesPoint[] = [
  {"wilaya": "Alger", "commune": "", "name": "Khoudja Céramique", "address": "Sefsafa", "phone": "05 59 68 16 65", "map": "https://www.google.com/maps?q=36.703,3.068"},
  {"wilaya": "Alger", "commune": "Reghaia", "name": "Ghali Ceram", "address": "Reghaïa", "phone": "0558843320", "map": ""},
  {"wilaya": "Alger", "commune": "", "name": "King Ceram", "address": "Alger", "phone": "0550996264", "map": ""},
  {"wilaya": "Alger", "commune": "Les Eucalyptus", "name": "Boukabes Ceram", "address": "Les Eucalyptus", "phone": "06 75 63 93 15", "map": "https://www.google.com/maps?q=36.678,3.144"},
  {"wilaya": "Alger", "commune": "Dely Ibrahim", "name": "Kabla Céramique", "address": "Dely Ibrahim", "phone": "05 52 56 48 76", "map": "https://www.google.com/maps?q=36.752,2.982"},
  {"wilaya": "Alger", "commune": "Cheraga", "name": "Redjem Ceram", "address": "Chéraga", "phone": "05 50 54 28 62", "map": "https://www.google.com/maps?q=36.754,2.947"},
  {"wilaya": "Alger", "commune": "", "name": "Afak 2020", "address": "El Hamiz", "phone": "0550999119", "map": "https://www.google.com/maps?q=36.730,3.244"},
  {"wilaya": "Blida", "commune": "Ouled Slama", "name": "Point de vente Ouled Slama", "address": "Ouled Slama", "phone": "0550-60-24-93", "map": "https://www.google.com/maps?q=36.553,3.109"},
  {"wilaya": "Blida", "commune": "Soumaa", "name": "Point de vente Soumaa", "address": "Soumaa", "phone": "0551-57-02-16", "map": "https://www.google.com/maps?q=36.519,2.908"},
  {"wilaya": "Blida", "commune": "Beni-Tamou", "name": "Milla Ceramics", "address": "Beni Tamou", "phone": "05 42 69 03 13", "map": "https://www.google.com/maps?q=36.523,2.822"},
  {"wilaya": "Blida", "commune": "", "name": "Point de vente Khazrouna", "address": "Khazrouna", "phone": "0541-91-14-96", "map": "https://www.google.com/maps?q=36.504,2.846"},
  {"wilaya": "Boumerdès", "commune": "Boumerdes", "name": "Touileb", "address": "Boumerdès", "phone": "0551325603", "map": "https://www.google.com/maps?q=36.804,3.712"},
  {"wilaya": "Médéa", "commune": "Médéa", "name": "Point de vente Médéa", "address": "Médéa", "phone": "0550-03-86-18", "map": "https://www.google.com/maps?q=36.264,2.759"},
  {"wilaya": "Bouira", "commune": "Bouira", "name": "Macomans", "address": "Bouira", "phone": "05 50 82 59 33", "map": "https://www.google.com/maps?q=36.405,3.904"},
  {"wilaya": "Bouira", "commune": "Bouira", "name": "Point de vente Bouira", "address": "Bouira", "phone": "0560-06-67-17", "map": "https://www.google.com/maps?q=36.375,3.899"},
  {"wilaya": "Bordj Bou Arreridj", "commune": "Bordj Bou Arreridj", "name": "MatMalek Ceram", "address": "Bordj Bou Arreridj", "phone": "0550384342", "map": "https://www.google.com/maps?q=36.055,4.746"},
  {"wilaya": "Tissemsilt", "commune": "Tissemsilt", "name": "Point de vente Tissemsilt", "address": "Tissemsilt", "phone": "0554-37-71-00", "map": "https://www.google.com/maps?q=35.606,1.813"},
  {"wilaya": "Chlef", "commune": "Chlef", "name": "Dimatco", "address": "Chlef", "phone": "0770591374", "map": "https://www.google.com/maps?q=36.175,1.284"},
  {"wilaya": "M’Sila", "commune": "M’Sila", "name": "Telli Ceramic", "address": "ZI M’Sila", "phone": "06 61 65 16 67", "map": "https://www.google.com/maps?q=35.691,4.529"},
  {"wilaya": "Béjaïa", "commune": "Bejaia", "name": "Gousmi Béjaïa", "address": "Béjaïa", "phone": "0559402489", "map": "https://www.google.com/maps?q=36.710,5.048"},
  {"wilaya": "Bou Saâda", "commune": "Bou Saada", "name": "Point de vente Bou Saâda", "address": "Bou Saâda", "phone": "", "map": "https://www.google.com/maps?q=35.223,4.183"},
  {"wilaya": "Djelfa", "commune": "Djelfa", "name": "Faïenceries Djelfa", "address": "Djelfa", "phone": "07 75 16 83 75", "map": "https://www.google.com/maps?q=34.635,3.249"},
  {"wilaya": "Jijel", "commune": "Taher", "name": "Bouziane", "address": "Taher", "phone": "0550554375", "map": "https://www.google.com/maps?q=36.822,5.753"},
  {"wilaya": "Sétif", "commune": "El Eulma", "name": "Boumissa", "address": "El Eulma", "phone": "05 51 92 88 60", "map": "https://www.google.com/maps?q=36.149,5.676"},
  {"wilaya": "Sétif", "commune": "El Eulma", "name": "Boukbes Sétif", "address": "El Eulma", "phone": "0550-57-80-56", "map": "https://www.google.com/maps?q=36.152,5.686"},
  {"wilaya": "Mila", "commune": "Ferdjioua", "name": "Point de vente Ferdjioua", "address": "Ferdjioua", "phone": "0561-75-69-40 / 0553-67-25-89", "map": "https://www.google.com/maps?q=36.408,5.944"},
  {"wilaya": "Mostaganem", "commune": "Mostaganem", "name": "Point de vente Mostaganem", "address": "Mostaganem", "phone": "0550-99-91-18", "map": "https://www.google.com/maps?q=35.931,0.091"},
  {"wilaya": "Constantine", "commune": "El Khroub", "name": "Mouaad Ceramique", "address": "El Khroub", "phone": "05 50 37 32 11", "map": "https://www.google.com/maps?q=36.261,6.751"},
  {"wilaya": "Saïda", "commune": "Saida", "name": "Point de vente Saïda", "address": "Saïda", "phone": "0774-86-85-25", "map": "https://www.google.com/maps?q=34.839,0.148"},
  {"wilaya": "Oran", "commune": "El Kerma", "name": "Point de vente El Kerma", "address": "El Kerma", "phone": "0550-48-43-46", "map": "https://www.google.com/maps?q=35.619,-0.588"},
  {"wilaya": "Oran", "commune": "Oran", "name": "Ceramic El Bey", "address": "Oran", "phone": "05 60 00 16 74", "map": "https://www.google.com/maps?q=35.687,-0.642"},
  {"wilaya": "Oran", "commune": "Oran", "name": "Faïenceries Oran", "address": "Oran", "phone": "", "map": "https://www.google.com/maps?q=35.650,-0.704"},
  {"wilaya": "Sidi Bel Abbès", "commune": "Sidi Bel-Abbes", "name": "Faïenceries SBA", "address": "Sidi Bel Abbès", "phone": "05 55 62 39 42", "map": "https://www.google.com/maps?q=35.211,-0.630"},
  {"wilaya": "Tlemcen", "commune": "Maghnia", "name": "Point de vente Maghnia", "address": "Maghnia", "phone": "0557-05-93-11", "map": "https://www.google.com/maps?q=34.844,-1.760"},
  {"wilaya": "Béchar", "commune": "Bechar", "name": "Abdelali Ceram", "address": "Béchar", "phone": "0671202609", "map": "https://www.google.com/maps?q=31.603,-2.221"},
  {"wilaya": "Tamanrasset", "commune": "Tamanrasset", "name": "Erryad Ceramique", "address": "Tamanrasset", "phone": "06 62 52 35 55", "map": "https://www.google.com/maps?q=22.801,5.517"},
];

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
