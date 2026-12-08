// Markdown → HTML for Travel Guides, at build time. Adds what the template needs: heading ids and the table of
// contents, numbered source citations, live BleuSIM prices for <PlanPrice country="turkey" plan="10gb" />, and
// internal links only to pages that exist (a link to an unpublished article is shown as plain text).
import { Marked } from "marked";
import { COUNTRIES } from "@bleusim/geospatial";
import { findPlan, type Plan } from "@bleusim/catalog";
import { slugOf } from "../slug";
import { wordCount } from "./load";

export interface Heading { id: string; text: string; level: 2 | 3 }

const idOf = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The plan an article names: "10gb" (30 days when several), "10gb-15d", "unlimited-7d". */
export function resolvePlan(country: string, plan: string): { plan: Plan; countryName: string; salesUrl: string } | null {
  const c = COUNTRIES.find((x) => x.iso2 && slugOf(x) === country);
  if (!c?.iso2) return null;
  const m = /^(\d+gb|unlimited)(?:-(\d+)d)?$/.exec(plan);
  if (!m) return null;
  const dataGb = m[1] === "unlimited" ? null : Number.parseInt(m[1]!, 10);
  const days = m[2] ? Number(m[2]) : undefined;
  const p = findPlan(c.iso2, { dataGb, days }) ?? (days === undefined ? findPlan(c.iso2, { dataGb, days: 30 }) : null);
  return p ? { plan: p, countryName: c.names.en, salesUrl: `/esim/${slugOf(c)}/` } : null;
}

/** Price text for an article. A price not yet validated in the price list shows "See plans" instead (T3). */
export function planPriceLabel(country: string, plan: string): { text: string; href: string; validated: boolean } {
  const r = resolvePlan(country, plan);
  if (!r) return { text: "See plans", href: `/esim/${country}/`, validated: false };
  const validated = r.plan.priceStatus === "validated";
  const amount = new Intl.NumberFormat("en", { style: "currency", currency: r.plan.price.currency }).format(r.plan.price.amount);
  return { text: validated ? amount : "See plans", href: r.salesUrl, validated };
}

export interface Rendered { html: string; headings: Heading[]; words: number }

export function renderMarkdown(md: string, opts: { exists: (href: string) => boolean }): Rendered {
  const headings: Heading[] = [];
  const used = new Set<string>();
  // <PlanPrice /> → the price from the price list (or "See plans").
  const withPrices = md.replace(/<PlanPrice\s+country="([a-z0-9-]+)"\s+plan="([a-z0-9-]+)"\s*\/>/g, (_, country: string, plan: string) => {
    const p = planPriceLabel(country, plan);
    return `<a class="plan-price" href="${p.href}" data-plan="${esc(country)}:${esc(plan)}">${esc(p.text)}</a>`;
  });
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        if (depth !== 2 && depth !== 3) return `<h${depth}>${text}</h${depth}>\n`;
        let id = idOf(text) || `section-${headings.length + 1}`;
        while (used.has(id)) id += "-2";
        used.add(id);
        headings.push({ id, text: text.replace(/<[^>]+>/g, ""), level: depth });
        return `<h${depth} id="${id}">${text}</h${depth}>\n`;
      },
      link({ href, tokens }) {
        const text = this.parser.parseInline(tokens);
        if (href.startsWith("/") && !opts.exists(href)) return `<span class="link-pending">${text}</span>`;
        const ext = /^https?:\/\//.test(href);
        return `<a href="${esc(href)}"${ext ? ' rel="noopener" target="_blank"' : ""}>${text}</a>`;
      },
      table(token) {
        // Tables scroll sideways on phones instead of breaking the layout.
        const head = token.header.map((c) => `<th scope="col">${this.parser.parseInline(c.tokens)}</th>`).join("");
        const rows = token.rows.map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${this.parser.parseInline(c.tokens)}</th>` : `<td>${this.parser.parseInline(c.tokens)}</td>`)).join("")}</tr>`).join("");
        return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
      },
    },
  });
  let html = marked.parse(withPrices, { async: false }) as string;
  // [1] → a link to source 1 in the Sources list.
  html = html.replace(/\[(\d+)\](?![(\]])/g, '<sup class="cite"><a href="#source-$1" aria-label="Source $1">[$1]</a></sup>');
  return { html, headings, words: wordCount(md) };
}
