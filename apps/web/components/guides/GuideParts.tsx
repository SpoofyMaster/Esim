// Building blocks of the Travel Guides templates (SEO mission T11). Server components: everything is in the HTML.
import { COUNTRIES } from "@bleusim/geospatial";
import { slugOf } from "@/lib/slug";
import { authorById, visibleDocs, type Doc } from "@/lib/content/load";
import { planPriceLabel, resolvePlan } from "@/lib/content/render";
import type { Frontmatter } from "@/lib/content/schema";

export const SECTIONS = {
  esim: { name: "eSIM basics", intro: "How eSIMs work, which phones support them and how to install one before a trip, step by step." },
  roaming: { name: "Roaming & data", intro: "What UK and US carriers charge abroad, dated and sourced from their own price pages, and when an eSIM costs less." },
  tips: { name: "Travel tips", intro: "Practical advice that applies to every trip: choosing a plan, staying reachable and travelling with your phone." },
} as const;
export type SectionId = keyof typeof SECTIONS;

/** Everyday English names where the official one is long (guides read "China", not "People's Republic of China"). */
const SHORT_NAMES: Record<string, string> = { china: "China" };
export const countryName = (slug: string) => SHORT_NAMES[slug] ?? COUNTRIES.find((c) => c.iso2 && slugOf(c) === slug)?.names.en ?? slug;
export const fmtDate = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

/** "… $12 a day [8]." → the [8] becomes a link to source 8, as in the article body. */
export function Cited({ text }: { text: string }) {
  return <>{text.split(/(\[\d+\])/).map((part, i) => {
    const m = /^\[(\d+)\]$/.exec(part);
    return m ? <sup key={i} className="cite"><a href={`#source-${m[1]}`} aria-label={`Source ${m[1]}`} className="text-blue-600">[{m[1]}]</a></sup> : part;
  })}</>;
}

export function Breadcrumbs({ items }: { items: [string, string | null][] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-ice-600">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map(([label, href], i) => (
          <li key={label} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>›</span>}
            {href ? <a href={href} className="hover:underline">{label}</a> : <span aria-current="page" className="text-ice-900">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function AuthorLine({ fm, minutes }: { fm: Frontmatter; minutes?: number }) {
  const a = authorById(fm.author);
  return (
    <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ice-600">
      <span>By {a?.confirmed ? <a href={`/about/authors/${a.id}/`} className="font-medium text-ice-900 hover:underline" rel="author">{a.name}</a> : <span className="font-medium text-ice-900">{a?.name ?? fm.author}</span>}</span>
      <span aria-hidden>·</span><span>Updated <time dateTime={fm.dateModified}>{fmtDate(fm.dateModified)}</time></span>
      <span aria-hidden>·</span><span>Facts checked <time dateTime={fm.factsVerifiedAt}>{fmtDate(fm.factsVerifiedAt)}</time></span>
      {minutes ? <><span aria-hidden>·</span><span>{minutes} min read</span></> : null}
      <span className="basis-full text-xs text-ice-500">BleuSIM publishes this guide and sells travel eSIMs, including any BleuSIM plans shown here.</span>
    </p>
  );
}

export function QuickAnswer({ text }: { text: string }) {
  return (
    <section aria-labelledby="qa-h" className="mt-6 rounded-2xl border-s-4 border-blue-500 bg-ice-50 p-5">
      <h2 id="qa-h" className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">Quick answer</h2>
      <p className="mt-2 text-[17px] leading-relaxed text-ice-900"><Cited text={text} /></p>
    </section>
  );
}

export function KeyFacts({ fm }: { fm: Frontmatter }) {
  return (
    <section aria-labelledby="facts-h" className="mt-8">
      <h2 id="facts-h" className="font-display text-xl font-semibold">Key facts</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-ice-200">
        <table className="w-full text-start text-sm">
          <caption className="caption-bottom px-4 py-2 text-start text-xs text-ice-600">Verified on <time dateTime={fm.factsVerifiedAt}>{fmtDate(fm.factsVerifiedAt)}</time>. Numbers in brackets refer to the sources below.</caption>
          <tbody>
            {fm.keyFacts.map((k) => (
              <tr key={k.label} className="border-b border-ice-100 last:border-0">
                <th scope="row" className="w-2/5 bg-ice-50 px-4 py-3 text-start font-medium">{k.label}</th>
                <td className="px-4 py-3">{k.value} <sup><a href={`#source-${k.source}`} aria-label={`Source ${k.source}`} className="text-blue-600">[{k.source}]</a></sup></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function Toc({ headings }: { headings: { id: string; text: string; level: number }[] }) {
  return (
    <nav aria-labelledby="toc-h" className="mt-8 rounded-2xl border border-ice-200 p-5">
      <h2 id="toc-h" className="text-sm font-semibold">In this guide</h2>
      <ol className="mt-3 space-y-1.5 text-sm">
        {headings.filter((h) => h.level === 2).map((h) => <li key={h.id}><a href={`#${h.id}`} className="text-blue-600 hover:underline">{h.text}</a></li>)}
      </ol>
    </nav>
  );
}

/** The plan in context (T11 block 8): price from the price list (T3), link to the sales page, and the universal
 * guides readers ask about at this point (T13): compatibility and activation, when they are published. */
export function ProductBox({ country, highlightPlan }: { country: string; highlightPlan: string }) {
  const r = resolvePlan(country, highlightPlan);
  const price = planPriceLabel(country, highlightPlan);
  const name = countryName(country);
  const plan = r?.plan;
  const label = plan ? `${plan.dataGb === null ? "Unlimited data" : `${plan.dataGb} GB`} · ${plan.validityDays} days` : "Data plans";
  const help = visibleDocs().filter((d) => ["is-my-phone-esim-compatible", "how-to-activate-esim"].includes(d.fm.slug) && d.fm.category === "esim");
  return (
    <aside aria-label={`${name} eSIM`} className="not-prose my-10 rounded-3xl border border-ice-200 bg-gradient-to-br from-ice-50 to-white p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">BleuSIM {name} eSIM</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-2xl font-semibold">{label}</p>
          {plan?.networks[0] && <p className="mt-1 text-sm text-ice-600">On {[...new Set(plan.networks.filter((n) => n.iso2 === plan.coverage[0]).map((n) => n.operator))].slice(0, 3).join(", ")}</p>}
        </div>
        <a href={price.href} className="inline-flex h-12 items-center rounded-2xl bg-blue-500 px-5 font-semibold text-white hover:bg-blue-600">{price.validated ? `${price.text} · See plans` : "See plans"}</a>
      </div>
      {help.length > 0 && <p className="mt-4 text-sm text-ice-600">Before you buy: {help.map((d, i) => <span key={d.url}>{i > 0 && " · "}<a href={d.url} className="text-blue-600 underline">{d.fm.title}</a></span>)}</p>}
    </aside>
  );
}

export function FieldTestBlock({ fm }: { fm: Frontmatter }) {
  if (!fm.fieldTest.done) return null;
  const t = fm.fieldTest;
  return (
    <section aria-labelledby="ft-h" className="mt-10 rounded-2xl border border-ice-200 p-5">
      <h2 id="ft-h" className="font-display text-xl font-semibold">Our field test</h2>
      <p className="mt-2 text-sm text-ice-700">Tested on <time dateTime={t.date}>{fmtDate(t.date)}</time> in {t.place}: {t.downloadMbps} Mbps download.{t.notes ? ` ${t.notes}` : ""} <a href="/how-we-test/" className="text-blue-600 underline">How we test</a></p>
    </section>
  );
}

export function Faq({ faq, title = "Frequently asked questions" }: { faq: Frontmatter["faq"]; title?: string }) {
  if (!faq.length) return null;
  return (
    <section aria-labelledby="faq-h" className="mt-12">
      <h2 id="faq-h" className="font-display text-2xl font-semibold">{title}</h2>
      <div className="mt-4 divide-y divide-ice-200 rounded-2xl border border-ice-200">
        {faq.map((f) => (
          <details key={f.q} className="group px-5 py-4" open>
            <summary className="cursor-pointer list-none font-medium marker:hidden">{f.q}</summary>
            <p className="mt-2 text-sm leading-relaxed text-ice-700"><Cited text={f.a} /></p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Sources({ sources }: { sources: Frontmatter["sources"] }) {
  return (
    <section aria-labelledby="src-h" className="mt-12">
      <h2 id="src-h" className="font-display text-xl font-semibold">Sources</h2>
      <ol className="mt-3 space-y-2 text-sm text-ice-700">
        {[...sources].sort((a, b) => a.id - b.id).map((s) => (
          <li key={s.id} id={`source-${s.id}`} className="scroll-mt-24">[{s.id}] <a href={s.url} rel="noopener" target="_blank" className="text-blue-600 underline">{s.title}</a>, accessed <time dateTime={s.accessed}>{fmtDate(s.accessed)}</time></li>
        ))}
      </ol>
    </section>
  );
}

export function AuthorBox({ fm }: { fm: Frontmatter }) {
  const a = authorById(fm.author);
  const r = fm.reviewedBy !== fm.author ? authorById(fm.reviewedBy) : null;
  return (
    <section aria-label="About the author" className="mt-12 flex gap-4 rounded-2xl bg-ice-50 p-5">
      {a?.photo ? <img src={a.photo} alt="" width={56} height={56} className="size-14 shrink-0 rounded-full object-cover" /> : <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-blue-500 font-display text-xl text-white">{(a?.name ?? fm.author).slice(0, 1).toUpperCase()}</span>}
      <div className="text-sm">
        <p className="font-semibold">{a?.confirmed ? <a href={`/about/authors/${a.id}/`} className="hover:underline">{a.name}</a> : a?.name ?? fm.author}{a?.role ? <span className="font-normal text-ice-600"> · {a.role}</span> : null}</p>
        {a?.bio && <p className="mt-1 text-ice-700">{a.bio}</p>}
        {r && <p className="mt-1 text-ice-600">Reviewed by {r.confirmed ? <a href={`/about/authors/${r.id}/`} className="underline">{r.name}</a> : r.name}.</p>}
        <p className="mt-2 text-ice-600">How we work: <a href="/editorial-policy/" className="text-blue-600 underline">editorial policy</a> · <a href="/how-we-test/" className="text-blue-600 underline">how we test</a></p>
      </div>
    </section>
  );
}

export function DocList({ docs, heading }: { docs: Doc[]; heading?: string }) {
  if (!docs.length) return null;
  return (
    <section aria-label={heading} className="mt-10">
      {heading && <h2 className="font-display text-xl font-semibold">{heading}</h2>}
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {docs.map((d) => (
          <li key={d.url}>
            <a href={d.url} className="block h-full rounded-2xl border border-ice-200 p-4 transition hover:border-blue-500">
              <span className="block font-medium text-ice-900">{d.fm.title}</span>
              <span className="mt-1 block text-sm text-ice-600">{d.fm.metaDescription.slice(0, 120)}{d.fm.metaDescription.length > 120 ? "…" : ""}</span>
              <span className="mt-2 block text-xs text-ice-500">Updated {fmtDate(d.fm.dateModified)}{d.fm.status !== "published" ? ` · ${d.fm.status} (preview only)` : ""}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
