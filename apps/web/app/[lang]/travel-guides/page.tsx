// BleuSIM Travel Guides home (SEO mission T11): the sections, the country guides and the latest articles.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CommerceShell } from "@/components/commerce/Shell";
import { Breadcrumbs, countryName, DocList, SECTIONS } from "@/components/guides/GuideParts";
import { visibleDocs } from "@/lib/content/load";
import { assertPublishable } from "@/lib/content/pages";
import { absolute, robotsFor } from "@/lib/seo";
import { jsonLd } from "@/lib/brand";

type P = { params: Promise<{ lang: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => [{ lang: "en" }];
const INTRO = "Practical, dated guides for staying connected abroad: carriers and roaming costs, eSIM how-tos and country guides, each fact checked against an official source.";

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return { title: "BleuSIM Travel Guides", description: INTRO, alternates: { canonical: absolute("/travel-guides/") }, robots: robotsFor("en", "/travel-guides/") };
}

export default async function Page({ params }: P) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  assertPublishable();
  const docs = visibleDocs();
  const pillars = docs.filter((d) => d.fm.type === "pillar");
  const latest = docs.filter((d) => d.fm.type === "article").sort((a, b) => b.fm.dateModified.localeCompare(a.fm.dateModified)).slice(0, 8);
  const graph = [
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: absolute("/") }, { "@type": "ListItem", position: 2, name: "Travel Guides", item: absolute("/travel-guides/") }] },
    { "@type": "CollectionPage", name: "BleuSIM Travel Guides", description: INTRO, url: absolute("/travel-guides/"), inLanguage: "en" },
  ];
  return (
    <CommerceShell lang="en">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <Breadcrumbs items={[["Home", "/"], ["Travel Guides", null]]} />
      <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight">BleuSIM Travel Guides</h1>
      <p className="mt-3 text-lg text-ice-600">{INTRO}</p>
      <nav aria-label="Sections" className="mt-8 grid gap-3 sm:grid-cols-3">
        {(Object.keys(SECTIONS) as (keyof typeof SECTIONS)[]).map((id) => (
          <a key={id} href={`/travel-guides/${id}/`} className="rounded-2xl border border-ice-200 p-4 transition hover:border-blue-500">
            <span className="block font-semibold">{SECTIONS[id].name}</span>
            <span className="mt-1 block text-sm text-ice-600">{SECTIONS[id].intro}</span>
          </a>
        ))}
      </nav>
      {pillars.length > 0 && (
        <section aria-labelledby="countries-h" className="mt-10">
          <h2 id="countries-h" className="font-display text-xl font-semibold">Country guides</h2>
          <ul className="mt-4 flex flex-wrap gap-2">{pillars.map((p) => <li key={p.url}><a href={p.url} className="inline-flex rounded-full border border-ice-200 px-4 py-2 text-sm hover:border-blue-500">{countryName(p.fm.country!)}</a></li>)}</ul>
        </section>
      )}
      {latest.length ? <DocList docs={latest} heading="Latest guides" /> : <p className="mt-10 rounded-2xl border border-ice-200 p-6 text-ice-600">The first guides are being written and fact-checked. They are published only after review.</p>}
    </CommerceShell>
  );
}
