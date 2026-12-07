import "server-only";
import { priceListCatalog, type Plan } from "@bleusim/catalog";
import { COUNTRIES, REGIONS } from "@bleusim/geospatial";
import { slugOf } from "./slug";
import { LOCALES, localePath } from "./i18n";

// Server-side catalog: BleuSIM's validated price list (@bleusim/catalog price-list.json), the one source of prices.
// Pages are built from it, so the HTML always carries the real prices (no API call at build or request time).
export const serverCatalog = {
  destinations: () => priceListCatalog.listDestinations(),
  country: (iso2: string) => priceListCatalog.plansForCountry(iso2),
  region: (id: string) => priceListCatalog.plansForRegion(id),
  global: () => priceListCatalog.globalPlans(),
};

export const SITE = process.env.SITE_URL ?? "https://bleusim.com";
/** Indexing stays off until PATRIS gives the written go-ahead (SEO mission, T18). */
export const INDEXABLE = process.env.SITE_INDEXABLE === "true";

export { slugOf };
export const countryBySlug = (slug: string) => COUNTRIES.find((c) => c.iso2 && slugOf(c) === slug);
export const regionById = (id: string) => REGIONS.find((r) => r.id === id);
export type { Plan };

/** hreflang map for a locale-free path: every language version plus x-default (English, unprefixed). */
export const langAlternates = (path: string) => ({ ...Object.fromEntries(LOCALES.map((l) => [l, localePath(l, path)])), "x-default": path });
