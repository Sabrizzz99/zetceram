import { fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { destinationOptions, filterProducts, formatFilterOptions, products, shapeOptions, sortProductsAlphabetically, type Destination, type FormatId, type Product, type Shape } from "./products";

/** Catalogue filters kept in the address, shared by the Produits page and the model pages. */
export const filterSearchFields = {
  dest: fallback(z.array(z.string()).optional(), undefined),
  format: fallback(z.array(z.string()).optional(), undefined),
  forme: fallback(z.array(z.string()).optional(), undefined),
  q: fallback(z.string().optional(), undefined),
};
export const filterSearchSchema = z.object(filterSearchFields);
export type FilterSearch = { dest?: string[] | undefined; format?: string[] | undefined; forme?: string[] | undefined; q?: string | undefined };

function keep<T extends string>(values: string[] | undefined, allowed: readonly T[]): T[] {
  return allowed.filter((a) => values?.includes(a));
}

/** Reads the filters from the address, ignoring unknown values. */
export function readFilters(search: FilterSearch): { destinations: Destination[]; formats: FormatId[]; shapes: Shape[]; query: string } {
  return { destinations: keep(search.dest, destinationOptions), formats: keep(search.format, formatFilterOptions), shapes: keep(search.forme, shapeOptions), query: search.q ?? "" };
}

/** The models the filters keep, in the order of the grid. */
export function visibleProducts(search: FilterSearch): Product[] {
  return sortProductsAlphabetically(filterProducts(products, readFilters(search)));
}

/** Only the filter fields that are set, to carry them from one page to the next. */
export function filtersOnly(search: FilterSearch): FilterSearch {
  return { ...(search.dest ? { dest: search.dest } : {}), ...(search.format ? { format: search.format } : {}), ...(search.forme ? { forme: search.forme } : {}), ...(search.q ? { q: search.q } : {}) };
}
