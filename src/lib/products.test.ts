import { describe, expect, it } from "vitest";
import {
  countReferences,
  filterProducts,
  formatIds,
  formats,
  products,
  relatedProducts,
  sortProductsAlphabetically,
  thicknessLabel,
  thumbnail,
  tileBox,
  variantLabel,
  hexaVisual,
  coloursOf,
  productBySlug,
  cardBox,
  describe as describeProduct,
} from "./products";

const names = (format: string) => products.filter((p) => p.format === format).map((p) => p.name);

describe("formats officiels", () => {
  it("only the four official formats exist", () => {
    expect(formatIds.map((id) => formats[id].label).sort()).toEqual(
      ["15 × 30 cm", "28 × 45 cm", "30 × 30 cm", "Hexagonal 29 × 33 cm"].sort(),
    );
  });

  it("28 × 45 and 15 × 30 are wall only, 30 × 30 is floor only, hexagonal is both", () => {
    expect(formats["28x45"].destinations).toEqual(["Mur"]);
    expect(formats["15x30"].destinations).toEqual(["Mur"]);
    expect(formats["30x30"].destinations).toEqual(["Sol"]);
    expect([...formats["hex-29x33"].destinations].sort()).toEqual(["Mur", "Sol"]);
  });

  it("walls are interior, 30 × 30 is exterior", () => {
    expect(formats["28x45"].setting).toBe("Intérieur");
    expect(formats["15x30"].setting).toBe("Intérieur");
    expect(formats["30x30"].setting).toBe("Extérieur");
  });

  it("13 mm thickness shows only for 30 × 30 and hexagonal", () => {
    expect(thicknessLabel("30x30")).toBe("13 mm");
    expect(thicknessLabel("hex-29x33")).toBe("13 mm");
    expect(thicknessLabel("28x45")).toBeNull();
    expect(thicknessLabel("15x30")).toBeNull();
  });
});

describe("catalogue réel", () => {
  it("mixes formats in French alphabetical order without mutating the official catalogue", () => {
    const original = [...products];
    const sorted = sortProductsAlphabetically(products);
    expect(sorted.slice(0, 6).map((p) => p.name)).toEqual([
      "Akfadou",
      "Alice",
      "Alta",
      "Andalous",
      "Ankara",
      "Antalia",
    ]);
    expect(sorted.slice(-1).map((p) => p.name)).toEqual(["Zellige"]);
    expect(sorted.filter((p) => p.name === "Florenca")).toHaveLength(2);
    expect(sorted).toHaveLength(62);
    expect(products).toEqual(original);
  });
  it("lists exactly the official models per family", () => {
    expect(names("28x45")).toEqual([
      "Ankara",
      "Britania",
      "Dorga",
      "Etoile",
      "Gazelle",
      "Hexa",
      "Maria",
      "Nedjma",
      "Oran",
      "Ramos",
    ]);
    expect(names("15x30")).toEqual([
      "Andalous",
      "Antalia",
      "Babel",
      "Bizerte",
      "Carthage",
      "Casbah",
      "Chardon",
      "Chems",
      "Hammamet",
      "Kamar",
      "Plaza",
      "Senia",
      "Sfax",
      "Siirt",
      "Tavira",
      "Tlemcene",
      "Wejda",
      "Zellige",
    ]);
    expect(names("hex-29x33")).toEqual([
      "Akfadou",
      "Alta",
      "Colorful",
      "El Bey",
      "Florenca",
      "Granada",
      "Hawai",
      "Heritage",
      "Hilms",
      "Indonessia",
      "Jasmin",
      "Loire",
      "Louvre",
      "Oslo",
      "Oxyde",
      "Panama",
      "Relax",
      "Tahiti",
    ]);
    expect(names("30x30")).toEqual([
      "Alice",
      "Arabesque",
      "Augusta",
      "Berlin",
      "Cortoba",
      "Florenca",
      "Froisse",
      "Hydraulico",
      "Mosaïque",
      "Moza",
      "Naples",
      "Pompei",
      "Sable",
      "Tatami",
      "Timgad",
      "Timimoune",
    ]);
    expect(products).toHaveLength(62);
  });

  it("removes the five requested models from browsing and their pages", () => {
    for (const name of ["Beton", "Caladan", "Pampei", "Senzia", "Stone"]) {
      expect(products.some((p) => p.name === name)).toBe(false);
      expect(productBySlug(name.toLowerCase())).toBeUndefined();
    }
    expect(names("30x30")).toHaveLength(16);
  });

  it("no product is named Sweet", () => {
    expect(products.some((p) => /sweet/i.test(p.name))).toBe(false);
  });

  it("thumbnail is the first tile photo, never a room photo", () => {
    const photo = (url: string) => ({ url, width: 1, height: 1, label: "" });
    expect(thumbnail({ tiles: [photo("t1.jpg"), photo("t2.jpg")] })?.url).toBe("t1.jpg");
    expect(thumbnail({ tiles: [] })).toBeUndefined();
  });
});

describe("photos du catalogue", () => {
  const byId = (id: string) => products.find((p) => p.id === id)!;
  const file = (photo: { url: string } | undefined) => photo?.url.split("/").pop();

  it("the first tile photo by name is the thumbnail", () => {
    expect(file(thumbnail(byId("28x45/Etoile")))).toBe("etoile-bleu-bande.jpg");
    expect(file(thumbnail(byId("28x45/Britania")))).toBe("britania-01.jpg");
  });

  it("room photos delivered with the tiles are filed as ambiances, not visuels", () => {
    const berlin = byId("30x30/Berlin");
    expect(berlin.tiles.map(file)).not.toContain("berlin-12.jpg");
    expect(berlin.ambiances.map(file)).toContain("berlin-12.jpg");
    expect(file(thumbnail(byId("30x30/Moza")))).toBe("moza-02.jpg");
  });

  it("shows the two Hydraulico tiles", () => {
    expect(byId("30x30/Hydraulico").tiles.map(file)).toEqual([
      "hydraulico-negro-deco.jpg",
      "hydraulico-negro-unie.jpg",
    ]);
  });

  it("restores Pompei with its two tiles, its room shots and thumbnail", () => {
    const pompei = productBySlug("pompei")!;
    expect(pompei.name).toBe("Pompei");
    expect(pompei.tiles.map(file)).toEqual(["pompei-01.jpg", "pompei-02.jpg"]);
    expect(pompei.ambiances.map(file)).toEqual([
      "pompei.jpg",
      "amb-pompei-b.jpg",
      "pompei-03.jpg",
      "pompei-04.jpg",
    ]);
    expect(file(thumbnail(pompei))).toBe("pompei-01.jpg");
  });

  it("Casbah shows its 8 tiles grouped by colour, plain marron first, and its room photos apart", () => {
    const casbah = byId("15x30/Casbah");
    expect(casbah.tiles.map((t) => t.label)).toEqual([
      "Uni · Marron",
      "Frise · Marron",
      "Uni · Cotto",
      "Frise · Cotto",
      "Uni · Gold",
      "Frise · Gold",
      "Uni · Vert",
      "Frise · Vert",
    ]);
    expect(file(thumbnail(casbah))).toBe("casbah-marron-uni.jpg");
    expect(casbah.ambiances.map(file)).toEqual(
      expect.arrayContaining(["casbah-amb-gold.jpg", "casbah-amb-vert.jpg"]),
    );
    expect(casbah.tiles.map(file)).not.toContain("casbah-amb-gold.jpg");
    expect(coloursOf(casbah)).toEqual(["Marron", "Cotto", "Gold", "Vert"]);
    expect(describeProduct(casbah, "")).toEqual([
      "Casbah est une faïence rectangulaire au format 15 × 30 cm, dans les coloris marron, cotto, gold et vert.",
      "Convient aux revêtements de mur, en intérieur.",
    ]);
  });
});

describe("filtres produits", () => {
  const none = { destinations: [], formats: [], shapes: [] };

  it("search finds a model by name, ignoring accents and case", () => {
    expect(filterProducts(products, { ...none, query: "mosaique" }).map((p) => p.name)).toEqual([
      "Mosaïque",
    ]);
    expect(
      filterProducts(products, { ...none, query: "  FLORENCA " })
        .map((p) => p.format)
        .sort(),
    ).toEqual(["30x30", "hex-29x33"]);
    expect(filterProducts(products, { ...none, query: "sweet" })).toEqual([]);
  });

  it("hexagonal models appear under Sol and under Mur", () => {
    for (const d of ["Sol", "Mur"] as const) {
      expect(
        filterProducts(products, { ...none, destinations: [d] }).filter(
          (p) => p.format === "hex-29x33",
        ),
      ).toHaveLength(18);
    }
  });

  it("returns everything with no filter", () => {
    expect(filterProducts(products, none)).toHaveLength(products.length);
  });

  it("Sol keeps only 30 × 30 and hexagonal products", () => {
    const result = filterProducts(products, { ...none, destinations: ["Sol"] });
    expect(result).toHaveLength(34);
    expect(result.every((p) => p.format === "30x30" || p.format === "hex-29x33")).toBe(true);
  });

  it("combines groups: Mur + Hexagonal keeps only the 18 hexagonal models", () => {
    const result = filterProducts(products, {
      ...none,
      destinations: ["Mur"],
      shapes: ["Hexagonal"],
    });
    expect(result).toHaveLength(18);
    expect(result.every((p) => p.format === "hex-29x33")).toBe(true);
  });
});

describe("vignettes à échelle commune", () => {
  it("every format uses the same number of frame-% per cm", () => {
    const perCm = (id: (typeof formatIds)[number]) => tileBox(id).widthPct / formats[id].widthCm;
    for (const id of formatIds) {
      expect(perCm(id)).toBeCloseTo(perCm("30x30"));
      expect(tileBox(id).heightPct / formats[id].heightCm).toBeCloseTo(perCm("30x30"));
    }
  });

  it("28 × 45 takes more room than 15 × 30, and every tile fits its frame", () => {
    const area = (id: (typeof formatIds)[number]) => tileBox(id).widthPct * tileBox(id).heightPct;
    expect(area("28x45")).toBeGreaterThan(area("15x30"));
    for (const id of formatIds) {
      expect(tileBox(id).heightPct).toBeLessThanOrEqual(100);
      expect(tileBox(id, true).widthPct).toBeLessThanOrEqual(100);
    }
  });

  it("the square is square and landscape swaps the sides", () => {
    expect(tileBox("30x30").widthPct).toBe(tileBox("30x30").heightPct);
    expect(tileBox("15x30", true)).toEqual({
      widthPct: tileBox("15x30").heightPct,
      heightPct: tileBox("15x30").widthPct,
    });
  });
});

describe("compteur et fiche", () => {
  it("counts one reference per tile visual, and one for a model without visual", () => {
    const photo = { url: "x", width: 1, height: 1, label: "" };
    expect(countReferences([{ tiles: [photo, photo] }, { tiles: [] }, { tiles: [photo] }])).toBe(4);
  });

  const byId = (id: string) => products.find((p) => p.id === id)!;
  const file = (photo: { url: string } | undefined) => photo?.url.split("/").pop();

  it("reads hexagonal file names: uni and deco are tile shots, amb is a room shot", () => {
    expect(hexaVisual("akfadou-uni.jpg", "akfadou")).toMatchObject({ kind: "tiles", label: "Uni" });
    expect(hexaVisual("el-bey-deco-4.jpg", "el-bey")).toMatchObject({
      kind: "tiles",
      label: "Décor 4",
    });
    expect(hexaVisual("tahiti-gris-clair-deco-1.jpg", "tahiti")).toMatchObject({
      kind: "tiles",
      label: "Décor 1 · Gris Clair",
    });
    expect(hexaVisual("hawai-fonce-uni.jpg", "hawai")).toMatchObject({
      kind: "tiles",
      label: "Uni · Foncé",
    });
    expect(hexaVisual("niagara-amb-2.jpg", "niagara")).toMatchObject({ kind: "ambiances" });
    expect(hexaVisual("alta-deco-1.jpg", "akfadou")).toBeNull();
  });

  it("a hexagonal model's main image is its first decor, else its plain tile", () => {
    expect(file(thumbnail(byId("hex-29x33/Akfadou")))).toBe("akfadou-deco-1.jpg");
    expect(byId("hex-29x33/Akfadou").tiles.map(file)).toEqual([
      "akfadou-deco-1.jpg",
      "akfadou-deco-2.jpg",
      "akfadou-deco-3.jpg",
      "akfadou-deco-4.jpg",
      "akfadou-uni.jpg",
    ]);
    expect(
      byId("hex-29x33/Akfadou")
        .ambiances.filter((a) => !a.generated)
        .map(file),
    ).toEqual(["akfadou-amb-1.jpg"]);
    expect(file(thumbnail(byId("hex-29x33/Alta")))).toBe("alta-deco-1.jpg");
    expect(file(thumbnail(byId("hex-29x33/Hawai")))).toBe("hawai-clair-deco-1.jpg");
  });

  it("names variants from the file name", () => {
    expect(variantLabel("etoile-bleu-bande.jpg", "etoile")).toBe("Bleu Bande");
    expect(variantLabel("britania-01.jpg", "britania")).toBe("Réf. 01");
  });

  it("suggests 4 other models of the same format", () => {
    const etoile = products.find((p) => p.id === "28x45/Etoile")!;
    const others = relatedProducts(etoile);
    expect(others).toHaveLength(4);
    expect(others.every((p) => p.format === "28x45" && p.id !== etoile.id)).toBe(true);
  });
});

describe("adresse des pages produit", () => {
  it("donne une adresse lisible et unique à chaque modèle", () => {
    expect(productBySlug("akfadou")?.id).toBe("hex-29x33/Akfadou");
    expect(productBySlug("el-bey")?.id).toBe("hex-29x33/El Bey");
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
  });
  it("distingue les deux Florenca par leur format", () => {
    expect(productBySlug("florenca-29-33")?.id).toBe("hex-29x33/Florenca");
    expect(productBySlug("florenca-30-30")?.id).toBe("30x30/Florenca");
  });
  it("ne liste que les coloris nommés dans les fichiers", () => {
    expect(coloursOf(productBySlug("louvre")!)).toEqual(["Clair", "Foncé"]);
    expect(coloursOf(productBySlug("akfadou")!)).toEqual([]);
  });
});

describe("carreau dans une carte", () => {
  it("remplit la largeur de la carte en gardant ses proportions", () => {
    for (const id of formatIds) {
      const box = cardBox(id, true);
      expect(box.widthPct).toBe(100);
      expect(box.heightPct / box.widthPct).toBeCloseTo(formats[id].widthCm / formats[id].heightCm);
    }
    expect(cardBox("30x30").heightPct).toBe(100);
  });
});

describe("description de la fiche", () => {
  it("n’utilise que les données connues du modèle", () => {
    expect(describeProduct(productBySlug("akfadou")!, "Émaillée brillante")).toEqual([
      "Akfadou est un carreau hexagonal au format 29 × 33 cm, en finition émaillée brillante.",
      "Épaisseur : 13 mm. Convient aux revêtements de sol et de mur.",
    ]);
    expect(describeProduct(productBySlug("louvre")!, "")).toEqual([
      "Louvre est un carreau hexagonal au format 29 × 33 cm, dans les teintes clair et foncé.",
      "Épaisseur : 13 mm. Convient aux revêtements de sol et de mur.",
    ]);
  });
  it("n’annonce jamais d’épaisseur pour les faïences murales", () => {
    expect(describeProduct(productBySlug("nedjma")!, "")).toEqual([
      "Nedjma est une faïence rectangulaire au format 28 × 45 cm.",
      "Convient aux revêtements de mur, en intérieur.",
    ]);
    expect(describeProduct(productBySlug("alice")!, "")).toEqual([
      "Alice est un carreau carré au format 30 × 30 cm.",
      "Épaisseur : 13 mm. Convient aux revêtements de sol, en extérieur.",
    ]);
  });
});
