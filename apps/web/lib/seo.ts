// SEO configuration in one place (SEO mission, documentation/seo/09: T1, T2, T4).
// - SITE_URL is the ONLY place the site's address is written; canonicals, hreflang, sitemaps, breadcrumbs,
//   JSON-LD and Open Graph are all built from it.
// - Every page address ends with a slash (/esim/turkey/); the other form redirects (301 on Hostinger).
// - Which language versions may be indexed is decided by LANGUAGE_INDEX: it drives the robots meta, the sitemaps
//   and hreflang together, so a noindex page can never be in a sitemap or be an hreflang target.
// - The lock (T18) was opened on Badr's written go-ahead on 10 Dec 2026 (Google Search Console connected):
//   pages are indexable and robots.open.txt is served. Build with SITE_INDEXABLE=false to close it again.
import { LOCALES, localePath, type Locale } from "./i18n";

export const SITE_URL = (process.env.SITE_URL ?? "https://bleusim.com").replace(/\/+$/, "");
/** The lock (T18). Open since 10 Dec 2026; SITE_INDEXABLE=false at build time closes it. */
export const SITE_OPEN = process.env.SITE_INDEXABLE !== "false";

/** T4, default recommended by the mission and pending Badr's confirmation: English indexable; other languages
 * stay online for visitors but are noindex, out of the sitemaps and out of hreflang until a native speaker has
 * reviewed them. */
export const LANGUAGE_INDEX: Record<Locale, boolean> = { en: true, fr: false, es: false, de: false, ar: false, pt: false, it: false };
/** Pages reviewed by a native speaker, made indexable one by one, e.g. "fr:/esim/turkey/". */
export const REVIEWED_PAGES: string[] = [];

export const INDEXABLE_LOCALES = LOCALES.filter((l) => LANGUAGE_INDEX[l]);
/** Whether this language version of a page should be indexed once the site opens (the lock is checked apart). */
export const languageIndexable = (l: Locale, path: string) => LANGUAGE_INDEX[l] || REVIEWED_PAGES.includes(`${l}:${slashed(path)}`);
/** The robots meta of a page: index only when the site is open AND the language version is indexable. */
export const robotsFor = (l: Locale, path: string) => ({ index: SITE_OPEN && languageIndexable(l, path), follow: true });

/** "/esim/turkey" → "/esim/turkey/"; keeps "?query" and "#hash"; leaves files ("/llms.txt") alone. */
export function slashed(href: string) {
  const m = /^([^?#]*)(.*)$/.exec(href)!;
  const path = m[1]!;
  if (path === "" || path.endsWith("/") || /\.[a-z0-9]+$/i.test(path)) return href;
  return `${path}/${m[2]}`;
}
export const absolute = (path: string) => SITE_URL + slashed(path);

/** hreflang for a page: only its indexable language versions, plus x-default (English). Empty when only one
 * language is indexable, since an hreflang set needs at least two languages. */
export function langAlternates(path: string): Record<string, string> {
  const langs = INDEXABLE_LOCALES.filter((l) => languageIndexable(l, path));
  const extra = LOCALES.filter((l) => !LANGUAGE_INDEX[l] && languageIndexable(l, path));
  const all = [...langs, ...extra];
  if (all.length < 2) return {};
  return { ...Object.fromEntries(all.map((l) => [l, absolute(localePath(l, path))])), "x-default": absolute(path) };
}
/** Canonical, hreflang and robots for one language version of a page. */
export const pageSeo = (l: Locale, path: string) => ({
  alternates: { canonical: absolute(localePath(l, path)), languages: langAlternates(path) },
  robots: robotsFor(l, path),
});
