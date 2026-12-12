// BleuSIM Travel Guides: section pages, country pillars, articles and the UK roaming costs data page
// (SEO mission T11, T16). English only: no hreflang. Everything is in the static HTML.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COUNTRIES } from "@bleusim/geospatial";
import { CommerceShell } from "@/components/commerce/Shell";
import { AuthorBox, AuthorLine, Breadcrumbs, countryName, Faq, FieldTestBlock, fmtDate, KeyFacts, ProductBox, QuickAnswer, SECTIONS, Sources, Toc } from "@/components/guides/GuideParts";
import { authorById, visibleDocs, type Doc } from "@/lib/content/load";
import { dataFile, guidePage, guidePages, type RoamingRow } from "@/lib/content/pages";
import { renderMarkdown } from "@/lib/content/render";
import { countryGuides, moreCountryGuides, pageExists, relatedDocs } from "@/lib/content/site";
import { THEME_NAMES } from "@/lib/content/schema";
import { planPriceLabel } from "@/lib/content/render";
import { DESTINATION_IMAGES, src } from "@/lib/media";
import { absolute, robotsFor, SITE_URL } from "@/lib/seo";
import { slugOf } from "@/lib/slug";
import { CardGrid, coverOf, EsimCta, readMinutes, Tag } from "@/components/blog/BlogParts";
import { jsonLd, organizationLd } from "@/lib/brand";

type P = { params: Promise<{ lang: string; path: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return guidePages().map((p) => ({ lang: "en", path: p.path }));
}

const HOME: [string, string] = ["Home", "/"];
/** "Türkiye travel guides: internet, eSIM and trip planning" (brief 14, B3). */
const countryH1 = (c: string) => `${countryName(c)} travel guides: internet, eSIM and trip planning`;
const GUIDES: [string, string] = ["Blog", "/blog/"];

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, path } = await params;
  const page = lang === "en" ? guidePage(path) : null;
  if (!page) return {};
  const url = `/blog/${path.join("/")}/`;
  if (page.kind === "section") {
    const s = SECTIONS[page.id];
    return { title: `${s.name} · BleuSIM Blog`, description: s.intro, alternates: { canonical: absolute(url) }, robots: robotsFor("en", url) };
  }
  if (page.kind === "data") {
    const d = dataFile<RoamingRow>("uk-roaming-costs");
    return {
      title: "UK mobile roaming costs by country", description: "What EE, O2, Vodafone, Three and Sky charge per day abroad, read from each carrier's own price page and dated.",
      alternates: { canonical: absolute(url) },
      // Out of the index until Badr sets published: true (after the fact check).
      robots: d.published ? robotsFor("en", url) : { index: false, follow: true },
    };
  }
  const { fm } = page.doc;
  const cover = coverOf(page.doc);
  return {
    title: fm.type === "pillar" ? countryH1(fm.country!) : fm.title, description: fm.metaDescription,
    alternates: { canonical: absolute(page.doc.url) },
    robots: fm.status === "published" ? robotsFor("en", page.doc.url) : { index: false, follow: false },
    openGraph: { type: "article", title: fm.title, description: fm.metaDescription, url: absolute(page.doc.url), publishedTime: fm.datePublished, modifiedTime: fm.dateModified, ...(cover ? { images: [{ url: absolute(cover.og), width: 1200, height: 630, alt: cover.alt }] } : {}) },
  };
}

export default async function Page({ params }: P) {
  const { lang, path } = await params;
  const page = lang === "en" ? guidePage(path) : null;
  if (!page) notFound();
  if (page.kind === "section") return <SectionPage id={page.id} />;
  if (page.kind === "data") return <RoamingData />;
  return page.doc.fm.type === "pillar" ? <PillarPage doc={page.doc} /> : <ArticlePage doc={page.doc} />;
}

const crumb = (items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(url) })),
});
// Structured data carries the plain sentence, without the [n] source markers shown on the page.
const plain = (s: string) => s.replace(/\s?\[\d+\]/g, "");
const faqLd = (faq: Doc["fm"]["faq"]) => (faq.length ? [{ "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a) } })) }] : []);
const personLd = (id: string) => {
  const a = authorById(id);
  return { "@type": "Person", name: a?.name ?? id, ...(a?.confirmed ? { url: absolute(`/about/authors/${a.id}/`) } : {}) };
};
const imageOf = (country?: string) => {
  const iso = country ? COUNTRIES.find((c) => c.iso2 && slugOf(c) === country)?.iso2 : undefined;
  const img = iso ? DESTINATION_IMAGES[iso] : undefined;
  return img ? SITE_URL + src(img) : `${SITE_URL}/brand/logo-512.png`;
};
function trail(doc: Doc): [string, string][] {
  const { fm } = doc;
  if (fm.type === "pillar") return [HOME, GUIDES, [countryName(fm.country!), doc.url]];
  const parent: [string, string] = fm.category === "destinations" ? [countryName(fm.country!), `/blog/${fm.country}/`] : [SECTIONS[fm.category].name, `/blog/${fm.category}/`];
  return [HOME, GUIDES, parent, [fm.title, doc.url]];
}
const Ld = ({ graph }: { graph: object[] }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />;
const Crumbs = ({ items }: { items: [string, string][] }) => <Breadcrumbs items={items.map(([l, h], i) => [l, i === items.length - 1 ? null : (pageExists(h) ? h : null)])} />;

function ArticlePage({ doc }: { doc: Doc }) {
  const { fm } = doc;
  const r = renderMarkdown(doc.body, { exists: pageExists });
  const items = trail(doc);
  const cover = coverOf(doc);
  const graph = [
    crumb(items),
    {
      "@type": "BlogPosting", headline: fm.title, description: fm.metaDescription, inLanguage: "en", mainEntityOfPage: absolute(doc.url),
      author: personLd(fm.author), ...(fm.reviewedBy !== fm.author ? { reviewedBy: personLd(fm.reviewedBy) } : {}),
      datePublished: fm.datePublished, dateModified: fm.dateModified, image: cover ? SITE_URL + cover.src : imageOf(fm.country ?? fm.product?.country),
      publisher: organizationLd(),
    },
    ...faqLd(fm.faq),
  ];
  return (
    <CommerceShell lang="en">
      <Ld graph={graph} />
      <article>
        <Crumbs items={items} />
        {fm.country && fm.theme ? (
          <p className="mt-6 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
            <a href={`/blog/${fm.country}/`} className="rounded-full bg-blue-500/10 px-2.5 py-1 text-blue-600 hover:bg-blue-500/15">{countryName(fm.country)}</a>
            <span aria-hidden className="text-ice-400">›</span>
            <a href={`/blog/${fm.country}/#${fm.theme}`} className="rounded-full bg-ice-100 px-2.5 py-1 text-ice-700 hover:bg-ice-200">{THEME_NAMES[fm.theme]}</a>
          </p>
        ) : <div className="mt-6"><Tag d={doc} /></div>}
        <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-[44px]">{fm.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ice-600">{fm.metaDescription}</p>
        <AuthorLine fm={fm} minutes={readMinutes(doc)} />
        {cover && (
          <figure className="mt-8">
            <img src={cover.src} alt={cover.alt} width={1600} height={900} fetchPriority="high" className="aspect-[16/9] w-full rounded-3xl object-cover shadow-[0_30px_60px_-30px_rgba(11,20,48,.45)]" />
            {fm.images[0]?.caption && <figcaption className="mt-2 text-xs text-ice-500">{fm.images[0].caption}</figcaption>}
          </figure>
        )}
        <QuickAnswer text={fm.answer} />
        <KeyFacts fm={fm} />
        {r.words > 1200 && r.headings.length > 2 && <Toc headings={r.headings} />}
        <div className="guide-prose mt-10" dangerouslySetInnerHTML={{ __html: r.html }} />
        {fm.product && <ProductBox country={fm.product.country} highlightPlan={fm.product.highlightPlan} />}
        <FieldTestBlock fm={fm} />
        <Faq faq={fm.faq} />
        <Sources sources={fm.sources} />
        <AuthorBox fm={fm} />
      </article>
      {fm.country ? (
        <section aria-labelledby="rel-h" className="mt-16">
          <h2 id="rel-h" className="mb-6 font-display text-2xl font-semibold">More {countryName(fm.country)} guides</h2>
          {moreCountryGuides(doc).length > 0 && <CardGrid docs={moreCountryGuides(doc)} size="sm" />}
          <p className="mt-6"><a href={`/blog/${fm.country}/`} className="font-semibold text-blue-600 hover:underline">All {countryName(fm.country)} guides →</a></p>
        </section>
      ) : relatedDocs(doc).length > 0 && <section aria-labelledby="rel-h" className="mt-16"><h2 id="rel-h" className="mb-6 font-display text-2xl font-semibold">Keep reading</h2><CardGrid docs={relatedDocs(doc)} size="sm" /></section>}
      <EsimCta />
    </CommerceShell>
  );
}

function PillarPage({ doc }: { doc: Doc }) {
  const { fm } = doc;
  const r = renderMarkdown(doc.body, { exists: pageExists });
  const items = trail(doc);
  const groups = countryGuides(fm.country!);
  const all = groups.flatMap((g) => g.docs);
  const roaming = visibleDocs().find((d) => d.fm.slug === "what-is-data-roaming");
  const price = planPriceLabel(fm.country!, fm.product?.highlightPlan ?? "10gb");
  const cover = coverOf(doc);
  const name = countryName(fm.country!);
  const graph = [
    crumb(items),
    { "@type": "CollectionPage", name: countryH1(fm.country!), description: fm.metaDescription, url: absolute(doc.url), inLanguage: "en", dateModified: fm.dateModified, ...(cover ? { image: SITE_URL + cover.src } : {}),
      mainEntity: { "@type": "ItemList", name: `${name} guides`, itemListElement: all.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(a.url), name: a.fm.title })) } },
    ...faqLd(fm.faq),
  ];
  return (
    <CommerceShell lang="en" wide>
      <Ld graph={graph} />
      <Crumbs items={items} />
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-[44px]">{countryH1(fm.country!)}</h1>
          <AuthorLine fm={fm} />
          <QuickAnswer text={fm.answer} />
        </div>
        {cover && <figure><img src={cover.src} alt={cover.alt} width={1600} height={900} fetchPriority="high" className="aspect-[16/10] w-full rounded-3xl object-cover" />{fm.images[0]?.caption && <figcaption className="mt-2 text-xs text-ice-500">{fm.images[0].caption}</figcaption>}</figure>}
      </div>

      <ul aria-label={`${name} at a glance`} className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {fm.highlights.map((h) => (
          <li key={h.label} className="rounded-2xl border border-ice-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ice-500">{h.label}</p>
            <p className="mt-1.5 font-medium text-ice-900">{h.value} <sup><a href={`#source-${h.source}`} aria-label={`Source ${h.source}`} className="text-blue-600">[{h.source}]</a></sup></p>
          </li>
        ))}
        <li className="rounded-2xl bg-space-900 p-4 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-300">BleuSIM {fm.product?.highlightPlan === "10gb" || !fm.product ? "10 GB" : "eSIM"}</p>
          <a href={price.href} className="mt-1.5 inline-block font-semibold text-white underline-offset-4 hover:underline">{price.validated ? `${price.text} · See plans` : "See plans"} →</a>
        </li>
      </ul>

      <section aria-labelledby="guides-h" className="mt-14">
        <h2 id="guides-h" className="font-display text-3xl font-semibold tracking-tight">Guides for {name}</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {groups.map((g) => (
            <section key={g.theme} id={g.theme} aria-labelledby={`${g.theme}-h`} className="scroll-mt-24 rounded-3xl border border-ice-200 p-6">
              <h3 id={`${g.theme}-h`} className="font-display text-xl font-semibold">{g.name}</h3>
              <ul className="mt-4 space-y-4">
                {g.docs.map((a) => (
                  <li key={a.url}>
                    <a href={a.url} className="font-medium text-ice-900 hover:text-blue-600 hover:underline">{a.fm.title}</a>
                    <p className="mt-0.5 line-clamp-2 text-sm text-ice-600">{a.fm.metaDescription}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <article className="mx-auto mt-16 max-w-3xl border-t border-ice-200 pt-12">
        <h2 className="font-display text-3xl font-semibold tracking-tight">{fm.title}</h2>
        <KeyFacts fm={fm} />
        <div className="guide-prose mt-10" dangerouslySetInnerHTML={{ __html: r.html.replace(/<(\/?)h3/g, "<$1h4").replace(/<(\/?)h2/g, "<$1h3") }} />
        {roaming && <p className="mt-6 text-sm">New to roaming charges? Read <a href={roaming.url} className="text-blue-600 underline">{roaming.fm.title}</a>.</p>}
        <ProductBox country={fm.country!} highlightPlan={fm.product?.highlightPlan ?? "10gb"} />
        <Faq faq={fm.faq} />
        <Sources sources={fm.sources} />
      </article>
      <EsimCta />
    </CommerceShell>
  );
}

function SectionPage({ id }: { id: keyof typeof SECTIONS }) {
  const s = SECTIONS[id];
  const url = `/blog/${id}/`;
  const docs = visibleDocs().filter((d) => d.fm.category === id).sort((a, b) => b.fm.dateModified.localeCompare(a.fm.dateModified));
  const graph = [crumb([HOME, GUIDES, [s.name, url]]), { "@type": "CollectionPage", name: s.name, description: s.intro, url: absolute(url), inLanguage: "en" }];
  return (
    <CommerceShell lang="en" wide>
      <Ld graph={graph} />
      <Crumbs items={[HOME, GUIDES, [s.name, url]]} />
      <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{s.name}</h1>
      <p className="mt-3 max-w-2xl text-lg text-ice-600">{s.intro}</p>
      {docs.length ? <div className="mt-10"><CardGrid docs={docs} /></div> : <p className="mt-10 rounded-2xl border border-ice-200 p-6 text-ice-600">The first guides in this section are being written and fact-checked.</p>}
      <EsimCta />
    </CommerceShell>
  );
}

function RoamingData() {
  const url = "/blog/roaming/uk-roaming-costs/";
  const d = dataFile<RoamingRow>("uk-roaming-costs");
  const items: [string, string][] = [HOME, GUIDES, [SECTIONS.roaming.name, "/blog/roaming/"], ["UK roaming costs", url]];
  const graph = [crumb(items), { "@type": "Dataset", name: "UK mobile roaming costs by country", description: "Daily roaming charges of UK carriers by destination, read from each carrier's price page.", url: absolute(url), creator: { "@id": `${SITE_URL}/#organization` }, ...(d.updated ? { dateModified: d.updated } : {}) }];
  return (
    <CommerceShell lang="en">
      {d.rows.length > 0 && <Ld graph={graph} />}
      <Crumbs items={items} />
      <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight">UK mobile roaming costs by country</h1>
      <p className="mt-3 text-lg text-ice-600">What EE, O2, Vodafone, Three and Sky charge per day abroad, read from each carrier’s own price page. Every figure carries the date it was checked and a link to its source.</p>
      {d.updated && <p className="mt-2 text-sm text-ice-600">Updated <time dateTime={d.updated}>{fmtDate(d.updated)}</time></p>}
      {d.rows.length ? (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-ice-200">
          <table className="w-full min-w-[640px] text-start text-sm">
            <thead className="bg-ice-50 text-ice-600"><tr>{["Carrier", "Destination", "Cost", "Conditions", "Checked", "Source"].map((h) => <th key={h} scope="col" className="px-4 py-3 text-start font-medium">{h}</th>)}</tr></thead>
            <tbody>{d.rows.map((r) => <tr key={r.carrier + r.destination} className="border-t border-ice-100"><th scope="row" className="px-4 py-3 text-start font-medium">{r.carrier}</th><td className="px-4">{r.destination}</td><td className="px-4">{r.dailyCost}</td><td className="px-4">{r.conditions}</td><td className="px-4"><time dateTime={r.checkedOn}>{fmtDate(r.checkedOn)}</time></td><td className="px-4"><a href={r.sourceUrl} rel="noopener" target="_blank" className="text-blue-600 underline">Price page</a></td></tr>)}</tbody>
          </table>
        </div>
      ) : <p className="mt-10 rounded-2xl border border-ice-200 p-6 text-ice-600">The first figures are being collected from the carriers’ price pages. Nothing is shown until it has been checked at the source.</p>}
    </CommerceShell>
  );
}
