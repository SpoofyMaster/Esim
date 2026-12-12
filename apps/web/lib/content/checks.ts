// Quality checks on every article (SEO mission T14). An ERROR blocks publication (the build fails when a
// published article has one); a WARNING is listed in the report (npm run content:check).
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { wordCount, urlOf, type Doc } from "./load";

export type Level = "error" | "warning";
export interface Finding { file: string; level: Level; rule: string; message: string }

/** Expressions that are never written (T17 list). "unlimited" alone is checked apart: it needs its usage rule. */
export const FORBIDDEN = [
  "bypass censorship", "unblock", "get around the great firewall", "great firewall bypass",
  "guaranteed coverage", "guaranteed", "works everywhere", "the cheapest", "the fastest",
];
const MAX_FACTS_AGE_DAYS = 120;
const DAY = 86_400_000;

export interface CheckContext {
  now: Date;
  /** Keywords owned by other pages (sales pages: "esim turkey", "turkey esim"...), keyword → page. */
  reservedKeywords: Map<string, string>;
  /** Inbound internal links per address (from the links report), when known. */
  inbound?: Map<string, number>;
}

/** Visible text of the article: body without code, link targets and HTML tags. */
const prose = (md: string) => md.replace(/```[\s\S]*?```/g, " ").replace(/<PlanPrice[^>]*\/>/g, " ").replace(/\]\([^)]*\)/g, "]").replace(/<[^>]+>/g, " ");

export function checkDocs(docs: Doc[], ctx: CheckContext): Finding[] {
  const out: Finding[] = [];
  const add = (d: Doc, level: Level, rule: string, message: string) => out.push({ file: d.file, level, rule, message });
  const keywordOwner = new Map<string, string>(ctx.reservedKeywords);

  for (const d of docs) {
    const { fm, body } = d;
    const text = prose(body);
    const everything = [fm.title, fm.metaDescription, fm.answer, ...fm.faq.flatMap((f) => [f.q, f.a]), ...fm.keyFacts.map((k) => k.value), text].join("\n");

    // Short answer: 40 to 70 words, with at least one figure.
    const aw = wordCount(fm.answer);
    if (aw < 40 || aw > 70) add(d, "error", "answer-length", `answer has ${aw} words (40 to 70 required)`);
    if (!/\d/.test(fm.answer)) add(d, "error", "answer-figure", "answer contains no figure");

    // Sources: at least 2, each dated; every keyFact and [n] citation points to a listed source.
    if (fm.sources.length < 2) add(d, "error", "sources", `${fm.sources.length} source(s), at least 2 required`);
    const ids = new Set(fm.sources.map((s) => s.id));
    for (const k of fm.keyFacts) if (!ids.has(k.source)) add(d, "error", "sources", `key fact "${k.label}" cites source ${k.source}, which is not listed`);
    for (const m of body.matchAll(/\[(\d+)\](?!\()/g)) if (!ids.has(Number(m[1]))) add(d, "error", "sources", `the text cites [${m[1]}], which is not in sources`);

    // Facts verified within 120 days.
    const age = Math.floor((ctx.now.getTime() - Date.parse(fm.factsVerifiedAt)) / DAY);
    if (age > MAX_FACTS_AGE_DAYS) add(d, "error", "facts-age", `facts verified ${age} days ago (${fm.factsVerifiedAt}); 120 days at most`);

    // Leftover markers.
    if (/\[VERIFY|\bTODO\b/.test(everything + JSON.stringify(fm))) add(d, "error", "markers", "[VERIFY or TODO markers are still in the article");

    // Prices written by hand: allowed only when the same line cites a source ([n]), e.g. an operator's tariff.
    // BleuSIM prices always come from <PlanPrice />.
    for (const line of [fm.answer, ...text.split("\n"), ...fm.faq.map((f) => f.a)]) {
      if (/[$£€]\s?\d|\d\s?(?:€|EUR|USD|GBP)\b/.test(line) && !/\[\d+\]/.test(line)) {
        add(d, "error", "hard-coded-price", `price written in the text without a source: "${line.trim().slice(0, 80)}"`);
      }
    }
    for (const k of fm.keyFacts) {
      if (/[$£€]\s?\d/.test(k.value) && !k.source) add(d, "error", "hard-coded-price", `key fact "${k.label}" has a price without a source`);
    }

    // "tested" only after a real field test.
    if (/\btest(ed|s)?\b/i.test(fm.title) && !fm.fieldTest.done) add(d, "error", "tested-title", `the title says "tested" but fieldTest.done is false`);

    // Forbidden expressions.
    const lower = everything.toLowerCase();
    for (const f of FORBIDDEN) if (new RegExp(`\\b${f.replace(/ /g, "\\s+")}\\b`).test(lower)) add(d, "error", "forbidden", `forbidden expression "${f}"`);
    for (const para of everything.split(/\n\s*\n/)) {
      if (/\bunlimited\b/i.test(para) && !/(full[- ]speed|per day|a day|\/day|fair[- ]use|speed (?:is )?(?:reduced|limited|drops)|throttl|kbps|mbps)/i.test(para)) {
        add(d, "error", "unlimited-rule", `"unlimited" without its usage rule: "${para.trim().slice(0, 80)}"`);
      }
    }

    // One page per keyword (cannibalisation), sales pages included.
    const owner = keywordOwner.get(fm.primaryKeyword);
    if (owner && owner !== d.url) add(d, "error", "cannibalisation", `primaryKeyword "${fm.primaryKeyword}" already belongs to ${owner}`);
    else keywordOwner.set(fm.primaryKeyword, d.url);

    // Images: at least one, each with alt, credit and licence; the file exists and weighs under 300 KB (B6).
    if (!fm.images.length) add(d, "error", "images", "no image (images: file, alt, credit, license)");
    for (const im of fm.images) {
      const f = join(process.cwd(), "public", im.file);
      if (!existsSync(f)) add(d, "error", "images", `image file not found: ${im.file}`);
      else if (statSync(f).size > 300 * 1024) add(d, "error", "images", `${im.file} weighs ${Math.round(statSync(f).size / 1024)} KB (300 KB at most)`);
    }
    for (const h of fm.highlights) if (!ids.has(h.source)) add(d, "error", "sources", `highlight "${h.label}" cites source ${h.source}, which is not listed`);

    // Country articles are filed in a theme of the country page (brief 14, B1).
    if (fm.country && fm.type === "article" && !fm.theme) add(d, "error", "theme", `country article without theme (connected, plan, ground or places)`);

    // Country articles link to their pillar in the first 150 words.
    if (fm.category === "destinations" && fm.type === "article") {
      const pillar = urlOf({ type: "pillar", category: "destinations", country: fm.country, slug: fm.country! });
      const first = body.split(/\s+/).slice(0, 150).join(" ");
      if (!first.includes(`](${pillar})`) && !first.includes(`](${pillar.slice(0, -1)})`)) add(d, "error", "pillar-link", `no link to the pillar ${pillar} in the first 150 words`);
    }

    // Warnings.
    if (fm.faq.length < 3 || fm.faq.length > 6) add(d, "warning", "faq-count", `${fm.faq.length} FAQ questions (3 to 6 advised)`);
    if (fm.title.length > 60) add(d, "warning", "title-length", `title is ${fm.title.length} characters (60 at most advised)`);
    if (fm.metaDescription.length < 140 || fm.metaDescription.length > 155) add(d, "warning", "meta-length", `meta description is ${fm.metaDescription.length} characters (140 to 155)`);
    const inbound = ctx.inbound?.get(d.url);
    if (inbound !== undefined && inbound < 3) add(d, "warning", "inbound-links", `${inbound} internal link(s) point here (3 at least)`);
  }
  // One fact, one value across a country (brief 14, B8): the same keyFacts label must carry the same value.
  const seen = new Map<string, { value: string; file: string }>();
  for (const d of docs) {
    if (!d.fm.country) continue;
    for (const k of d.fm.keyFacts) {
      const key = `${d.fm.country}|${k.label.toLowerCase()}`;
      const prev = seen.get(key);
      if (!prev) seen.set(key, { value: k.value, file: d.file });
      else if (prev.value !== k.value) add(d, "error", "fact-consistency", `key fact "${k.label}" is "${k.value}" here but "${prev.value}" in ${prev.file}`);
    }
  }
  return out;
}

/** Articles to refresh (T15): updated more than 90 days ago, or facts checked more than 120 days ago (which blocks
 * publication). Oldest facts first. */
export function staleDocs(docs: Doc[], now = new Date()) {
  const age = (iso: string) => Math.floor((now.getTime() - Date.parse(iso)) / DAY);
  return docs.map((d) => ({ doc: d, updatedDaysAgo: age(d.fm.dateModified), factsDaysAgo: age(d.fm.factsVerifiedAt) }))
    .filter((r) => r.updatedDaysAgo > 90 || r.factsDaysAgo > MAX_FACTS_AGE_DAYS)
    .sort((a, b) => b.factsDaysAgo - a.factsDaysAgo);
}
