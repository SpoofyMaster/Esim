// How Travel Guides fit into the site: which addresses exist, internal-link rules (SEO mission T13), the keyword
// map (content/keyword-map.csv, from the editorial map, documentation/seo/10) and the quality-check context (T14).
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { COUNTRIES } from "@bleusim/geospatial";
import { priceList } from "@bleusim/catalog";
import { slugOf } from "../slug";
import { CONTENT_DIR, visibleDocs, allDocs, urlOf, type Doc } from "./load";
import type { CheckContext } from "./checks";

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
  if (path.startsWith("/travel-guides/")) return path === "/travel-guides/" || ["esim", "roaming", "tips"].some((c) => path === `/travel-guides/${c}/`) || visibleDocs().some((d) => d.url === path);
  return ["/", "/destinations/", "/explore/", "/about/", "/editorial-policy/", "/how-we-test/", "/how-we-test/results/", "/privacy/", "/terms/", "/cookies/"].includes(path) || path.startsWith("/about/authors/");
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
  for (const d of pool) bump(d.url, "/travel-guides/");
  return count;
}

export const checkContext = (now = new Date()): CheckContext => ({ now, reservedKeywords: reservedKeywords(), inbound: inboundLinks(allDocs()) });
export { urlOf };
