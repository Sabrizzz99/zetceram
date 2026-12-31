import { fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { destinationOptions, filterProducts, formatFilterOptions, products, finishOptions, sortProductsAlphabetically, type Destination, type FormatId, type Product, type Finish } from "./products";

/** Catalogue filters kept in the address, shared by the Produits page and the model pages. */
export const filterSearchFields = {
  dest: fallback(z.array(z.string()).optional(), undefined),
  format: fallback(z.array(z.string()).optional(), undefined),
  finition: fallback(z.array(z.string()).optional(), undefined),
  q: fallback(z.string().optional(), undefined),
};
export const filterSearchSchema = z.object(filterSearchFields);
export type FilterSearch = { dest?: string[] | undefined; format?: string[] | undefined; finition?: string[] | undefined; q?: string | undefined };

function keep<T extends string>(values: string[] | undefined, allowed: readonly T[]): T[] {
  return allowed.filter((a) => values?.includes(a));
}

/** Reads the filters from the address, ignoring unknown values. */
export function readFilters(search: FilterSearch): { destinations: Destination[]; formats: FormatId[]; finishes: Finish[]; query: string } {
  return { destinations: keep(search.dest, destinationOptions), formats: keep(search.format, formatFilterOptions), finishes: keep(search.finition, finishOptions), query: search.q ?? "" };
}

/** The models the filters keep, in the order of the grid. */
export function visibleProducts(search: FilterSearch): Product[] {
  return sortProductsAlphabetically(filterProducts(products, readFilters(search)));
}

/** Only the filter fields that are set, to carry them from one page to the next. */
export function filtersOnly(search: FilterSearch): FilterSearch {
  return { ...(search.dest ? { dest: search.dest } : {}), ...(search.format ? { format: search.format } : {}), ...(search.finition ? { finition: search.finition } : {}), ...(search.q ? { q: search.q } : {}) };
}
