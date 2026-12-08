// /llms.txt (optional, SEO mission GEO): a plain summary of the site for AI assistants, built from the same
// sources as the pages (brand sentence, price list coverage, published guides). Nothing here that the site doesn't say.
import { priceList } from "@bleusim/catalog";
import { BRAND, BRAND_DESCRIPTION } from "@/lib/brand";
import { publishedDocs } from "@/lib/content/load";
import { absolute } from "@/lib/seo";

export const dynamic = "force-static";
export function GET() {
  const countries = priceList.destinations.filter((d) => d.kind === "country").length;
  const guides = publishedDocs();
  const body = [
    `# ${BRAND}`, "", `> ${BRAND_DESCRIPTION}`, "",
    `Data-only travel eSIM plans for ${countries} countries and regional bundles. Each destination page lists the local networks, the data routing country, the activation rule and every plan with its price.`, "",
    "## Main pages",
    `- [All destinations](${absolute("/destinations/")})`,
    `- [About ${BRAND}](${absolute("/about/")})`,
    `- [Editorial policy](${absolute("/editorial-policy/")})`,
    `- [How we test](${absolute("/how-we-test/")})`,
    ...(guides.length ? ["", "## Travel Guides", ...guides.map((d) => `- [${d.fm.title}](${absolute(d.url)}): ${d.fm.metaDescription}`)] : []),
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
