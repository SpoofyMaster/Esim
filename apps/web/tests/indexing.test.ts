// T4/T7: once the site is open, every sitemap address is indexable and every hreflang target is indexable;
// while the lock is closed, nothing is indexable.
import { describe, expect, it, vi } from "vitest";
import { LOCALES } from "@bleusim/geospatial";

async function load(open: boolean) {
  vi.resetModules();
  vi.stubEnv("SITE_INDEXABLE", open ? "true" : "false");
  vi.stubEnv("SITE_URL", "https://bleusim.com");
  const seo = await import("../lib/seo");
  const maps = await import("../lib/sitemaps");
  return { seo, maps };
}
// "https://bleusim.com/fr/esim/turkey/" → ["fr", "/esim/turkey/"]
const split = (url: string) => {
  const p = new URL(url).pathname;
  const l = LOCALES.find((x) => x !== "en" && (p === `/${x}/` || p.startsWith(`/${x}/`)));
  return l ? [l, p.slice(l.length + 1)] as const : ["en", p] as const;
};

describe("indexing locks (T4, T7, T18)", () => {
  it("closed lock: every page is noindex", async () => {
    const { seo } = await load(false);
    for (const l of LOCALES) expect(seo.robotsFor(l, "/esim/turkey/").index).toBe(false);
  });
  it("open lock: no noindex page in a sitemap, every address ends with a slash", async () => {
    const { seo, maps } = await load(true);
    const urls = [...maps.esimEntries(), ...maps.guideEntries(), ...maps.pageEntries()].map((e) => e.url);
    expect(urls.length).toBeGreaterThan(100);
    expect(new Set(urls).size).toBe(urls.length);
    for (const u of urls) {
      expect(u.startsWith("https://bleusim.com/")).toBe(true);
      expect(u.endsWith("/")).toBe(true);
      const [l, path] = split(u);
      expect(seo.robotsFor(l, path).index, u).toBe(true);
    }
  });
  it("open lock: no noindex page is an hreflang target", async () => {
    const { seo } = await load(true);
    for (const path of ["/", "/esim/turkey/", "/destinations/"]) {
      for (const [lang, url] of Object.entries(seo.langAlternates(path))) {
        if (lang === "x-default") continue;
        expect(seo.robotsFor(lang as (typeof LOCALES)[number], split(url)[1]).index, url).toBe(true);
      }
    }
  });
  it("noindex languages are not in the sitemaps", async () => {
    const { seo, maps } = await load(true);
    const off = LOCALES.filter((l) => !seo.LANGUAGE_INDEX[l]);
    const urls = maps.esimEntries().map((e) => e.url);
    for (const l of off) expect(urls.some((u) => u.includes(`.com/${l}/`))).toBe(false);
  });
});
