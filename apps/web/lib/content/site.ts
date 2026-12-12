// How Travel Guides fit into the site: which addresses exist, internal-link rules (SEO mission T13), the keyword
// map (content/keyword-map.csv, from the editorial map, documentation/seo/10) and the quality-check context (T14).
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { COUNTRIES } from "@bleusim/geospatial";
import { priceList } from "@bleusim/catalog";
import { slugOf } from "../slug";
import { CONTENT_DIR, visibleDocs, allDocs, urlOf, type Doc } from "./load";
import type { CheckContext } from "./checks";
import { THEMES, THEME_NAMES, type Theme } from "./schema";


export interface MapRow { code: string; type: string; title: string; url: string; primary_keyword: string; secondary_keywords: string; priority: string; wave: string; market: string; links_to: string; notes: string }

/** content/keyword-map.csv: one row per page of the editorial map. */
export function keywordMap(): MapRow[] {
  const f = join(CONTENT_DIR, "keyword-map.csv");
  if (!existsSync(f)) return [];
  const [head, ...lines] = readFileSync(f, "utf8").trim().split(/\r?\n/);
  const cols = parseCsvLine(head!);
  return lines.map((l) => Object.fromEntries(parseCsvLine(l).map((v, i) => [cols[i]!, v])) as unknown as MapRow);
}
function parseCsvLine(line: string) {
  const out: string[] = []; let cur = ""; let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true; else if (ch === ",") { out.push(cur); cur = ""; } else cur += ch;
  }
  out.push(cur);
  return out;
}

/** Sales pages that exist (/esim/<country>/ for every country with plans), by country slug. */
export const salesSlugs = new Set(priceList.destinations.filter((d) => d.kind === "country").map((d) => COUNTRIES.find((c) => c.iso2 === d.code)).filter(Boolean).map((c) => slugOf(c!)));

/** Addresses that exist on the built site, for internal links (a link to anything else is not rendered). */
export function pageExists(href: string) {
  const path = href.split(/[?#]/)[0]!.replace(/\/?$/, "/");
  if (/^\/esim\/([a-z0-9-]+)\/$/.test(path)) return salesSlugs.has(path.split("/")[2]!) || path === "/esim/global/";
  if (path.startsWith("/esim/region/")) return true;
  if (path.startsWith("/blog/")) return path === "/blog/" || path === "/blog/roaming/uk-roaming-costs/" || ["esim", "roaming", "tips"].some((c) => path === `/blog/${c}/`) || visibleDocs().some((d) => d.url === path);
  return ["/", "/destinations/", "/explore/", "/about/", "/editorial-policy/", "/how-we-test/", "/how-we-test/results/", "/privacy/", "/terms/", "/cookies/", "/support/"].includes(path) || path.startsWith("/about/authors/");
}

/** Keywords that belong to the sales pages ("esim turkey" and "turkey esim" are the same search): no article may target them. */
export function reservedKeywords(): Map<string, string> {
  const m = new Map<string, string>();
  for (const s of salesSlugs) { const n = s.replace(/-/g, " "); m.set(`esim ${n}`, `/esim/${s}/`); m.set(`${n} esim`, `/esim/${s}/`); }
  for (const r of keywordMap()) if (r.type === "sales" && r.primary_keyword) for (const k of [r.primary_keyword, ...r.secondary_keywords.split(";")]) if (k.trim()) m.set(k.trim().toLowerCase(), r.url);
  return m;
}

/** Internal links written in an article's text. */
export const linksIn = (d: Doc) => [...d.body.matchAll(/\]\((\/[^)\s#?]*)/g)].map((m) => m[1]!.replace(/\/?$/, "/"));

/** Up to 3 related articles: relatedSlugs first, then the country's P1 articles (never another country's). */
export function relatedDocs(d: Doc, pool = visibleDocs()): Doc[] {
  const same = pool.filter((x) => x !== d && x.fm.type === "article" && (d.fm.country ? x.fm.country === d.fm.country : x.fm.category === d.fm.category));
  const named = d.fm.relatedSlugs.map((s) => pool.find((x) => x.fm.slug === s && x !== d)).filter((x): x is Doc => !!x);
  const fill = same.filter((x) => !named.includes(x)).sort((a, b) => a.fm.priority.localeCompare(b.fm.priority) || b.fm.dateModified.localeCompare(a.fm.dateModified));
  return [...named, ...fill].slice(0, 3);
}

/** "Travel tips for <country>" on a sales page: the editorial map's three picks, else the country's P1 articles. */
const TRAVEL_TIPS: Record<string, string[]> = {
  turkey: ["best-esim-for-turkey", "turkey-travel-tips", "istanbulkart"],
  morocco: ["best-esim-for-morocco", "morocco-travel-tips", "agafay-desert-sahara-tours"],
  egypt: ["best-esim-for-egypt", "hurghada", "egypt-visa"],
  japan: ["best-esim-for-japan", "japan-esim-vs-pocket-wifi", "japan-esim-with-phone-number"],
  china: ["best-esim-for-china", "does-whatsapp-work-in-china", "what-works-in-china"],
};
export function travelTips(country: string): Doc[] {
  const pool = visibleDocs().filter((d) => d.fm.country === country && d.fm.type === "article");
  const picks = (TRAVEL_TIPS[country] ?? []).map((s) => pool.find((d) => d.fm.slug === s)).filter((x): x is Doc => !!x);
  const rest = pool.filter((d) => !picks.includes(d) && d.fm.priority === "P1");
  return [...picks, ...rest].slice(0, 3);
}
export const pillarOf = (country: string) => visibleDocs().find((d) => d.fm.type === "pillar" && d.fm.country === country) ?? null;

/** Inbound links per address: links written in articles, plus the ones the templates add (pillar lists, related
 * articles, travel tips on sales pages). */
export function inboundLinks(pool = visibleDocs()): Map<string, number> {
  const count = new Map<string, number>(pool.map((d) => [d.url, 0]));
  const bump = (u: string, from: string) => { if (u !== from && count.has(u)) count.set(u, count.get(u)! + 1); };
  for (const d of pool) {
    for (const u of new Set(linksIn(d))) bump(u, d.url);
    for (const r of relatedDocs(d, pool)) bump(r.url, d.url);
    if (d.fm.type === "pillar") for (const x of pool) if (x.fm.country === d.fm.country && x !== d) bump(x.url, d.url);
  }
  for (const s of salesSlugs) for (const t of travelTips(s)) bump(t.url, `/esim/${s}/`);
  // Section pages and the magazine home list every article.
  for (const d of pool) bump(d.url, "/blog/");
  return count;
}

export const checkContext = (now = new Date()): CheckContext => ({ now, reservedKeywords: reservedKeywords(), inbound: inboundLinks(allDocs()) });
export { urlOf };

// ---- Country groups (brief 14: choose a country, then a theme) ----
/** Countries in the order of the publication waves (documentation/seo/10), then any other. */
export const COUNTRY_ORDER = ["turkey", "morocco", "egypt", "japan", "china"];
const mapCodes = () => new Set(keywordMap().filter((r) => r.type !== "sales").map((r) => r.code));
const mapRank = () => new Map(keywordMap().map((r, i) => [r.code, i]));
/** In the editorial map (document 10). Articles outside it stay online but are never promoted (brief 14, §8). */
export const inEditorialMap = (d: Doc) => !!d.fm.code && mapCodes().has(d.fm.code);
/** Countries whose country page (pillar) is published, in wave order. */
export function publishedCountries(): string[] {
  const have = visibleDocs().filter((d) => d.fm.type === "pillar").map((d) => d.fm.country!);
  return [...COUNTRY_ORDER.filter((c) => have.includes(c)), ...have.filter((c) => !COUNTRY_ORDER.includes(c)).sort()];
}
/** A country's articles (roaming articles about it included), by theme: P1 first, then the editorial map's order. */
export function countryGuides(country: string): { theme: Theme; name: string; docs: Doc[] }[] {
  const rank = mapRank();
  const docs = visibleDocs().filter((d) => d.fm.country === country && d.fm.type === "article" && inEditorialMap(d));
  return THEMES.map((theme) => ({
    theme, name: THEME_NAMES[theme],
    docs: docs.filter((d) => (d.fm.theme ?? "connected") === theme)
      .sort((a, b) => a.fm.priority.localeCompare(b.fm.priority) || (rank.get(a.fm.code!) ?? 999) - (rank.get(b.fm.code!) ?? 999)),
  })).filter((g) => g.docs.length > 0);
}
export const countryGuideCount = (country: string) => countryGuides(country).reduce((n, g) => n + g.docs.length, 0);
/** Same theme first, then the rest of the country (brief 14, B4). */
export function moreCountryGuides(d: Doc, n = 3): Doc[] {
  const all = countryGuides(d.fm.country!).flatMap((g) => g.docs).filter((x) => x !== d);
  return [...all.filter((x) => x.fm.theme === d.fm.theme), ...all.filter((x) => x.fm.theme !== d.fm.theme)].slice(0, n);
}

/** content/coverage.csv (brief 14, B8): one row per country article of the editorial map, with what is live. */
export function coverageCsv(): string {
  const docs = allDocs();
  const inbound = inboundLinks(visibleDocs());
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const rows = keywordMap().filter((r) => r.type !== "sales").map((r) => {
    const d = docs.find((x) => x.fm.code === r.code);
    const country = d?.fm.country ?? (/^(TR|MA|EG|JP|CN)-/.test(r.code) ? ({ TR: "turkey", MA: "morocco", EG: "egypt", JP: "japan", CN: "china" } as Record<string, string>)[r.code.slice(0, 2)]! : "");
    return [r.code, country, d?.fm.title ?? r.title, d?.fm.theme ?? "", d?.fm.priority ?? r.priority, d?.fm.status ?? "planned", d?.fm.status === "published" ? d.fm.datePublished : "", d?.fm.status === "published" ? String(inbound.get(d.url) ?? 0) : "", d?.url ?? r.url];
  });
  return [["code", "country", "title", "theme", "priority", "status", "published", "inbound_links", "url"], ...rows].map((r) => r.map(esc).join(",")).join("\n") + "\n";
}
