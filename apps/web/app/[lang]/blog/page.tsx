// The BleuSIM Blog home (replaces Travel Guides, 10 Dec 2026): featured story, popular and recent articles, then one
// row per category. The articles are the same fact-checked content (SEO mission T10–T14).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CommerceShell } from "@/components/commerce/Shell";
import { countryName, SECTIONS } from "@/components/guides/GuideParts";
import { CardGrid, EsimCta, Featured, Row } from "@/components/blog/BlogParts";
import { visibleDocs } from "@/lib/content/load";
import { assertPublishable } from "@/lib/content/pages";
import { absolute, robotsFor } from "@/lib/seo";
import { jsonLd } from "@/lib/brand";

type P = { params: Promise<{ lang: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => [{ lang: "en" }];
const INTRO = "Practical guides for staying connected abroad: how eSIMs work, what roaming really costs, and country guides, each fact checked against official sources.";

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return { title: "BleuSIM Blog: eSIM and travel connectivity guides", description: INTRO, alternates: { canonical: absolute("/blog/") }, robots: robotsFor("en", "/blog/") };
}

export default async function Page({ params }: P) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  assertPublishable();
  const docs = visibleDocs();
  const byDate = [...docs].sort((a, b) => b.fm.dateModified.localeCompare(a.fm.dateModified) || a.fm.priority.localeCompare(b.fm.priority));
  const articles = byDate.filter((d) => d.fm.type === "article");
  const featured = articles.find((d) => d.fm.priority === "P1" && d.fm.category !== "destinations") ?? byDate[0];
  const rest = byDate.filter((d) => d !== featured);
  const popular = rest.filter((d) => d.fm.priority === "P1").slice(0, 3);
  const recent = rest.filter((d) => !popular.includes(d)).slice(0, 6);
  const countries = [...new Set(docs.filter((d) => d.fm.country).map((d) => d.fm.country!))];
  const chips: [string, string][] = [
    ...(Object.keys(SECTIONS) as (keyof typeof SECTIONS)[]).filter((id) => docs.some((d) => d.fm.category === id)).map((id): [string, string] => [SECTIONS[id].name, `/blog/${id}/`]),
    ...countries.map((c): [string, string] => [countryName(c), `/blog/${c}/`]),
  ];
  const graph = [
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: absolute("/") }, { "@type": "ListItem", position: 2, name: "Blog", item: absolute("/blog/") }] },
    { "@type": "Blog", name: "BleuSIM Blog", description: INTRO, url: absolute("/blog/"), inLanguage: "en", blogPost: articles.map((d) => ({ "@type": "BlogPosting", headline: d.fm.title, url: absolute(d.url), dateModified: d.fm.dateModified })) },
  ];
  return (
    <CommerceShell lang="en" wide>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <header className="border-b border-ice-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">The BleuSIM Blog</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Travel smarter, land connected</h1>
        <p className="mt-3 max-w-2xl text-lg text-ice-600">{INTRO}</p>
        <nav aria-label="Categories" className="mt-6 flex flex-wrap gap-2">
          {chips.map(([label, href]) => <a key={href} href={href} className="inline-flex rounded-full border border-ice-200 px-4 py-2 text-sm font-medium text-ice-700 transition hover:border-blue-500 hover:text-blue-600">{label}</a>)}
        </nav>
      </header>
      {featured ? (
        <>
          <div className="mt-12"><Featured d={featured} /></div>
          {popular.length > 0 && <section className="mt-20" aria-labelledby="pop-h"><h2 id="pop-h" className="mb-6 font-display text-2xl font-semibold tracking-tight sm:text-3xl">Popular articles</h2><CardGrid docs={popular} /></section>}
          {recent.length > 0 && <section className="mt-20" aria-labelledby="rec-h"><h2 id="rec-h" className="mb-6 font-display text-2xl font-semibold tracking-tight sm:text-3xl">Recent articles</h2><CardGrid docs={recent} /></section>}
          {(Object.keys(SECTIONS) as (keyof typeof SECTIONS)[]).map((id) => <Row key={id} title={SECTIONS[id].name} href={`/blog/${id}/`} docs={byDate.filter((d) => d.fm.category === id).slice(0, 3)} />)}
          {countries.map((c) => <Row key={c} title={`${countryName(c)} travel guides`} href={`/blog/${c}/`} docs={byDate.filter((d) => d.fm.country === c && d.fm.type === "article").slice(0, 3)} />)}
        </>
      ) : <p className="mt-10 rounded-2xl border border-ice-200 p-6 text-ice-600">The first articles are being written and fact-checked.</p>}
      <EsimCta />
    </CommerceShell>
  );
}
