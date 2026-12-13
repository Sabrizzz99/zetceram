import { z } from "zod";

export const requestTypes = ["devis", "echantillon", "fiche-technique", "disponibilite"] as const;
export type RequestType = (typeof requestTypes)[number];

export const requestTitles: Record<RequestType, string> = {
  devis: "Demander un devis",
  echantillon: "Demander un échantillon",
  "fiche-technique": "Demander la fiche technique",
  disponibilite: "Vérifier la disponibilité",
};

export const projectTypes = ["Logement collectif / promotion immobilière", "Villa / résidence", "Hôtel / restaurant", "Commerce / bureaux", "Équipement public", "Revente / distribution", "Autre"] as const;
export const timelines = ["Dès que possible", "Sous 1 mois", "1 à 3 mois", "Plus de 3 mois", "À définir"] as const;

export const wilayas = [
  "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar", "Blida", "Bouira",
  "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Alger", "Djelfa", "Jijel", "Sétif", "Saïda",
  "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma", "Constantine", "Médéa", "Mostaganem", "M'Sila", "Mascara", "Ouargla",
  "Oran", "El Bayadh", "Illizi", "Bordj Bou Arréridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt", "El Oued", "Khenchela",
  "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", "Ghardaïa", "Relizane", "Timimoun", "Bordj Badji Mokhtar",
  "Ouled Djellal", "Béni Abbès", "In Salah", "In Guezzam", "Touggourt", "Djanet", "El M'Ghair", "El Meniaa",
] as const;

const text = (max: number) => z.string().trim().max(max, `${max} caractères maximum`);
const required = (max: number, message: string) => text(max).min(1, message);

/**
 * One request from the form, shared by the form and the server.
 * An availability request ("disponibilite") comes from any visitor: company, e-mail and project type are optional there.
 */
export const quoteSchema = z.object({
  requestType: z.enum(requestTypes),
  name: required(120, "Indiquez votre nom"),
  company: text(160),
  jobTitle: text(120),
  phone: text(30).regex(/^\+?[0-9 ().-]{6,}$/, "Numéro de téléphone invalide"),
  email: z.union([z.literal(""), text(255).email("Adresse e-mail invalide")]),
  wilaya: z.enum(wilayas, { message: "Choisissez une wilaya" }),
  commune: text(120),
  projectType: z.union([z.literal(""), z.enum(projectTypes)]),
  surfaceM2: z.union([z.literal(""), z.coerce.number().positive("Surface invalide").max(10_000_000, "Surface invalide")]).transform((v) => (v === "" ? null : v)),
  products: text(500),
  timeline: z.union([z.literal(""), z.enum(timelines)]),
  message: text(2000),
}).superRefine((v, ctx) => {
  if (v.requestType === "disponibilite") return;
  const need = (path: "company" | "email" | "projectType", message: string) => { if (!v[path]) ctx.addIssue({ code: "custom", path: [path], message }); };
  need("company", "Indiquez votre société");
  need("email", "Indiquez votre e-mail");
  need("projectType", "Choisissez un type de projet");
});

export type QuoteInput = z.input<typeof quoteSchema>;
export type QuoteRequest = z.output<typeof quoteSchema>;

const noticeSubjects: Partial<Record<RequestType, string>> = {
  echantillon: "Nouvelle demande d’échantillon — ZET CERAM",
  "fiche-technique": "Nouvelle demande de fiche technique — ZET CERAM",
};

/** The e-mail sent to the owner for a request: only sample and technical-sheet requests get one. */
export function ownerNotice(r: QuoteRequest): { subject: string; text: string } | null {
  const subject = noticeSubjects[r.requestType];
  if (!subject) return null;
  const lines: [string, string][] = [
    ["Nom", r.name], ["Société", r.company], ["Fonction", r.jobTitle], ["Téléphone", r.phone], ["E-mail", r.email],
    ["Wilaya", r.wilaya], ["Commune", r.commune], ["Type de projet", r.projectType], ["Surface estimée (m²)", r.surfaceM2 === null ? "" : String(r.surfaceM2)],
    ["Produits", r.products], ["Délai souhaité", r.timeline],
  ];
  const text = [requestTitles[r.requestType], "", ...lines.filter(([, v]) => v !== "").map(([k, v]) => `${k} : ${v}`), ...(r.message ? ["", "Message :", r.message] : [])].join("\n");
  return { subject, text };
}
