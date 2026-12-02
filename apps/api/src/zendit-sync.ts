// Imports Zendit's eSIM offers into the BLEUSIM catalog for the destinations the shop already has
// (68 countries, 7 regions, global). Prices are Zendit's own retail prices (price.fixed) until Badr sends his
// price list; wholesale is Zendit's cost. Only facts Zendit states are stored: hotspot and top-up are left off
// because the offer data doesn't say, and coverage/operators come from the offer's roaming list.
import type { Db } from "@bleusim/database";
import type { ZenditOffer } from "@bleusim/provider-adapters";

export const ZENDIT_SUPPLIER_ID = "zendit";

/** Our region id → Zendit's multi-country offer group (offer ids look like ESIM-<GROUP>-30D-5GB). */
export const REGION_GROUPS: Record<string, string[]> = {
  "region:europe": ["EUROPE"],
  "region:asia": ["ASIA"],
  "region:africa": ["AFRICA"],
  "region:middle-east": ["MIDDLE-EAST"],
  "region:north-america": ["NORTH-AMERICA", "NORTH_AMERICA"],
  "region:latin-america": ["LATAM"],
  "region:oceania": ["OCEANIA"],
  global: ["GLOBAL"],
};

/** Plain data packs and day passes. Faster/Fastest/Premium tiers can be added once Badr picks them. */
const SUBTYPES = new Set(["Standard", "Fast"]);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The offers for one destination, one per (data, days) — the cheapest when Zendit lists twins. */
export function offersFor(destinationId: string, offers: ZenditOffer[]): ZenditOffer[] {
  const groups = REGION_GROUPS[destinationId] ?? [destinationId.toUpperCase()];
  const re = new RegExp(`^ESIM-(${groups.map(esc).join("|")})-\\d+D-`);
  const pick = new Map<string, ZenditOffer>();
  for (const o of offers) {
    if (!o.enabled || !SUBTYPES.has(o.subTypes[0] ?? "") || !re.test(o.offerId)) continue;
    // Country offers must be for that country (ESIM-CY-NORTH-… is a different network area).
    if (!REGION_GROUPS[destinationId] && o.country !== destinationId.toUpperCase()) continue;
    const key = `${o.dataUnlimited ? "U" : o.dataGB}-${o.durationDays}`;
    const cur = pick.get(key);
    if (!cur || o.price.fixed < cur.price.fixed) pick.set(key, o);
  }
  return [...pick.values()].sort((a, b) => Number(a.dataUnlimited) - Number(b.dataUnlimited) || a.dataGB - b.dataGB || a.durationDays - b.durationDays);
}

const toMinor = (m: { fixed: number; currencyDivisor: number }) => Math.round((m.fixed * 100) / (m.currencyDivisor || 100));
export const retailIdFor = (offerId: string) => `zendit-${offerId.toLowerCase()}`;

export async function syncZendit(db: Db, offers: ZenditOffer[], opts: { isTest: boolean; only?: string[] }) {
  await db.supplier.upsert({
    where: { id: ZENDIT_SUPPLIER_ID },
    update: { enabled: true, isSandbox: opts.isTest },
    create: { id: ZENDIT_SUPPLIER_ID, name: "Zendit", adapter: "zendit", enabled: true, isSandbox: opts.isTest, priority: 10 },
  });
  const known = new Set((await db.country.findMany({ select: { iso2: true } })).map((c) => c.iso2));
  const destinations = await db.destination.findMany({ where: { active: true, ...(opts.only ? { id: { in: opts.only } } : {}) }, select: { id: true } });
  const kept = new Set<string>();
  const stats = { destinations: 0, plans: 0, skippedCountryCodes: new Set<string>(), missing: [] as string[] };

  for (const d of destinations) {
    const list = offersFor(d.id, offers);
    if (!list.length) { stats.missing.push(d.id); continue; }
    stats.destinations++;
    for (const [i, o] of list.entries()) {
      const coverages = (o.roaming?.length ? o.roaming : [{ country: o.country, networks: [], dataSpeeds: o.dataSpeeds }])
        .filter((r) => { const ok = known.has(r.country); if (!ok && r.country) stats.skippedCountryCodes.add(r.country); return ok; })
        .map((r) => ({ countryIso2: r.country, operators: (r.networks ?? []).map((n) => ({ name: n.brandName || n.brand, tech: n.dataSpeeds ?? r.dataSpeeds ?? [] })) }));
      const data = {
        name: o.shortNotes?.trim() || o.offerId,
        dataMb: o.dataUnlimited ? null : Math.round(o.dataGB * 1024),
        fairUsage: o.dataUnlimited ? (o.notes ?? null) : null,
        validityDays: o.durationDays,
        wholesaleMinor: toMinor(o.cost),
        currency: o.cost.currency,
        hotspot: false,
        topUp: false,
        kycRequired: false,
        raw: o as object,
        syncedAt: new Date(),
      };
      const sp = await db.supplierPlan.upsert({
        where: { supplierId_externalId: { supplierId: ZENDIT_SUPPLIER_ID, externalId: o.offerId } },
        update: { ...data, coverages: { deleteMany: {}, create: coverages } },
        create: { supplierId: ZENDIT_SUPPLIER_ID, externalId: o.offerId, ...data, coverages: { create: coverages } },
      });
      const id = retailIdFor(o.offerId);
      kept.add(id);
      const retail = { destinationId: d.id, supplierPlanId: sp.id, priceMinor: toMinor(o.price), currency: o.price.currency, active: true, source: "SUPPLIER" as const, sortOrder: i };
      await db.retailPlan.upsert({ where: { id }, update: retail, create: { id, ...retail } });
      stats.plans++;
    }
    // Real offers replace the development fixtures for this destination.
    await db.retailPlan.updateMany({ where: { destinationId: d.id, source: "DEV_FIXTURE", active: true }, data: { active: false } });
  }
  // Offers Zendit no longer sells stop being shown (kept for order history).
  await db.retailPlan.updateMany({ where: { id: { startsWith: "zendit-", notIn: [...kept] }, active: true, ...(opts.only ? { destinationId: { in: opts.only } } : {}) }, data: { active: false } });
  return { ...stats, skippedCountryCodes: [...stats.skippedCountryCodes].sort() };
}
