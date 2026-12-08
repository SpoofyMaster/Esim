// Catalog contract shared by web, mobile, admin and API.
// Real offers come from the validated price list (price-list.ts, built from Badr/PATRIS's workbook).
// The DEV FIXTURE provider is kept for tests only: its offers are NOT real, and the UI must show the `source`
// badge whenever source === "DEV_FIXTURE".

export type CurrencyCode = "USD" | "EUR" | "GBP" | "MAD" | "AED" | "CAD" | "AUD";
export type NetworkTech = "3G" | "4G" | "LTE" | "5G";

/** How data may be used: a total for the whole validity, or a daily full-speed allowance then a reduced speed. */
export type UsageRule = { kind: "total" } | { kind: "daily"; fullSpeedGbPerDay: number; thenKbps: number };
export type PriceStatus = "validated" | "new_to_validate" | "calculated_to_validate";

export interface Plan {
  id: string;
  scope: { kind: "country"; iso2: string } | { kind: "region"; id: string } | { kind: "global" };
  dataGb: number | null; // null = unlimited
  fairUsage?: string;
  validityDays: number;
  price: { amount: number; currency: CurrencyCode };
  coverage: string[]; // ISO2
  networks: { iso2: string; operator: string; tech: NetworkTech[] }[];
  activation: { policy: "on_first_connection" | "on_install"; windowDays: number | null }; // null = supplier hasn't said
  /** Price-list extras (absent on fixture plans). */
  usage?: UsageRule;
  /** Countries the data is routed through ("EU" = Europe), as stated by the supplier. */
  dataExit?: string[];
  /** Technologies of the plan as a whole (operators may list fewer). */
  tech?: NetworkTech[];
  /** The plan the price list marks "Recommandé". */
  featured?: boolean;
  priceStatus?: PriceStatus;
  /** Multi-country bundle this plan belongs to (region and global pages list several). */
  bundle?: { code: string; countries: number };
  hotspot: boolean;
  topUp: boolean;
  kycRequired: boolean;
  supplierId: string;
  source: "DEV_FIXTURE" | "SUPPLIER";
}

export interface DestinationSummary { iso2: string; fromPrice: { amount: number; currency: CurrencyCode }; planCount: number; source: Plan["source"] }

export interface CatalogProvider {
  listDestinations(): Promise<DestinationSummary[]>;
  plansForCountry(iso2: string): Promise<Plan[]>;
  plansForRegion(id: string): Promise<Plan[]>;
  globalPlans(): Promise<Plan[]>;
}

export { devFixtureCatalog, DEV_COVERAGE, regionCoverage } from "./dev-fixture";
export { priceListCatalog, PRICE_LIST_COVERAGE, priceListRegionCoverage, priceList, planById, planIdOf, priceOf, findPlan, bundles, PRICE_LIST_SUPPLIER, INSTALL_WINDOW_DAYS, type PriceListDestination } from "./price-list";
export { usageLabel, dataExitLabel, speedLabel, type UsageStrings } from "./labels";
export { planGroups, defaultPlan, bundleName, type PlanCard, type PlanGroup } from "./display";
