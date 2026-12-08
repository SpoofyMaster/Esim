// T5 and T4 on the built static site (apps/web/out, from `pnpm build:static`). Skipped when it is not built.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "out");
// English pages live under out/en/ (served without the prefix by .htaccess), other languages under out/<lang>/.
const built = existsSync(join(OUT, "en", "index.html"));
const fileOf = (path: string) => join(OUT, /^\/(fr|es|de|ar|pt|it)\//.test(path) ? path : `/en${path}`, "index.html");
const ld = (html: string) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]!));
const text = (html: string) => html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;| /g, " ");

describe.skipIf(!built)("built site", () => {
  const countries = built ? readdirSync(join(OUT, "en", "esim")).filter((d) => existsSync(join(OUT, "en", "esim", d, "index.html")) && d !== "region" && d !== "global") : [];
  it("T5: every JSON-LD offer price is a price shown on the page", () => {
    expect(countries.length).toBeGreaterThan(100);
    let offers = 0;
    for (const c of countries) {
      const html = readFileSync(join(OUT, "en", "esim", c, "index.html"), "utf8");
      const shown = text(html);
      const product = ld(html).flatMap((j) => j["@graph"] ?? []).find((n: { "@type": string }) => n["@type"] === "Product");
      if (!product) continue;
      for (const o of product.offers) {
        offers++;
        const amount = new Intl.NumberFormat("en", { style: "currency", currency: o.priceCurrency, minimumFractionDigits: 2 }).format(Number(o.price));
        expect(shown.includes(amount) || html.includes(`"amount":${Number(o.price)}`), `${c} ${o.sku} ${amount}`).toBe(true);
      }
    }
    expect(offers).toBeGreaterThan(0);
  });
  it("T4: a page listed in a sitemap is never noindex when the site is open", () => {
    const sitemaps = ["sitemap-esim.xml", "sitemap-pages.xml", "sitemap-guides.xml"].filter((f) => existsSync(join(OUT, f)));
    const open = readFileSync(join(OUT, "robots.txt"), "utf8").includes("Allow");
    for (const f of sitemaps) for (const m of readFileSync(join(OUT, f), "utf8").matchAll(/<loc>[^<]*?\.com(\/[^<]*)<\/loc>/g)) {
      const file = fileOf(m[1]!);
      expect(existsSync(file), m[1]).toBe(true);
      const page = readFileSync(file, "utf8");
      // T2/T7: the canonical of every sitemap address is the address itself.
      const canonical = /<link rel="canonical" href="([^"]+)"/.exec(page)?.[1];
      expect(canonical, m[1]).toBe(m[0]!.slice(5, -6));
      const noindex = /<meta name="robots" content="[^"]*noindex/.test(page);
      if (open) expect(noindex, m[1]).toBe(false);
      else expect(noindex, `${m[1]} must be noindex while the lock is closed`).toBe(true);
    }
  });
});
