import communesByWilaya from "./communes.json";

/** Wilayas and communes: names from the geoalgeria package (MIT licence, © Yasser's studio). */
const communes: Record<string, string[]> = communesByWilaya;

/** The 69 wilayas of Algeria, in alphabetical order. */
export const wilayas: string[] = [
  "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar", "Blida", "Bouira", "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Alger", "Djelfa", "Jijel", "Sétif", "Saïda", "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma", "Constantine", "Médéa", "Mostaganem", "M’Sila", "Mascara", "Ouargla", "Oran", "El Bayadh", "Illizi", "Bordj Bou Arreridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt", "El Oued", "Khenchela", "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", "Ghardaïa", "Relizane", "Timimoun", "Bordj Badji Mokhtar", "Ouled Djellal", "Béni Abbès", "In Salah", "In Guezzam", "Touggourt", "Djanet", "El M’Ghair", "El Meniaa", "Aflou", "El Abiodh Sidi Cheikh", "El Aricha", "El Kantara", "Barika", "Bou Saâda", "Bir El Ater", "Ksar El Boukhari", "Ksar Chellala", "Aïn Oussera", "Messaad",
].sort((a, b) => a.localeCompare(b, "fr"));

const fold = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[’'-]/g, " ").toLowerCase().trim();

/** Wilayas whose name contains what was typed, ignoring accents and case. */
export function searchWilayas(query: string): string[] {
  const q = fold(query);
  return q === "" ? wilayas : wilayas.filter((w) => fold(w).includes(q));
}

export type Commune = { commune: string; wilaya: string };

export function communesOf(wilaya: string): string[] {
  return [...(communes[wilaya] ?? [])].sort((a, b) => a.localeCompare(b, "fr"));
}

const allCommunes: Commune[] = wilayas.flatMap((wilaya) => communesOf(wilaya).map((commune) => ({ commune, wilaya })));

/** Communes whose name contains what was typed, names starting with it first. Nothing under two letters. */
export function searchCommunes(query: string, limit = 24): Commune[] {
  const q = fold(query);
  if (q.length < 2) return [];
  const rank = (c: Commune) => (fold(c.commune).startsWith(q) ? 0 : 1);
  return allCommunes.filter((c) => fold(c.commune).includes(q)).sort((a, b) => rank(a) - rank(b) || a.commune.localeCompare(b.commune, "fr")).slice(0, limit);
}
