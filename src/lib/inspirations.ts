import { formats, products, type FormatId, type Photo } from "./products";

/** The kinds of place a photo can be filed under, in the order of the filters. */
export const placeTypes = ["Restaurant", "Parking", "Maison", "Commerce"] as const;
export type PlaceType = (typeof placeTypes)[number];
export const placeFilterLabels: Record<PlaceType, string> = { Restaurant: "Restaurants", Parking: "Parkings", Maison: "Maisons", Commerce: "Commerces" };

export type InspirationEntry = {
  /** File name of the photo; its pointer is src/assets/inspirations/<image>.asset.json. */
  image: string;
  place: PlaceType;
  /** Model name as written in the catalogue. */
  model: string;
  format: FormatId;
  /** Size of the photo in px, so the page reserves its place before it loads. */
  width: number;
  height: number;
};

/**
 * The Inspirations page: real photos of our tiles in place, nothing else.
 * To add a photo, upload it to src/assets/inspirations/ and add one line here.
 * Never add a place name or a town.
 */
export const inspirationEntries: InspirationEntry[] = [
  { image: "pompei-restaurant-mur.jpg", place: "Restaurant", model: "Pompei", format: "30x30", width: 1800, height: 829 },
  { image: "pompei-restaurant-sol.jpg", place: "Restaurant", model: "Pompei", format: "30x30", width: 1182, height: 1380 },
  { image: "elbey-restaurant-cuisine-1.jpg", place: "Restaurant", model: "El Bey", format: "hex-29x33", width: 1800, height: 832 },
  { image: "elbey-restaurant-cuisine-2.jpg", place: "Restaurant", model: "El Bey", format: "hex-29x33", width: 832, height: 1800 },
];

const files = import.meta.glob<string>("../assets/inspirations/*.asset.json", { eager: true, import: "url" });

export type Inspiration = {
  photo: Photo;
  place: PlaceType;
  /** "Restaurant · Pompei 30 × 30 cm" */
  label: string;
  /** Page of the model when the catalogue has it; otherwise the label stays plain text. */
  productSlug: string | null;
};

export function inspirationLabel(entry: Pick<InspirationEntry, "place" | "model" | "format">): string {
  return `${entry.place} · ${entry.model} ${formats[entry.format].filterLabel} cm`;
}

/** An entry whose photo is missing is left out rather than shown broken. */
export function buildInspirations(entries: InspirationEntry[], urls: Record<string, string>): Inspiration[] {
  return entries.flatMap((entry) => {
    const url = urls[`../assets/inspirations/${entry.image}.asset.json`];
    if (!url) return [];
    const label = inspirationLabel(entry);
    const product = products.find((p) => p.format === entry.format && p.name === entry.model);
    return [{ photo: { url, width: entry.width, height: entry.height, label }, place: entry.place, label, productSlug: product?.slug ?? null }];
  });
}

export const inspirations: Inspiration[] = buildInspirations(inspirationEntries, files);

/** Only the kinds of place that have at least one photo get a filter. */
export function placesWithPhotos(list: Pick<Inspiration, "place">[]): PlaceType[] {
  return placeTypes.filter((place) => list.some((item) => item.place === place));
}

export function filterInspirations<T extends Pick<Inspiration, "place">>(list: T[], place: PlaceType | null): T[] {
  return place ? list.filter((item) => item.place === place) : list;
}

/** The place asked for in the address, ignored when unknown or without photos. */
export function readPlace(value: string | undefined, available: PlaceType[]): PlaceType | null {
  return available.find((place) => place === value) ?? null;
}
