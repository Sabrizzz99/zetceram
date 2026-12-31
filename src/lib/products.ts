import dimensions from "../assets/catalogue/dimensions.json";
import hexaDimensions from "../assets/hexa/dimensions.json";

export type Destination = "Mur" | "Sol";
export type Shape = "Rectangulaire" | "Carré" | "Hexagonal";
export type FormatId = "28x45" | "15x30" | "hex-29x33" | "30x30";

type FormatSpec = {
  label: string;
  /** Short label used in the Format filter. */
  filterLabel: string;
  /** Family heading used on the Produits page. */
  family: string;
  destinations: Destination[];
  setting?: "Intérieur" | "Extérieur";
  shape: Shape;
  /** Real tile size in cm (portrait orientation). */
  widthCm: number;
  heightCm: number;
  /** Only set where an official thickness may be shown. */
  thicknessMm?: number;
};

/** The only official formats, in catalogue order. */
export const formats: Record<FormatId, FormatSpec> = {
  "28x45": { label: "28 × 45 cm", filterLabel: "28 × 45", family: "Murs 28 × 45 cm", destinations: ["Mur"], setting: "Intérieur", shape: "Rectangulaire", widthCm: 28, heightCm: 45 },
  "15x30": { label: "15 × 30 cm", filterLabel: "15 × 30", family: "Murs 15 × 30 cm", destinations: ["Mur"], setting: "Intérieur", shape: "Rectangulaire", widthCm: 15, heightCm: 30 },
  "hex-29x33": { label: "Hexagonal 29 × 33 cm", filterLabel: "29 × 33", family: "Hexagonal 29 × 33 cm", destinations: ["Sol", "Mur"], shape: "Hexagonal", widthCm: 29, heightCm: 33, thicknessMm: 13 },
  "30x30": { label: "30 × 30 cm", filterLabel: "30 × 30", family: "Sol 30 × 30 cm", destinations: ["Sol"], setting: "Extérieur", shape: "Carré", widthCm: 30, heightCm: 30, thicknessMm: 13 },
};

/** Catalogue (display) order of the families. */
export const formatIds = Object.keys(formats) as FormatId[];
/** Filter options, in the order shown in the filter panel. */
export const destinationOptions: Destination[] = ["Sol", "Mur"];
export const formatFilterOptions: FormatId[] = ["15x30", "28x45", "hex-29x33", "30x30"];
export type Finish = "Mate" | "Brillante";
export const finishOptions: Finish[] = ["Mate", "Brillante"];

/** The 30 × 30 and hexagonal tiles are matte, the rectangular wall tiles are glazed glossy. */
export function finishOf(format: FormatId): Finish {
  return format === "30x30" || format === "hex-29x33" ? "Mate" : "Brillante";
}

/** Thickness label to display, or null when none must be shown. */
export function thicknessLabel(format: FormatId): string | null {
  const mm = formats[format].thicknessMm;
  return mm === undefined ? null : `${mm} mm`;
}

/** "Sol", "Mur" or "Sol et mur". */
export function destinationLabel(format: FormatId): string {
  const d = formats[format].destinations;
  return d.length > 1 ? "Sol et mur" : (d[0] ?? "");
}

/** Side of the square thumbnail frame, in cm: every tile is drawn at this one scale. */
export const FRAME_CM = 50;

/** Size of a tile inside the square frame, in % of the frame side, at the common scale. */
export function tileBox(format: FormatId, landscape = false): { widthPct: number; heightPct: number } {
  const { widthCm, heightCm } = formats[format];
  const [w, h] = landscape ? [heightCm, widthCm] : [widthCm, heightCm];
  return { widthPct: (w / FRAME_CM) * 100, heightPct: (h / FRAME_CM) * 100 };
}

/** Size of a tile inside a card, in % of the square photo area: its longest side fills the area, in its real proportions. */
export function cardBox(format: FormatId, landscape = false): { widthPct: number; heightPct: number } {
  const { widthPct, heightPct } = tileBox(format, landscape);
  const longest = Math.max(widthPct, heightPct);
  return { widthPct: (widthPct / longest) * 100, heightPct: (heightPct / longest) * 100 };
}

/** Official catalogue: model names per format. */
export const catalogue: Record<FormatId, string[]> = {
  "28x45": ["Ankara", "Britania", "Dorga", "Etoile", "Gazelle", "Maria", "Mezghena", "Nedjma", "Ramos"],
  "15x30": ["Andalous", "Antalia", "Babel", "Bizerte", "Carthage", "Casbah", "Chardon", "Chems", "Hammamet", "Kamar", "Plaza", "Senia", "Sfax", "Siirt", "Tavira", "Tlemcene", "Wejda", "Zellige"],
  "hex-29x33": ["Akfadou", "Alta", "Colorful", "El Bey", "Florenca", "Granada", "Hawai", "Heritage", "Hilms", "Indonessia", "Jasmin", "Loire", "Louvre", "Oslo", "Oxyde", "Panama", "Relax", "Tahiti"],
  "30x30": ["Alice", "Arabesque", "Augusta", "Berlin", "Cortoba", "Florenca", "Froisse", "Hydraulico", "Mosaïque", "Moza", "Naples", "Pompei", "Sable", "Tatami", "Timgad", "Timimoune"],
};

export type Photo = {
  url: string;
  /** Intrinsic size in px, used to reserve space before the image loads. */
  width: number;
  height: number;
  /** Variant name read from the file name, e.g. "Bleu Bande" or "Réf. 01". */
  label: string;
  /** The photo already shows the cut-out tile on white: show it whole, never cropped. */
  contain?: true;
  /** AI-generated room illustration, not a photo of a real installation. */
  generated?: true;
};

/**
 * Catalogue photos live as asset pointers under
 * src/assets/catalogue/<format>/<model-slug>/<tiles|ambiances>/<file>.asset.json.
 * Tile shots go in tiles/, room shots in ambiances/; files are ordered by name.
 * Their pixel sizes are listed in src/assets/catalogue/dimensions.json.
 */
// A photo added straight to the repository is a plain .jpg beside the pointers; it is listed under the same kind of key.
const rawPhotoFiles = import.meta.glob<string>("../assets/catalogue/*/*/*/*.jpg", { eager: true, import: "default" });
const photoFiles: Record<string, string> = {
  ...import.meta.glob<string>("../assets/catalogue/*/*/*/*.asset.json", { eager: true, import: "url" }),
  ...Object.fromEntries(Object.entries(rawPhotoFiles).map(([path, url]) => [`${path}.asset.json`, url])),
};
const photoSizes: Record<string, number[]> = dimensions;
const CATALOGUE_DIR = "../assets/catalogue/";

export function modelSlug(name: string): string {
  return name.normalize("NFKD").replace(/\p{M}+/gu, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
}

/** "etoile-bleu-bande.jpg" for model "etoile" gives "Bleu Bande"; "britania-01.jpg" gives "Réf. 01". */
export function variantLabel(fileName: string, slug: string): string {
  const stem = fileName.replace(/\.[a-z]+$/i, "").replace(/^(amb|prerview)-/, "");
  const rest = (stem.startsWith(slug) ? stem.slice(slug.length) : stem).replace(/^-+|-+$/g, "");
  if (rest === "") return "Réf. 01";
  if (/^\d+$/.test(rest)) return `Réf. ${rest}`;
  return rest.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

/** Tile the owner wants shown first for a model: Moza's blue pattern. */
function isFeatured(photo: Photo): boolean {
  return /\/moza-11\.jpg$/.test(photo.url);
}

function photosOf(format: FormatId, name: string, kind: "tiles" | "ambiances"): Photo[] {
  const slug = modelSlug(name);
  const prefix = `${CATALOGUE_DIR}${format}/${slug}/${kind}/`;
  return Object.keys(photoFiles)
    .filter((path) => path.startsWith(prefix))
    .sort((x, y) => x.localeCompare(y, "en", { numeric: true }))
    .flatMap((path) => {
      const url = photoFiles[path];
      if (!url) return [];
      const key = path.slice(CATALOGUE_DIR.length).replace(/\.asset\.json$/, "");
      const size = photoSizes[key];
      return [{ url, width: size?.[0] ?? 1600, height: size?.[1] ?? 1200, label: variantLabel(path.slice(prefix.length).replace(/\.asset\.json$/, ""), slug) }];
    });
}

/**
 * Hexagonal 29 × 33 photos live flat in src/assets/hexa/, under their original names:
 * <model>-uni[-N], <model>-deco[-N] (tile shots) and <model>-amb-N (room shots),
 * with an optional colour before the kind, e.g. "tahiti-gris-clair-deco-1".
 * A model of another format delivered the same way lives here too: <model>-<colour>-uni,
 * <model>-<colour>-bande (border tile) and <model>-amb-<colour>, e.g. "casbah-marron-bande".
 */
const hexaFiles = import.meta.glob<string>("../assets/hexa/*.asset.json", { eager: true, import: "url" });
const hexaSizes: Record<string, number[]> = hexaDimensions;
const HEXA_DIR = "../assets/hexa/";
const HEXA_KINDS = { uni: "Uni", deco: "Décor", bande: "Frise", amb: "Ambiance" } as const;
/** Models whose tiles are grouped by colour, in the owner's colour order, instead of plain tiles first. */
const COLOUR_GROUPS: Record<string, string[]> = { casbah: ["Marron", "Cotto", "Gold", "Vert"], tlemcene: ["Multicolore", "Bleu"] };
const colourName = (words: string) => words.split("-").filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ").replace("Fonce", "Foncé");

export type HexaVisual = { kind: "tiles" | "ambiances"; label: string; /** Sort key: plain tiles first, then decors. */ order: string };

/** Reads "louvre-clair-uni-1.jpg" for model "louvre"; null when the file belongs to another model. */
export function hexaVisual(fileName: string, slug: string): HexaVisual | null {
  const stem = fileName.replace(/\.[a-z]+$/i, "");
  if (!stem.startsWith(`${slug}-`)) return null;
  const m = /^(?:(.+)-)?(uni|deco|bande|amb)(?:-(\d+|[a-z-]+))?$/.exec(stem.slice(slug.length + 1));
  if (!m) return null;
  const type = m[2] as keyof typeof HEXA_KINDS;
  const tail = m[3] ?? "";
  const number = /^\d+$/.test(tail) ? tail : "";
  if (tail && !number && type !== "amb") return null;
  const colour = colourName(m[1] ?? (number ? "" : tail));
  const label = [HEXA_KINDS[type], number, colour && `· ${colour}`].filter(Boolean).join(" ");
  const groups = COLOUR_GROUPS[slug];
  const rank = type === "uni" ? 0 : 1;
  const group = groups ? `${Math.max(groups.indexOf(colour), 0) + (groups.includes(colour) ? 0 : groups.length)}-${rank}` : `${rank}-${colour}`;
  return { kind: type === "amb" ? "ambiances" : "tiles", label, order: `${group}-${(number || "0").padStart(3, "0")}` };
}

function hexaPhotosOf(name: string, kind: "tiles" | "ambiances"): Photo[] {
  const slug = modelSlug(name);
  return Object.keys(hexaFiles)
    .flatMap((path) => {
      const file = path.slice(HEXA_DIR.length).replace(/\.asset\.json$/, "");
      const visual = hexaVisual(file, slug);
      const url = hexaFiles[path];
      if (!visual || visual.kind !== kind || !url) return [];
      const size = hexaSizes[file];
      const photo: Photo = { url, width: size?.[0] ?? 700, height: size?.[1] ?? 603, label: visual.label };
      return [{ order: visual.order, photo: kind === "tiles" ? { ...photo, contain: true as const } : photo }];
    })
    .sort((x, y) => x.order.localeCompare(y.order, "en"))
    .map((x) => x.photo);
}

/**
 * AI-generated room illustrations: src/assets/ambiances/<format>/<model-slug>[-colour].jpg
 * (1152 x 864). They lead the model's room shots; the home page keeps to the delivered photos.
 */
const generatedFiles = import.meta.glob<string>("../assets/ambiances/*/*.jpg", { eager: true, import: "default" });

function generatedOrder(path: string, slug: string): string {
  const stem = path.slice(path.lastIndexOf("/") + 1, -".jpg".length);
  const number = /-(\d+)$/.exec(stem)?.[1] ?? "1";
  const base = stem.replace(/-\d+$/, "");
  const rank = (COLOUR_GROUPS[slug] ?? []).indexOf(colourName(base.slice(slug.length)));
  return `${rank < 0 ? 9 : rank}-${base}-${number.padStart(3, "0")}`;
}

function generatedOf(format: FormatId, name: string): Photo[] {
  const slug = modelSlug(name);
  const prefix = `../assets/ambiances/${format}/`;
  return Object.keys(generatedFiles)
    .filter((path) => path.startsWith(prefix))
    // Owner's colour order first; "<name>-2.jpg" is an earlier room shot, kept after the current one.
    .sort((x, y) => generatedOrder(x, slug).localeCompare(generatedOrder(y, slug), "en"))
    .flatMap((path) => {
      const stem = path.slice(prefix.length, -".jpg".length).replace(/-\d+$/, "");
      const url = generatedFiles[path];
      if (!url || (stem !== slug && !stem.startsWith(`${slug}-`))) return [];
      const colour = colourName(stem.slice(slug.length));
      return [{ url, width: 1152, height: 864, label: colour ? `Ambiance · ${colour}` : "Ambiance", generated: true as const }];
    });
}

/** Room shots that are not part of the catalogue folders. */
const extraAmbiances: Record<string, Photo[]> = {
};

export type Product = {
  id: string;
  /** Address of the model's page: /produits/<slug>. */
  slug: string;
  name: string;
  format: FormatId;
  /** Tile photos; the first one is the thumbnail. */
  tiles: Photo[];
  /** Room photos. */
  ambiances: Photo[];
  /** Room photo used as main image, only for a hexagonal model delivered without any tile photo. */
  cover?: Photo;
};

/** "akfadou"; a name used by two formats also carries its format, e.g. "florenca-30-30". */
export function productSlug(format: FormatId, name: string): string {
  const shared = formatIds.filter((f) => catalogue[f].includes(name)).length > 1;
  return modelSlug(shared ? `${name} ${formats[format].filterLabel}` : name);
}

export const products: Product[] = formatIds.flatMap((format) =>
  catalogue[format].map((name) => {
    const id = `${format}/${name}`;
    // A name shared by two formats keeps its flat photos for the hexagonal model.
    const flat = format === "hex-29x33" || (format === "15x30" && name === "Casbah");
    const hexa = (kind: "tiles" | "ambiances") => (flat ? hexaPhotosOf(name, kind) : []);
    // Decorated tiles come first, so they are the model's main image; the rest keeps its order.
    const isDecor = (p: Photo) => /d[ée]co/i.test(p.label);
    const tiles = [...photosOf(format, name, "tiles"), ...hexa("tiles")].sort((a, b) => Number(isFeatured(b)) - Number(isFeatured(a)) || Number(isDecor(b)) - Number(isDecor(a)));
    const cover = tiles.length === 0 ? hexa("ambiances")[0] : undefined;
    return { id, slug: productSlug(format, name), name, format, tiles, ambiances: [...generatedOf(format, name), ...photosOf(format, name, "ambiances"), ...hexa("ambiances"), ...(extraAmbiances[id] ?? [])], ...(cover ? { cover } : {}) };
  }),
);

export function productBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

/** Colours named in the owner's hexagon file names ("Décor 1 · Gris Clair"); empty when none is named. */
export function coloursOf(p: Pick<Product, "tiles">): string[] {
  return [...new Set(p.tiles.flatMap((t) => (t.contain ? t.label.split(" · ").slice(1) : [])))];
}

/** A model's room shot by position, if it exists. */
export function ambianceOf(id: string, index = 0): Photo | undefined {
  const all = products.find((p) => p.id === id)?.ambiances ?? [];
  const delivered = all.filter((a) => !a.generated);
  return (delivered.length > 0 ? delivered : all)[index];
}

/** A model's tile shot by position, if it exists. */
export function tileOf(id: string, index = 0): Photo | undefined {
  return products.find((p) => p.id === id)?.tiles[index];
}

/** Models whose second photo is the central decorative tile, the first one being the frieze. */
const CENTRAL_SECOND = /\/(andalous|antalia|babel|bizerte|carthage|chardon|gazelle|hammamet|kamar|ramos|senia|sfax|siirt|tlemcene|wejda|zellige)-02\.jpg$/;

/** The picture of a model in the lists: the central decorative tile rather than the frieze. */
export function thumbnail(p: Pick<Product, "tiles">): Photo | undefined {
  return p.tiles.find(isFeatured) ?? p.tiles.find((t) => /d[ée]co/i.test(t.label)) ?? p.tiles.find((t) => /-unie?\.jpg$/.test(t.url)) ?? p.tiles.find((t) => CENTRAL_SECOND.test(t.url)) ?? p.tiles[0];
}

/** One reference per tile visual; a model without tile visual counts as one reference. */
export function countReferences(list: Pick<Product, "tiles">[]): number {
  return list.reduce((sum, p) => sum + Math.max(1, p.tiles.length), 0);
}

/** Up to `count` other models of the same format, starting after the given one. */
export function relatedProducts(product: Product, count = 4): Product[] {
  const same = products.filter((p) => p.format === product.format);
  const at = same.findIndex((p) => p.id === product.id);
  return [...same.slice(at + 1), ...same.slice(0, Math.max(at, 0))].slice(0, count);
}

export type ProductFilters = {
  destinations: Destination[];
  formats: FormatId[];
  finishes: Finish[];
  /** Free-text search on the model name and its family. */
  query?: string;
};

const fold = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** One mixed catalogue in French alphabetical order, without altering the official families. */
export function sortProductsAlphabetically(list: Product[]): Product[] {
  return [...list].sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" }) || a.id.localeCompare(b.id, "fr"));
}

/** A product matches when, for each filter group, nothing is selected or one selected value applies. */
export function filterProducts(list: Product[], filters: ProductFilters): Product[] {
  const q = fold(filters.query ?? "");
  return list.filter((p) => {
    const spec = formats[p.format];
    return (
      (filters.destinations.length === 0 || filters.destinations.some((d) => spec.destinations.includes(d))) &&
      (filters.formats.length === 0 || filters.formats.includes(p.format)) &&
      (filters.finishes.length === 0 || filters.finishes.includes(finishOf(p.format))) &&
      (q === "" || fold(p.name).includes(q) || fold(spec.family).includes(q))
    );
  });
}

/**
 * The model's description in two short paragraphs, built only from what is known about it: shape, format, finish, named colours,
 * official thickness and destination. A missing piece is left out; nothing is guessed.
 */
export function describe(p: Product, finish = ""): [string, string] {
  const spec = formats[p.format];
  const kind = { Hexagonal: "un carreau hexagonal", Carré: "un carreau carré", Rectangulaire: "une faïence rectangulaire" }[spec.shape];
  const colours = coloursOf(p).map((c) => c.toLowerCase());
  // Named colourways (Casbah) are "coloris"; light/dark variants stay "teintes".
  const word = COLOUR_GROUPS[modelSlug(p.name)] ? ["un coloris", "les coloris"] : ["une teinte", "les teintes"];
  const tint = colours.length === 0 ? "" : colours.length === 1 ? `, dans ${word[0]} ${colours[0]}` : `, dans ${word[1]} ${colours.slice(0, -1).join(", ")} et ${colours[colours.length - 1]}`;
  const thickness = thicknessLabel(p.format);
  const where = spec.destinations.length > 1 ? "de sol et de mur" : spec.destinations[0] === "Sol" ? "de sol" : "de mur";
  const setting = spec.setting ? `, en ${spec.setting.toLowerCase()}` : "";
  return [
    `${p.name} est ${kind} au format ${spec.filterLabel} cm${finish ? `, en finition ${finish.toLowerCase()}` : ""}${tint}.`,
    `${thickness ? `Épaisseur : ${thickness}. ` : ""}Convient aux revêtements ${where}${setting}.`,
  ];
}
