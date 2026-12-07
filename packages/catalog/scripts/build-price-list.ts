// Turns the rows of the validated price workbook (data/price-list.source.json, written by xlsx_to_json.py) into
// src/price-list.json, the ONE source of BleuSIM prices for the website, the app (through the API) and JSON-LD.
// Nothing is invented: every price, operator, speed rule and data-exit country comes from the workbook.
// Run: pnpm --filter @bleusim/catalog build:prices
import { readFileSync, writeFileSync } from "node:fs";
import { COUNTRIES } from "@bleusim/geospatial";

type Row = Record<string, string | number | null>;
const src = JSON.parse(readFileSync(new URL("../data/price-list.source.json", import.meta.url), "utf8")) as { workbook: string; offers: Row[]; supplierMapping: Row[] };

const GEO = new Set(COUNTRIES.flatMap((c) => (c.iso2 ? [c.iso2] : [])));
const byName = new Map<string, string>();
for (const c of COUNTRIES) if (c.iso2) for (const n of [c.names.en, c.neName, ...c.aliases]) byName.set(n.toLowerCase(), c.iso2);
// Supplier spellings that Natural Earth names differently, and places it merges into another country.
const NAME_FIX: Record<string, string> = {
  reunion: "RE", martinique: "MQ", guadeloupe: "GP", "saint barthelemy": "BL", "french saint martin": "MF", "china mainland": "CN",
  "virgin islands- british": "VG", "french guiana": "GF", "netherlands antilles": "BQ", gibraltar: "GI", "vatican city": "VA",
};
const isoOf = (name: string) => NAME_FIX[name.trim().toLowerCase()] ?? byName.get(name.trim().toLowerCase()) ?? null;

// Data exit ("Pays de sortie des données"): French names in the workbook → ISO codes ("EU" = the supplier says "Europe").
const EXIT: Record<string, string> = {
  "Royaume-Uni": "GB", Singapour: "SG", France: "FR", "Pays-Bas": "NL", "États-Unis": "US", Belgique: "BE", Europe: "EU",
  Norvège: "NO", "Hong Kong": "HK", Japon: "JP", Malaisie: "MY", Vietnam: "VN", Israël: "IL", Autriche: "AT", Pologne: "PL", Allemagne: "DE",
};
const exitOf = (s: string) => s.split("/").map((x) => { const k = x.trim(); const v = EXIT[k]; if (!v) throw new Error(`Unknown data-exit country "${k}"`); return v; });

const TECH = new Set(["3G", "4G", "5G"]);
const techsOf = (s: string) => (s.match(/[345]G/g) ?? []).filter((t) => TECH.has(t));

/** "Orange Maroc (5G), IAM (4G)" · "Roshan [4G]" · "Turkcell, Vodafone" → operators of one country. */
function countryOperators(iso2: string, s: string) {
  return s.split(/,\s*(?![^([]*[)\]])/).map((part) => {
    const m = /^(.*?)\s*[([]([^)\]]*)[)\]]\s*$/.exec(part.trim());
    const name = (m ? m[1]! : part).trim();
    const tech = m ? techsOf(m[2]!) : [];
    // No generation given for this operator: leave it empty (the plan's own technologies are shown instead).
    return { iso2, operator: name, tech };
  }).filter((o) => o.operator);
}
/** "Kenya (Airtel 5G), Mauritius (my.t 4G, Emtel 5G)" → operators per country. */
function bundleOperators(s: string, unknown: Set<string>) {
  const out: { iso2: string; operator: string; tech: string[] }[] = [];
  for (const m of s.matchAll(/([^,(]+?)\s*\(([^)]*)\)/g)) {
    const iso2 = isoOf(m[1]!);
    if (!iso2) { if (m[1]!.trim()) unknown.add(m[1]!.trim()); continue; }
    for (const op of m[2]!.split(",")) {
      const t = op.trim(); const tech = techsOf(t);
      out.push({ iso2, operator: t.replace(/\s*[345]G\b/g, "").trim(), tech });
    }
  }
  return out;
}

/** Speed rule shown next to every unlimited plan (never "unlimited" alone). */
function usageOf(rule: string) {
  const total = /^Données totales utilisables pendant (\d+) jours$/.exec(rule);
  if (total) return { kind: "total" as const };
  const daily = /^(\d+) Go par jour à pleine vitesse, puis (\d+) (kbit|Mbit)\/s$/.exec(rule);
  if (daily) return { kind: "daily" as const, fullSpeedGbPerDay: Number(daily[1]), thenKbps: Number(daily[2]) * (daily[3] === "Mbit" ? 1000 : 1) };
  throw new Error(`Unknown usage rule "${rule}"`);
}
const STATUS = (s: string) => s.startsWith("Validé") ? "validated" as const : s.startsWith("Nouveau") ? "new_to_validate" as const : "calculated_to_validate" as const;

// Which of the shop's 7 regions (or Global) a multi-country bundle is listed under.
const BUNDLE_REGION: Record<string, string> = {
  "EU-30": "europe", "EU-33": "europe", "EU-35": "europe", "EU-42": "europe", "EU-43": "europe", "EU-7": "europe", "BI-2": "europe", "IESI-2": "europe",
  "AS-12": "asia", "AS-14": "asia", "AS-20": "asia", "AS-21": "asia", "AS-7": "asia", "AS-5": "asia", "CA-4": "asia", "CN-3": "asia", "CNJPKR-3": "asia",
  "JPKR-2": "asia", "SAS-6": "asia", "SEA-8": "asia", "SGMY-2": "asia", "SGMYTH-3": "asia", "SGMYVNTHID-5": "asia",
  "AF-21": "africa", "AF-29": "africa",
  "ME-12": "middle-east", "ME-13": "middle-east", "ME-5": "middle-east", "ME-6": "middle-east", "SAAEQAKWOMBH-6": "middle-east",
  "NA-3": "north-america", "USCA-2": "north-america",
  "SA-18": "latin-america", "SA-6": "latin-america", "CB-25": "latin-america",
  "OCE-8": "oceania", "AUNZ-2": "oceania",
  "GL-120": "global", "GL-139": "global", "AUKUS-3": "global",
};
// Held back until PATRIS decides (workbook, Exceptions D: data exits through Israel).
const HELD: Record<string, string> = Object.fromEntries(["IL", "KE", "LS", "PA", "PF", "FO"].map((c) => [c, "Data exits through Israel: waiting for PATRIS's decision (workbook, Exceptions D)"]));

const mapping = new Map(src.supplierMapping.map((m) => [m["Référence BleuSIM (SKU)"] as string, m]));
const unknown = new Set<string>();
const dests = new Map<string, any>();
const skipped = { notPublished: 0, held: 0, noGeography: new Set<string>() };

for (const r of src.offers) {
  const code = String(r["Code"]); const kind = r["Type"] === "Région" ? "bundle" : "country";
  if (r["À publier"] !== "Oui") { skipped.notPublished++; continue; }
  if (kind === "country" && !GEO.has(code)) { skipped.noGeography.add(code); continue; }
  if (HELD[code]) { skipped.held++; continue; }
  const planTech = techsOf(String(r["Technologies"]));
  const operators = kind === "country" ? countryOperators(code, String(r["Opérateurs"])) : bundleOperators(String(r["Opérateurs"]), unknown);
  const coverage = kind === "country" ? [code] : [...new Set(operators.map((o) => o.iso2))];
  const data = String(r["Données"]);
  const sku = String(r["Référence BleuSIM (SKU)"]);
  const sm = mapping.get(sku);
  const plan = {
    id: sku,
    level: String(r["Niveau"]),
    dataGb: data.startsWith("Illimité") ? null : Number(data.replace(/\D+/g, "")),
    validityDays: Number(r["Durée (jours)"]),
    price: { amount: Number(r["Prix TTC (USD)"]), currency: "USD" },
    featured: r["Offre mise en avant"] === "Oui",
    usage: usageOf(String(r["Règle d'usage à afficher"])),
    networks: operators,
    tech: planTech,
    dataExit: exitOf(String(r["Pays de sortie des données"])),
    priceStatus: STATUS(String(r["Statut du prix"])),
    order: Number(r["Ordre d'affichage"]),
    _supplier: sm ? { id: "esimaccess", slug: sm["Code produit eSIM Access (slug)"], productId: sm["Identifiant produit"], quantity: Number(sm["Quantité à commander"] ?? 1), note: sm["Remarque"] ?? null } : null,
  };
  const d = dests.get(code) ?? { code, kind, nameFr: String(r["Destination"]), launch: r["Priorité"] === "Lancement", region: kind === "bundle" ? BUNDLE_REGION[code] : undefined, coverage, plans: [] as unknown[] };
  if (kind === "bundle" && !d.region) throw new Error(`Bundle ${code} has no region`);
  d.plans.push(plan);
  dests.set(code, d);
}
if (unknown.size) console.warn("Unrecognised country names in bundle coverage (left out):", [...unknown]);
// Networks are usually the same for every plan of a destination: kept once per destination (smaller file for the
// website), and only on a plan whose networks differ (e.g. Thailand's unlimited plans add AIS).
for (const d of dests.values()) {
  d.plans.sort((a: any, b: any) => a.order - b.order);
  const count = new Map<string, number>();
  for (const p of d.plans) { const k = JSON.stringify(p.networks); count.set(k, (count.get(k) ?? 0) + 1); }
  const common = [...count.entries()].sort((a, b) => b[1] - a[1])[0]![0];
  d.networks = JSON.parse(common);
  for (const p of d.plans) if (JSON.stringify(p.networks) === common) delete p.networks;
}

// Supplier product codes go to their own file: only the API needs them, the website never ships them.
const supplierMap: Record<string, unknown> = {};
for (const d of dests.values()) for (const p of d.plans) { if (p._supplier) supplierMap[p.id] = p._supplier; delete p._supplier; }
writeFileSync(new URL("../src/price-list.supplier.json", import.meta.url), JSON.stringify(supplierMap));
const out = { source: src.workbook, generatedFrom: "data/price-list.source.json", currency: "USD", taxIncluded: true, destinations: [...dests.values()] };
writeFileSync(new URL("../src/price-list.json", import.meta.url), JSON.stringify(out));
const plans = out.destinations.reduce((n, d) => n + d.plans.length, 0);
console.log(`${out.destinations.filter((d) => d.kind === "country").length} countries + ${out.destinations.filter((d) => d.kind === "bundle").length} multi-country bundles, ${plans} plans.`,
  `Skipped: ${skipped.notPublished} not for publication (> $60), ${skipped.held} held (Israel exit), no map shape for ${[...skipped.noGeography].join(" ")}.`);
