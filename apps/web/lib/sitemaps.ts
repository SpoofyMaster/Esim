// Sitemaps by section (SEO mission T7): sitemap.xml is an index of sitemap-esim.xml (sales pages),
// sitemap-guides.xml (Travel Guides) and sitemap-pages.xml (home, about, policies...). Only indexable language
// versions are listed (T4). lastmod is the real date the content last changed, never the build date: the date of
// the last commit touching the page's content source (price list, dictionary, article), or the article's
// dateModified. Rebuilding without a content change gives the same dates.
import { execFileSync } from "node:child_process";
import { COUNTRIES, REGIONS, LOCALES } from "@bleusim/geospatial";
import { priceList } from "@bleusim/catalog";
import { slugOf } from "./slug";
import { localePath } from "./i18n";
import { absolute, languageIndexable } from "./seo";
import { publishedDocs } from "./content/load";
import { dataFile } from "./content/pages";

export interface Entry { url: string; lastmod: string | null }

const dateCache = new Map<string, string | null>();
/** Date (YYYY-MM-DD) of the last commit that touched these files; null outside a git checkout. */
export function lastChanged(...paths: string[]): string | null {
  const key = paths.join("|");
  if (dateCache.has(key)) return dateCache.get(key)!;
  let d: string | null = null;
  try { d = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...paths], { cwd: process.cwd(), encoding: "utf8" }).trim() || null; } catch { d = null; }
  dateCache.set(key, d);
  return d;
}
const max = (...ds: (string | null)[]) => ds.filter((x): x is string => !!x).sort().at(-1) ?? null;

/** Every indexable language version of a page. */
const versions = (path: string, lastmod: string | null): Entry[] =>
  LOCALES.filter((l) => languageIndexable(l, path)).map((l) => ({ url: absolute(localePath(l, path)), lastmod }));

const PRICES = "../../packages/catalog/src/price-list.json";
const DICTS = "lib/i18n/dict";
export function esimEntries(): Entry[] {
  const date = max(lastChanged(PRICES), lastChanged("components/DestinationPage.tsx", "components/PlanPicker.tsx", DICTS));
  const countries = priceList.destinations.filter((d) => d.kind === "country").map((d) => COUNTRIES.find((c) => c.iso2 === d.code)).filter(Boolean);
  const regions = REGIONS.filter((r) => priceList.destinations.some((d) => d.kind === "bundle" && d.region === r.id));
  return [
    ...countries.flatMap((c) => versions(`/esim/${slugOf(c!)}/`, date)),
    ...regions.flatMap((r) => versions(`/esim/region/${r.id}/`, date)),
    ...versions("/esim/global/", date),
  ];
}
export function guideEntries(): Entry[] {
  const docs = publishedDocs();
  const newest = max(...docs.map((d) => d.fm.dateModified));
  const out: Entry[] = docs.map((d) => ({ url: absolute(d.url), lastmod: d.fm.dateModified }));
  if (docs.length) out.unshift({ url: absolute("/travel-guides/"), lastmod: newest });
  for (const s of ["esim", "roaming", "tips"]) {
    const inS = docs.filter((d) => d.fm.category === s);
    if (inS.length) out.push({ url: absolute(`/travel-guides/${s}/`), lastmod: max(...inS.map((d) => d.fm.dateModified)) });
  }
  const roaming = dataFile("uk-roaming-costs");
  if (roaming.published) out.push({ url: absolute("/travel-guides/roaming/uk-roaming-costs/"), lastmod: roaming.updated });
  return out;
}
export function pageEntries(): Entry[] {
  const p = (path: string, ...files: string[]) => versions(path, lastChanged(...files));
  const tests = dataFile("field-tests");
  return [
    ...p("/", "components/home", DICTS, PRICES),
    ...p("/destinations/", "app/[lang]/destinations", PRICES),
    ...p("/explore/", "app/[lang]/explore", "components/Explorer.tsx"),
    ...p("/support/", "app/[lang]/support", DICTS), ...p("/privacy/", "lib/legal.ts"), ...p("/terms/", "lib/legal.ts"), ...p("/cookies/", "lib/legal.ts"),
    // English-only trust pages (T12).
    { url: absolute("/about/"), lastmod: lastChanged("app/[lang]/about/page.tsx", "lib/brand.ts") },
    { url: absolute("/editorial-policy/"), lastmod: lastChanged("app/[lang]/editorial-policy") },
    { url: absolute("/how-we-test/"), lastmod: lastChanged("app/[lang]/how-we-test/page.tsx") },
    ...(tests.published ? [{ url: absolute("/how-we-test/results/"), lastmod: tests.updated }] : []),
  ];
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
export function urlset(entries: Entry[]) {
  const body = entries.map((e) => `  <url><loc>${esc(e.url)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}</url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}
export function sitemapIndex() {
  const parts: [string, Entry[]][] = [["sitemap-esim.xml", esimEntries()], ["sitemap-guides.xml", guideEntries()], ["sitemap-pages.xml", pageEntries()]];
  const body = parts.filter(([, es]) => es.length).map(([f, es]) => { const lm = max(...es.map((e) => e.lastmod)); return `  <sitemap><loc>${absolute(`/${f}`)}</loc>${lm ? `<lastmod>${lm}</lastmod>` : ""}</sitemap>`; }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}
export const xml = (body: string) => new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
