// The brand as search engines and AI assistants should see it (SEO mission T16): always spelled "BleuSIM", and ONE
// description sentence used word for word on the home page, the About page, Organization JSON-LD, social profiles
// and comparison sites. `npm run check:brand` verifies it is identical everywhere.
import { SITE_URL } from "./seo";

export const BRAND = "BleuSIM";
export const BRAND_DESCRIPTION = "BleuSIM is a travel eSIM brand that shows the local carrier and data routing country for every destination.";
/** The company that operates BleuSIM (mission T12). */
export const OPERATOR = "Vibe Digital LLC";
/** Support address: published only once Badr/PATRIS provide it (never invented). */
export const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL ?? null;
/** Official profiles (Organization.sameAs), added as they are created. */
export const SAME_AS: string[] = [];

export const organizationLd = () => ({
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: BRAND,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/brand/logo-512.png`,
  description: BRAND_DESCRIPTION,
  parentOrganization: { "@type": "Organization", name: OPERATOR },
  ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
  ...(SUPPORT_EMAIL ? { contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: SUPPORT_EMAIL } } : {}),
});
export const websiteLd = () => ({ "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: BRAND, url: `${SITE_URL}/`, publisher: { "@id": `${SITE_URL}/#organization` }, inLanguage: "en" });
export const jsonLd = (graph: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
