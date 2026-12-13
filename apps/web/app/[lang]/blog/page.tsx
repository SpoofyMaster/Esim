// BleuSIM travel guides home (brief 14, B2): choose a country first (Destination guides), then a topic, then the
// latest guides. Only countries whose country page is published appear; articles outside the editorial map stay
// online but are not promoted here.
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CommerceShell } from "@/components/commerce/Shell";
import { countryName, SECTIONS } from "@/components/guides/GuideParts";
import { CardGrid, coverOf, EsimCta } from "@/components/blog/BlogParts";
import { visibleDocs } from "@/lib/content/load";
import { assertPublishable } from "@/lib/content/pages";
import { countryGuideCount, inEditorialMap, publishedCountries } from "@/lib/content/site";
import { absolute, robotsFor } from "@/lib/seo";
import { jsonLd } from "@/lib/brand";

type P = { params: Promise<{ lang: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => [{ lang: "en" }];
const TITLE = "BleuSIM travel guides";
const INTRO = "Country guides and practical how-tos for staying connected abroad: internet and eSIM, planning your trip, and what to know on the ground, each fact checked against official sources.";
const plural = (n: number) => `${n} guide${n === 1 ? "" : "s"}`;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return { title: `${TITLE}: eSIM, internet and trip planning by country`, description: INTRO, alternates: { canonical: absolute("/blog/") }, robots: robotsFor("en", "/blog/") };
}

export default async function Page({ params }: P) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  assertPublishable();
  const docs = visibleDocs();
  const countries = publishedCountries();
  const shown = countries.length > 12 ? countries.slice(0, 8) : countries;
  const pillar = (c: string) => docs.find((d) => d.fm.type === "pillar" && d.fm.country === c)!;
  const topics = (Object.keys(SECTIONS) as (keyof typeof SECTIONS)[]).map((id) => ({ id, ...SECTIONS[id], count: docs.filter((d) => d.fm.category === id && d.fm.type === "article").length }));
  const latest = docs.filter((d) => d.fm.type === "article" && inEditorialMap(d)).sort((a, b) => b.fm.datePublished.localeCompare(a.fm.datePublished) || b.fm.dateModified.localeCompare(a.fm.dateModified)).slice(0, 6);
  const list = (name: string, items: { url: string; name: string }[]) => ({ "@type": "ItemList", name, itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(x.url), name: x.name })) });
  const graph = [
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: absolute("/") }, { "@type": "ListItem", position: 2, name: "Blog", item: absolute("/blog/") }] },
    { "@type": "CollectionPage", name: TITLE, description: INTRO, url: absolute("/blog/"), inLanguage: "en",
      hasPart: [
        list("Destination guides", countries.map((c) => ({ url: `/blog/${c}/`, name: `${countryName(c)} travel guides` }))),
        list("Topics", topics.map((t) => ({ url: `/blog/${t.id}/`, name: t.name }))),
        list("Latest guides", latest.map((d) => ({ url: d.url, name: d.fm.title }))),
      ] },
  ];
  return (
    <CommerceShell lang="en" wide>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">The BleuSIM blog</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{TITLE}</h1>
        <p className="mt-3 text-lg text-ice-600">{INTRO}</p>
      </header>

      {countries.length > 0 && (
        <section aria-labelledby="dest-h" className="mt-12">
          <h2 id="dest-h" className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Destination guides</h2>
          <p className="mt-1 text-ice-600">Choose where you are going, then what you need to know.</p>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((c) => {
              const p = pillar(c);
              const card = `/media/blog/${c}-travel-guides-card.webp`;
              const cover = existsSync(join(process.cwd(), "public", card)) ? { src: card, alt: `${countryName(c)} travel guides` } : coverOf(p);
              return (
                <li key={c} className="group relative">
                  <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-space-900">
                    {cover && <img src={cover.src} alt={cover.alt} width={1200} height={900} loading="lazy" className="size-full object-cover object-left transition duration-500 group-hover:scale-[1.03]" />}
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold"><a href={`/blog/${c}/`} className="after:absolute after:inset-0 hover:text-blue-600">{countryName(c)}</a></h3>
                  <p className="text-sm text-ice-600">{plural(countryGuideCount(c))}</p>
                </li>
              );
            })}
          </ul>
          {countries.length > 12 && <p className="mt-6"><a href="/blog/destinations/" className="font-semibold text-blue-600 hover:underline">All destination guides →</a></p>}
        </section>
      )}

      <section aria-labelledby="topics-h" className="mt-16">
        <h2 id="topics-h" className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Topics</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {topics.map((t) => (
            <li key={t.id} className="relative rounded-3xl border border-ice-200 p-6 transition hover:border-blue-500">
              <h3 className="font-display text-xl font-semibold"><a href={`/blog/${t.id}/`} className="after:absolute after:inset-0">{t.name}</a></h3>
              <p className="mt-2 text-sm text-ice-600">{t.intro}</p>
              <p className="mt-4 text-sm font-semibold text-blue-600">{plural(t.count)} →</p>
            </li>
          ))}
        </ul>
      </section>

      {latest.length > 0 && (
        <section aria-labelledby="latest-h" className="mt-16">
          <h2 id="latest-h" className="mb-6 font-display text-2xl font-semibold tracking-tight sm:text-3xl">Latest guides</h2>
          <CardGrid docs={latest} />
        </section>
      )}
      <EsimCta />
    </CommerceShell>
  );
}
