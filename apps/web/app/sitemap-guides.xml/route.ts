// SEO mission T7: see lib/sitemaps.ts.
import { guideEntries, urlset, xml } from "@/lib/sitemaps";
export const dynamic = "force-static";
export const GET = () => xml(urlset(guideEntries()));
