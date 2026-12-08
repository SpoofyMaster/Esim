// BleuSIM's validated price list (src/price-list.json, generated from the workbook by scripts/build-price-list.ts).
// This is the single source of prices: the website, the API (sync script) and JSON-LD all read it here.
import data from "./price-list.json";
import type { CatalogProvider, DestinationSummary, NetworkTech, Plan, PriceStatus, UsageRule } from "./index";

interface RawPlan {
  id: string; level: string; dataGb: number | null; validityDays: number; price: { amount: number; currency: "USD" };
  featured: boolean; usage: UsageRule; tech: NetworkTech[]; dataExit: string[]; priceStatus: PriceStatus; order: number;
  networks?: Plan["networks"];
}
export interface PriceListDestination {
  code: string; kind: "country" | "bundle"; nameFr: string; launch: boolean; region?: string;
  coverage: string[]; networks: Plan["networks"]; plans: RawPlan[];
}
export const priceList = data as unknown as { source: string; currency: "USD"; taxIncluded: true; destinations: PriceListDestination[] };
export const PRICE_LIST_SUPPLIER = "esimaccess";

const byCode = new Map(priceList.destinations.map((d) => [d.code, d]));
/** Plan ids are the workbook's SKU in lower case (BLS-MA-10GB-30D → bls-ma-10gb-30d), as used in URLs and the API. */
/** Workbook rule "Activation": 180 days after purchase to install the eSIM. */
export const INSTALL_WINDOW_DAYS = 180;
export const planIdOf = (sku: string) => sku.toLowerCase();
const toPlan = (d: PriceListDestination, p: RawPlan): Plan => ({
  id: planIdOf(p.id),
  scope: d.kind === "country" ? { kind: "country", iso2: d.code } : d.region === "global" ? { kind: "global" } : { kind: "region", id: d.region! },
  dataGb: p.dataGb,
  validityDays: p.validityDays,
  price: p.price,
  coverage: d.coverage,
  networks: p.networks ?? d.networks,
  // The workbook ("Règles pour le site"): data counts from the first connection in the destination, and the customer
  // has 180 days after purchase to install the eSIM.
  activation: { policy: "on_first_connection", windowDays: INSTALL_WINDOW_DAYS },
  // Not stated in the workbook: never claimed.
  hotspot: false,
  topUp: false,
  kycRequired: false,
  supplierId: PRICE_LIST_SUPPLIER,
  source: "SUPPLIER",
  usage: p.usage,
  dataExit: p.dataExit,
  tech: p.tech,
  featured: p.featured,
  priceStatus: p.priceStatus,
  ...(d.kind === "bundle" ? { bundle: { code: d.code, countries: d.coverage.length } } : {}),
});

const plansById = new Map(priceList.destinations.flatMap((d) => d.plans.map((p) => [planIdOf(p.id), toPlan(d, p)] as const)));
export const planById = (id: string) => plansById.get(planIdOf(id)) ?? null;
/** THE price of a plan (id or SKU). Every page, card and JSON-LD Offer gets its price here. */
export const priceOf = (planId: string) => plansById.get(planIdOf(planId))?.price ?? null;
/** A country's plan by size, e.g. findPlan("TR", { dataGb: 10, days: 30 }); dataGb null = unlimited. */
export function findPlan(code: string, q: { dataGb: number | null; days?: number }) {
  const d = byCode.get(code.toUpperCase());
  const p = d?.plans.find((x) => x.dataGb === q.dataGb && (q.days === undefined || x.validityDays === q.days));
  return d && p ? toPlan(d, p) : null;
}
/** Multi-country bundles listed under one of the shop's regions (or "global"), cheapest first. */
export const bundles = (region: string) => priceList.destinations
  .filter((d) => d.kind === "bundle" && d.region === region)
  .sort((a, b) => b.coverage.length - a.coverage.length || Math.min(...a.plans.map((p) => p.price.amount)) - Math.min(...b.plans.map((p) => p.price.amount)));

const plansOf = (d: PriceListDestination | undefined) => (d ? d.plans.map((p) => toPlan(d, p)) : []);
export const priceListCatalog: CatalogProvider = {
  async listDestinations() {
    return priceList.destinations.filter((d) => d.kind === "country").map((d): DestinationSummary => ({
      iso2: d.code, fromPrice: d.plans.reduce((a, p) => (p.price.amount < a.amount ? p.price : a), d.plans[0]!.price), planCount: d.plans.length, source: "SUPPLIER",
    }));
  },
  async plansForCountry(iso2) { return plansOf(byCode.get(iso2.toUpperCase())); },
  async plansForRegion(id) { return bundles(id).flatMap((d) => plansOf(d)); },
  async globalPlans() { return bundles("global").flatMap((d) => plansOf(d)); },
};

/** Every country BleuSIM sells a plan for (its own plans or a bundle), for the globe's coverage layer. */
export const PRICE_LIST_COVERAGE: string[] = [...new Set(priceList.destinations.flatMap((d) => d.coverage))].sort();
/** Countries reachable from one region's (or "global") bundles. */
export const priceListRegionCoverage = (region: string) => [...new Set(bundles(region).flatMap((d) => d.coverage))];
