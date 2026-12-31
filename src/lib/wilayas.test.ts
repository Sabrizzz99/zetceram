import { describe, expect, it } from "vitest";
import { communesOf, searchCommunes, searchWilayas, wilayas } from "./wilayas";

describe("recherche par wilaya", () => {
  it("lists the 69 wilayas once each", () => {
    expect(new Set(wilayas).size).toBe(69);
  });

  it("ignores accents, case and apostrophes", () => {
    expect(searchWilayas("bejaia")).toEqual(["Béjaïa"]);
    expect(searchWilayas("m'sila")).toEqual(["M’Sila"]);
    expect(searchWilayas("zzz")).toEqual([]);
  });
});

describe("recherche par commune", () => {
  it("gives every wilaya its communes, 1541 in all", () => {
    expect(wilayas.every((w) => communesOf(w).length > 0)).toBe(true);
    expect(wilayas.reduce((n, w) => n + communesOf(w).length, 0)).toBe(1541);
  });

  it("finds a commune with its wilaya", () => {
    expect(searchCommunes("hydra")).toContainEqual({ commune: "Hydra", wilaya: "Alger" });
    expect(searchCommunes("h")).toEqual([]);
  });
});
