// Builds bleusim-connector/data/products.json: one WooCommerce product per plan of the validated price list
// (packages/catalog), with its eSIM Access code. Run: npx tsx apps/shop/scripts/build-products.ts
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { priceList, bundleName, usageLabel } from "../../../packages/catalog/src/index";
import supplier from "../../../packages/catalog/src/price-list.supplier.json" with { type: "json" };
import { COUNTRIES, REGIONS } from "../../../packages/geospatial/src/index";

const nameOf = (iso2: string) => COUNTRIES.find((c) => c.iso2 === iso2)?.names.en ?? iso2;
const regionName = (id?: string) => (id === "global" ? "Global" : REGIONS.find((r) => r.id === id)?.names.en ?? id ?? "");
const S = supplier as Record<string, { id: string; slug: string; productId: string; quantity: number; note: string | null }>;

const products = priceList.destinations.flatMap((d) => {
  const dest = d.kind === "country" ? nameOf(d.code) : bundleName(d.coverage, regionName(d.region), nameOf, { and: "&", countries: "{n} countries" });
  return d.plans.map((p) => {
    const s = S[p.id];
    if (!s) throw new Error(`No supplier code for ${p.id}`);
    const size = p.dataGb === null ? "Unlimited" : `${p.dataGb} GB`;
    const usage = usageLabel(p.usage, p, { dailyFull: "{gb} GB/day at full speed", thenSpeed: "then unlimited at up to {speed}", total: "{gb} GB to use within {days} days" });
    return {
      sku: p.id,
      name: `${dest} eSIM · ${size} · ${p.validityDays} days`,
      price: p.price.amount.toFixed(2),
      destination: d.code,
      kind: d.kind,
      coverage: d.coverage,
      dataGb: p.dataGb,
      days: p.validityDays,
      description: [...usage, d.coverage.length > 1 ? `Covers ${d.coverage.length} countries.` : ""].filter(Boolean).join(" · "),
      // Hidden supplier fields (never shown to customers).
      supplier: { esimaccess: { slug: s.slug, packageCode: s.productId, quantity: s.quantity, daily: /daily/i.test(s.slug) } },
    };
  });
});

const out = join(dirname(fileURLToPath(import.meta.url)), "../bleusim-connector/data/products.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ source: priceList.source, currency: priceList.currency, products }, null, 1) + "\n");
console.log(`${products.length} products → ${out}`);
