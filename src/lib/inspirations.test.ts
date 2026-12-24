import { describe, expect, it } from "vitest";
import { buildInspirations, filterInspirations, inspirationEntries, inspirationLabel, placesWithPhotos, readPlace, type InspirationEntry } from "./inspirations";

const url = (image: string) => ({ [`../assets/inspirations/${image}.asset.json`]: `/cdn/${image}` });
const entry = (over: Partial<InspirationEntry>): InspirationEntry => ({ image: "a.jpg", place: "Restaurant", model: "Pompei", format: "30x30", width: 10, height: 10, ...over });

describe("inspirations", () => {
  it("labels a photo with the place type, the model and the format, without a place name", () => {
    expect(inspirationLabel({ place: "Restaurant", model: "Pompei", format: "30x30" })).toBe("Restaurant · Pompei 30 × 30 cm");
  });

  it("the page keeps Pompei and adds the two El Bey restaurant photos", () => {
    expect(inspirationEntries.map((e) => [e.image, e.place, e.model, e.format])).toEqual([
      ["pompei-restaurant-mur.jpg", "Restaurant", "Pompei", "30x30"],
      ["pompei-restaurant-sol.jpg", "Restaurant", "Pompei", "30x30"],
      ["elbey-restaurant-cuisine-1.jpg", "Restaurant", "El Bey", "hex-29x33"],
      ["elbey-restaurant-cuisine-2.jpg", "Restaurant", "El Bey", "hex-29x33"],
    ]);
  });

  it("only place types that have photos get a filter", () => {
    expect(placesWithPhotos([{ place: "Restaurant" }])).toEqual(["Restaurant"]);
    expect(placesWithPhotos([{ place: "Commerce" }, { place: "Restaurant" }])).toEqual(["Restaurant", "Commerce"]);
  });

  it("a place filter keeps only its photos, and Tout keeps them all", () => {
    const list = [{ place: "Restaurant" as const }, { place: "Maison" as const }];
    expect(filterInspirations(list, "Maison")).toEqual([{ place: "Maison" }]);
    expect(filterInspirations(list, null)).toHaveLength(2);
    expect(readPlace("Parking", ["Restaurant"])).toBeNull();
    expect(readPlace("Restaurant", ["Restaurant"])).toBe("Restaurant");
  });

  it("the label links to the model page only when the catalogue has that model in that format", () => {
    const [known] = buildInspirations([entry({ model: "El Bey", format: "hex-29x33" })], url("a.jpg"));
    expect(known?.productSlug).toBe("el-bey");
    const [unknown] = buildInspirations([entry({ model: "Inconnu" })], url("a.jpg"));
    expect(unknown?.productSlug).toBeNull();
    const [wrongFormat] = buildInspirations([entry({ format: "15x30" })], url("a.jpg"));
    expect(wrongFormat?.productSlug).toBeNull();
  });

  it("keeps both Pompei photos with unlinked labels after removing the model", () => {
    const entries = inspirationEntries.filter((e) => e.model === "Pompei");
    const urls = Object.assign({}, ...entries.map((e) => url(e.image)));
    const list = buildInspirations(entries, urls);
    expect(list).toHaveLength(2);
    expect(list.map((i) => i.label)).toEqual(["Restaurant · Pompei 30 × 30 cm", "Restaurant · Pompei 30 × 30 cm"]);
    expect(list.map((i) => i.productSlug)).toEqual([null, null]);
  });

  it("an entry without its photo is left out", () => {
    expect(buildInspirations([entry({ image: "absente.jpg" })], url("a.jpg"))).toEqual([]);
  });
});
