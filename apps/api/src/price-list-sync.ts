// Puts BleuSIM's validated price list (@bleusim/catalog price-list.json) into the database the shop sells from.
// The website reads the same file at build time, so the app and the site always show the same prices.
// Supplier: the workbook is built on eSIM Access ("esimaccess"); its product codes are stored on each supplier plan
// for the eSIM Access connection. Until that connection exists, the supplier stays marked sandbox.
import type { Db } from "@bleusim/database";
import { COUNTRIES, REGIONS } from "@bleusim/geospatial";
import { priceList, planIdOf, PRICE_LIST_SUPPLIER, INSTALL_WINDOW_DAYS } from "@bleusim/catalog";
import supplierMap from "@bleusim/catalog/src/price-list.supplier.json" with { type: "json" };

const slugOf = (name: string) => name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const GLOBAL_NAMES = { en: "Global", fr: "Monde", es: "Global", de: "Weltweit", ar: "عالمي", pt: "Global", it: "Globale" };

export async function syncPriceList(db: Db, opts: { only?: string[] } = {}) {
  await db.supplier.upsert({
    where: { id: PRICE_LIST_SUPPLIER },
    update: { enabled: true },
    create: { id: PRICE_LIST_SUPPLIER, name: "eSIM Access", adapter: "esimaccess", enabled: true, isSandbox: true, priority: 5 },
  });
  const known = new Set((await db.country.findMany({ select: { iso2: true } })).map((c) => c.iso2));
  const kept = new Set<string>();
  const touched = new Set<string>();
  let plans = 0;

  for (const d of priceList.destinations) {
    if (opts.only && !opts.only.includes(d.code)) continue;
    let destId: string;
    if (d.kind === "country") {
      const c = COUNTRIES.find((x) => x.iso2 === d.code);
      if (!c) continue;
      destId = d.code.toLowerCase();
      await db.destination.upsert({ where: { id: destId }, update: { active: true }, create: { id: destId, kind: "COUNTRY", slug: slugOf(c.names.en), names: c.names } });
    } else if (d.region === "global") {
      destId = "global";
      await db.destination.upsert({ where: { id: destId }, update: { active: true }, create: { id: destId, kind: "GLOBAL", slug: "global", names: GLOBAL_NAMES } });
    } else {
      const r = REGIONS.find((x) => x.id === d.region)!;
      destId = `region:${r.id}`;
      await db.destination.upsert({ where: { id: destId }, update: { active: true }, create: { id: destId, kind: "REGION", slug: r.id, names: r.names } });
    }
    touched.add(destId);
    const coverages = d.coverage.filter((iso2) => known.has(iso2)).map((iso2) => ({
      countryIso2: iso2,
      operators: d.networks.filter((n) => n.iso2 === iso2).map((n) => ({ name: n.operator, tech: n.tech })),
    }));
    for (const [i, p] of d.plans.entries()) {
      const id = planIdOf(p.id);
      const data = {
        name: p.id, dataMb: p.dataGb === null ? null : p.dataGb * 1024, fairUsage: null, validityDays: p.validityDays,
        // Wholesale cost isn't in the workbook's site sheet: 0 until the eSIM Access connection reports it.
        wholesaleMinor: 0, currency: p.price.currency, hotspot: false, topUp: false, kycRequired: false,
        activationPolicy: "on_first_connection", activationWindowDays: INSTALL_WINDOW_DAYS,
        raw: { priceList: priceList.source, sku: p.id, level: p.level, usage: p.usage, dataExit: p.dataExit, priceStatus: p.priceStatus, bundle: d.kind === "bundle" ? d.code : null, supplier: (supplierMap as Record<string, unknown>)[p.id] ?? null },
        syncedAt: new Date(),
      };
      const sp = await db.supplierPlan.upsert({
        where: { supplierId_externalId: { supplierId: PRICE_LIST_SUPPLIER, externalId: p.id } },
        update: { ...data, coverages: { deleteMany: {}, create: coverages } },
        create: { supplierId: PRICE_LIST_SUPPLIER, externalId: p.id, ...data, coverages: { create: coverages } },
      });
      // Bundles share a region page: keep each bundle's plans together, biggest bundles first.
      const sortOrder = d.kind === "bundle" ? 1000 - d.coverage.length * 10 + i : i;
      const retail = { destinationId: destId, supplierPlanId: sp.id, priceMinor: Math.round(p.price.amount * 100), currency: p.price.currency, active: true, source: "SUPPLIER" as const, sortOrder };
      await db.retailPlan.upsert({ where: { id }, update: retail, create: { id, ...retail } });
      kept.add(id);
      plans++;
    }
  }
  // The price list replaces every other offer on the destinations it covers (development fixtures, Zendit test offers).
  const replaced = await db.retailPlan.updateMany({ where: { destinationId: { in: [...touched] }, id: { notIn: [...kept] }, active: true }, data: { active: false } });
  // Destinations with no price-list offer any more (held, or over $60 everywhere) are no longer shown.
  const emptied = opts.only ? { count: 0 } : await db.destination.updateMany({ where: { id: { notIn: [...touched] }, active: true }, data: { active: false } });
  return { destinations: touched.size, plans, replacedOffers: replaced.count, hiddenDestinations: emptied.count };
}
