// SEO mission reports (T13, T14, T15, T16). Run from apps/web:
//   pnpm content:check   errors and warnings of every article (T14). Exit code 1 when a published article has an error.
//   pnpm links           inbound and outbound internal links, orphans (< 3 inbound), repeated anchors (T13)
//   pnpm stale           articles to refresh: dateModified > 90 days, factsVerifiedAt > 120 days (T15)
//   pnpm check:brand     the brand sentence is written the same way everywhere (T16)
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { allDocs } from "../lib/content/load";
import { checkDocs, staleDocs } from "../lib/content/checks";
import { checkContext, coverageCsv, inboundLinks, keywordMap, linksIn, pageExists } from "../lib/content/site";
import { BRAND_DESCRIPTION } from "../lib/brand";
import en from "../lib/i18n/dict/en";

const cmd = process.argv[2];
const rel = (f: string) => relative(process.cwd(), f);

function contentCheck() {
  const docs = allDocs();
  const findings = checkDocs(docs, checkContext());
  if (!docs.length) console.log("No articles yet in content/guides.");
  for (const d of docs) {
    const mine = findings.filter((f) => f.file === d.file);
    const e = mine.filter((f) => f.level === "error").length;
    console.log(`\n${rel(d.file)}  [${d.fm.status}]  ${e} error(s), ${mine.length - e} warning(s)`);
    for (const f of mine) console.log(`  ${f.level === "error" ? "ERROR  " : "warning"}  ${f.rule.padEnd(20)} ${f.message}`);
  }
  const blocking = findings.filter((f) => f.level === "error" && docs.find((d) => d.file === f.file)?.fm.status === "published");
  console.log(`\n${docs.length} article(s), ${findings.filter((f) => f.level === "error").length} error(s), ${findings.filter((f) => f.level === "warning").length} warning(s).`);
  if (blocking.length) { console.log(`${blocking.length} error(s) on published articles: the build will fail.`); process.exitCode = 1; }
}

function links() {
  const docs = allDocs();
  const inbound = inboundLinks(docs);
  console.log("Article".padEnd(70), "in", "out");
  for (const d of docs) console.log(d.url.padEnd(70), String(inbound.get(d.url) ?? 0).padStart(2), String(new Set(linksIn(d)).size).padStart(3));
  const orphans = docs.filter((d) => (inbound.get(d.url) ?? 0) < 3);
  console.log(`\nOrphans (fewer than 3 inbound links): ${orphans.length ? "" : "none"}`);
  for (const d of orphans) console.log(`  ${d.url} (${inbound.get(d.url) ?? 0})`);
  // The same anchor text pointing to different pages, or always the same anchor for one page.
  const anchors = new Map<string, Set<string>>();
  const perTarget = new Map<string, string[]>();
  for (const d of docs) for (const m of d.body.matchAll(/\[([^\]]+)\]\((\/[^)\s]*)\)/g)) {
    const a = m[1]!.toLowerCase().trim(); const t = m[2]!.replace(/[?#].*$/, "").replace(/\/?$/, "/");
    anchors.set(a, (anchors.get(a) ?? new Set()).add(t));
    perTarget.set(t, [...(perTarget.get(t) ?? []), a]);
  }
  const clashes = [...anchors].filter(([, t]) => t.size > 1);
  console.log(`\nSame anchor, different pages: ${clashes.length ? "" : "none"}`);
  for (const [a, t] of clashes) console.log(`  "${a}" → ${[...t].join(", ")}`);
  const repeated = [...perTarget].filter(([, as]) => as.length >= 3 && new Set(as).size === 1);
  console.log(`\nPages always linked with the same anchor (vary it): ${repeated.length ? "" : "none"}`);
  for (const [t, as] of repeated) console.log(`  ${t}: "${as[0]}" ×${as.length}`);

  // Broken internal links and links to a non-final address (no trailing slash) (brief 14, B7).
  const broken: string[] = []; const waiting: string[] = [];
  for (const d of docs) for (const m of d.body.matchAll(/\]\((\/[^)\s]*)\)/g)) {
    const href = m[1]!; const path = href.replace(/[?#].*$/, "");
    if (!pageExists(path)) waiting.push(`${d.url} → ${href}`);
    else if (!/\/$/.test(path) && !/\.[a-z0-9]+$/i.test(path)) broken.push(`${d.url} → ${href} (redirects: add the final slash)`);
  }
  console.log(`\nBroken or redirecting internal links: ${broken.length ? "" : "none"}`);
  for (const b of broken) console.log(`  ${b}`);
  console.log(`\nLinks to pages not published yet (shown as plain text until they are): ${waiting.length ? "" : "none"}`);
  for (const w of waiting) console.log(`  ${w}`);

  // Mandatory links from the editorial map's "links_to" column, for published articles whose targets are published.
  const map = keywordMap();
  const urlByCode = new Map(map.map((r) => [r.code, r.url]));
  const live = new Set(docs.filter((d) => d.fm.status === "published").map((d) => d.url));
  const missing: string[] = [];
  for (const d of docs.filter((x) => x.fm.status === "published" && x.fm.code)) {
    const row = map.find((r) => r.code === d.fm.code);
    if (!row) continue;
    const have = new Set(linksIn(d));
    for (const code of row.links_to.split(/;\s*/).map((c) => c.trim()).filter((c) => /^[A-Z0-9]{1,3}(-[A-Z0-9]{1,2})?$/.test(c))) {
      const u = urlByCode.get(code);
      if (!u) continue;
      const target = u.startsWith("/") ? u.replace(/\/?$/, "/") : null;
      if (target && (live.has(target) || target.startsWith("/esim/")) && !have.has(target)) missing.push(`${d.url} (${d.fm.code}) → ${code} ${target}`);
    }
  }
  console.log(`\nMandatory links missing (editorial map, links_to): ${missing.length ? "" : "none"}`);
  for (const m of missing) console.log(`  ${m}`);
}

function stale() {
  const rows = staleDocs(allDocs()).map((r) => ({ d: r.doc, mod: r.updatedDaysAgo, facts: r.factsDaysAgo }));
  if (!rows.length) { console.log("Nothing to refresh: every article was updated within 90 days and checked within 120 days."); return; }
  for (const r of rows) console.log(`${r.d.url}  updated ${r.mod} days ago, facts checked ${r.facts} days ago${r.facts > 120 ? "  (BLOCKS PUBLICATION)" : ""}`);
}

function brand() {
  const bad: string[] = [];
  if (en.site.footerTagline !== BRAND_DESCRIPTION) bad.push("lib/i18n/dict/en.ts footerTagline differs from lib/brand.ts BRAND_DESCRIPTION");
  // Any English sentence that starts like the brand sentence must be the brand sentence.
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (["node_modules", ".next", "out"].includes(n)) return [];
    return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|md|json|ya?ml|txt)$/.test(n) ? [p] : [];
  });
  for (const f of [...walk("app"), ...walk("components"), ...walk("lib"), ...walk("content"), ...walk("public")]) {
    for (const m of readFileSync(f, "utf8").matchAll(/BleuSIM is an? [^"\n`]*?\./g)) if (m[0] !== BRAND_DESCRIPTION) bad.push(`${rel(f)}: "${m[0]}"`);
  }
  if (bad.length) { console.log("Brand sentence differs:\n  " + bad.join("\n  ")); process.exitCode = 1; }
  else console.log(`OK: the brand sentence is identical everywhere:\n  "${BRAND_DESCRIPTION}"`);
}

function coverage() {
  const f = join(process.cwd(), "content", "coverage.csv");
  writeFileSync(f, coverageCsv());
  console.log(`Wrote ${rel(f)}`);
}

const run: Record<string, () => void> = { check: contentCheck, links, stale, brand, coverage };
if (!cmd || !run[cmd]) { console.log("usage: tsx scripts/seo.ts check|links|stale|brand|coverage"); process.exit(2); }
run[cmd]!();
