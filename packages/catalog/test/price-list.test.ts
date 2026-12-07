import { describe, it, expect } from "vitest";
import source from "../data/price-list.source.json";
import { priceList, priceListCatalog, priceOf, findPlan, bundles, usageLabel } from "../src/index";

type Row = Record<string, string | number | null>;
const offers = (source as { offers: Row[] }).offers;
const published = offers.filter((o) => o["À publier"] === "Oui");

describe("price list = the workbook", () => {
  it("every published plan carries exactly the workbook's price, in USD", () => {
    const all = priceList.destinations.flatMap((d) => d.plans);
    for (const p of all) {
      const row = offers.find((o) => o["Référence BleuSIM (SKU)"] === p.id)!;
      expect(row["À publier"]).toBe("Oui");
      expect(p.price).toEqual({ amount: row["Prix TTC (USD)"], currency: "USD" });
    }
    expect(all.length).toBeGreaterThan(1000);
  });

  it("launch prices validated on 04/12 (Morocco, Turkey, Thailand)", () => {
    expect(findPlan("MA", { dataGb: 10, days: 30 })?.price.amount).toBe(18.99);
    expect(findPlan("TR", { dataGb: 10, days: 30 })?.price.amount).toBe(11.99);
    expect(findPlan("TH", { dataGb: 5, days: 30 })?.price.amount).toBe(7.49);
    expect(findPlan("TH", { dataGb: 3, days: 30 })).toBeNull(); // no 3 GB plan in Thailand
    expect(priceOf("BLS-EG-10GB-30D")).toEqual({ amount: 22.99, currency: "USD" });
  });

  it("nothing over $60 and nothing marked 'Non' is sold", () => {
    expect(Math.max(...priceList.destinations.flatMap((d) => d.plans.map((p) => p.price.amount)))).toBeLessThanOrEqual(60);
    const hidden = offers.filter((o) => o["À publier"] !== "Oui").map((o) => o["Référence BleuSIM (SKU)"] as string);
    for (const id of hidden) expect(priceOf(id)).toBeNull();
    expect(published.length).toBeGreaterThan(1059 - 1);
  });

  it("destinations whose data exits through Israel are held until PATRIS decides", async () => {
    for (const c of ["IL", "KE", "LS", "PA", "PF", "FO"]) expect(await priceListCatalog.plansForCountry(c)).toEqual([]);
  });

  it("the 10 GB / 30 days plan is the recommended one", async () => {
    const tr = await priceListCatalog.plansForCountry("TR");
    expect(tr.filter((p) => p.featured).map((p) => p.dataGb)).toEqual([10]);
  });

  it("unlimited plans always carry their speed rule", () => {
    for (const d of priceList.destinations) for (const p of d.plans) if (p.dataGb === null) expect(p.usage.kind).toBe("daily");
    const ma = findPlan("MA", { dataGb: null, days: 7 })!;
    expect(usageLabel(ma.usage, ma, { dailyFull: "{gb} GB/day at full speed", thenSpeed: "then up to {speed}", total: "{gb} GB" })).toEqual(["1 GB/day at full speed", "then up to 1 Mbps"]);
    expect(ma.dataExit).toEqual(["EU"]);
  });

  it("multi-country bundles sit under the shop's regions and Global", () => {
    expect(bundles("europe").length).toBeGreaterThan(3);
    expect(bundles("global").every((b) => b.coverage.length >= 3)).toBe(true);
  });
});
