// Builds packages/geospatial/data/countries.json from Natural Earth (via world-atlas, public domain)
// and i18n-iso-countries (MIT) names. Geography only — no commercial coverage here.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { feature, mergeArcs } from "topojson-client";
import { geoCentroid, geoBounds, geoArea } from "d3-geo";
import countries from "i18n-iso-countries";

const require = createRequire(import.meta.url);
const LANGS = ["en", "fr", "es", "de", "ar", "pt", "it"];
for (const l of LANGS) countries.registerLocale(require(`i18n-iso-countries/langs/${l}.json`));

const topoPath = require.resolve("world-atlas/countries-50m.json");
const topo = JSON.parse(readFileSync(topoPath, "utf8"));

// Product decision (Badr, 2026-11-25): Morocco is shown with its Sahara provinces as one country.
// Natural Earth ships "W. Sahara" (numeric 732) as a separate polygon; merge it into Morocco (504)
// so there is no internal border, no separate hover/pick target and no separate search entry.
{
  const geoms = topo.objects.countries.geometries;
  const ma = geoms.find((g) => g.id === "504");
  const eh = geoms.find((g) => g.id === "732");
  if (!ma || !eh) throw new Error("Morocco / W. Sahara geometry not found in world-atlas");
  const merged = mergeArcs(topo, [ma, eh]);
  ma.type = merged.type; ma.arcs = merged.arcs;
  topo.objects.countries.geometries = geoms.filter((g) => g !== eh);
}
const fc = feature(topo, topo.objects.countries);

// Natural Earth entities without an ISO numeric code in world-atlas.
const NAME_FALLBACK = { Kosovo: "XK", "N. Cyprus": null, Somaliland: null, "Indian Ocean Ter.": null, "Ashmore and Cartier Is.": null, "Siachen Glacier": null };
const XK_NAMES = { en: "Kosovo", fr: "Kosovo", es: "Kosovo", de: "Kosovo", ar: "كوسوفو", pt: "Kosovo", it: "Kosovo" };

const out = [];
fc.features.forEach((f, i) => {
  const numeric = f.id ?? null;
  let iso2 = numeric ? countries.numericToAlpha2(numeric) : undefined;
  if (!iso2 && f.properties.name in NAME_FALLBACK) iso2 = NAME_FALLBACK[f.properties.name] ?? undefined;
  const names = {};
  for (const l of LANGS) names[l] = iso2 === "XK" ? XK_NAMES[l] : (iso2 && countries.getName(iso2, l, { select: "official" }) && countries.getName(iso2, l)) || f.properties.name;
  const aliases = iso2 && iso2 !== "XK" ? (countries.getNames("en", { select: "all" })[iso2] ?? []) : [];
  const [lng, lat] = geoCentroid(f);
  const [[w, s], [e, n]] = geoBounds(f);
  const areaSr = geoArea(f); // steradians
  out.push({
    index: i + 1, // id used in the GPU id-map (0 = ocean)
    iso2: iso2 ?? null,
    iso3: iso2 && iso2 !== "XK" ? countries.alpha2ToAlpha3(iso2) : iso2 === "XK" ? "XKX" : null,
    numeric,
    neName: f.properties.name,
    names,
    aliases: aliases.filter((a) => a !== names.en),
    centroid: [round(lng), round(lat)],
    bbox: [round(w), round(s), round(e), round(n)],
    areaKm2: Math.round(areaSr * 6371 * 6371),
    small: areaSr * 6371 * 6371 < 15000,
  });
});
function round(v) { return Math.round(v * 1000) / 1000; }

mkdirSync(new URL("../data/", import.meta.url), { recursive: true });
// Territories that Natural Earth folds into another country (no shape on the globe) but that the price list sells
// on their own: listed after the shapes, so their index never points at a TopoJSON feature.
for (const t of JSON.parse(readFileSync(new URL("../data/territories.json", import.meta.url), "utf8"))) out.push({ index: out.length + 1, ...t });
writeFileSync(new URL("../data/countries.json", import.meta.url), JSON.stringify(out));
writeFileSync(new URL("../data/countries-50m.topo.json", import.meta.url), JSON.stringify(topo));
const missing = out.filter((c) => !c.iso2).map((c) => c.neName);
console.log(`countries: ${out.length}, without ISO: ${missing.length} (${missing.join(", ")})`);
