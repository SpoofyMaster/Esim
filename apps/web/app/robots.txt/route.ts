// robots.txt: deploy/seo/robots.open.txt (T6) since the site opened on 10 Dec 2026 (T18).
// SITE_INDEXABLE=false at build time serves the closed version ("Disallow: /") instead.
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
