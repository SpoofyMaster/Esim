// Sitemap index (SEO mission T7): see lib/sitemaps.ts.
import { sitemapIndex, xml } from "@/lib/sitemaps";
export const dynamic = "force-static";
export const GET = () => xml(sitemapIndex());
