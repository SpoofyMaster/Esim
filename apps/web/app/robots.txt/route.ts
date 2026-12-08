// robots.txt. Closed ("Disallow: /") until the site opens on PATRIS's written go-ahead (SEO mission T18):
// then SITE_INDEXABLE=true at build time serves deploy/seo/robots.open.txt (T6) instead.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SITE_OPEN, SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  const body = SITE_OPEN
    ? readFileSync(join(process.cwd(), "deploy/seo/robots.open.txt"), "utf8").replaceAll("{{SITE_URL}}", SITE_URL)
    : `# The site is not open to search engines yet.\nUser-agent: *\nDisallow: /\n`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
