// IndexNow (SEO mission T18/T19): tells Bing, Yandex, Seznam... that pages changed. NOT run by the build.
// Only after PATRIS's written go-ahead to open the site. Needs INDEXNOW_KEY (8 to 128 letters, digits or dashes):
// build-static.mjs then writes out/<key>.txt, which must be online before this script runs.
//   INDEXNOW_KEY=... SITE_URL=https://bleusim.com node scripts/indexnow.mjs [url ...]   (no url: every sitemap url)
import { readFileSync, existsSync } from "node:fs";
const key = process.env.INDEXNOW_KEY;
const site = (process.env.SITE_URL ?? "https://bleusim.com").replace(/\/$/, "");
if (!key || !/^[A-Za-z0-9-]{8,128}$/.test(key)) { console.error("INDEXNOW_KEY missing or invalid."); process.exit(2); }
if (process.env.SITE_INDEXABLE !== "true") { console.error("The site is not open (SITE_INDEXABLE is not \"true\"): nothing sent."); process.exit(2); }
let urls = process.argv.slice(2);
if (!urls.length) {
  for (const f of ["out/sitemap-esim.xml", "out/sitemap-guides.xml", "out/sitemap-pages.xml"]) if (existsSync(f)) urls.push(...[...readFileSync(f, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
}
urls = urls.filter((u) => u.startsWith(site + "/"));
if (!urls.length) { console.error("No url to send."); process.exit(2); }
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList: urls.slice(0, 10000) }),
});
console.log(`IndexNow: ${res.status} for ${urls.length} url(s)`);
