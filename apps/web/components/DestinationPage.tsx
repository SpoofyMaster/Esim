import type { Plan } from "@bleusim/catalog";
import { COUNTRIES, flagEmoji } from "@bleusim/geospatial";
import { dataExitLabel, planGroups } from "@bleusim/catalog";
import { CommerceShell } from "@/components/commerce/Shell";
import { PlanPicker } from "@/components/PlanPicker";
import { pillarOf, travelTips } from "@/lib/content/site";
import { visibleDocs } from "@/lib/content/load";
import { formatPrice } from "@/lib/catalog-format";
import { SITE, slugOf } from "@/lib/server-catalog";
import { type MediaImage, type MediaVideo, src, srcSet } from "@/lib/media";
import { fmt, intlLocale, localePath, type Locale } from "@/lib/i18n";
import { getDict } from "@/lib/i18n/dicts";

/** Share of each paid plan returned as BleuSIM credits (apps/api CREDIT_RULES.cashbackPercent). */
const CASHBACK_PCT = 2;

export interface DestinationPageProps {
  lang: Locale;
  kind: "country" | "region" | "global";
  name: string;
  path: string; // canonical path
  globeHref: string;
  iso2?: string;
  plans: Plan[];
  image?: MediaImage;
  video?: MediaVideo;
  gallery?: MediaImage[];
}

export function DestinationPage({ lang, kind, name, path, globeHref, iso2, plans, image, video, gallery }: DestinationPageProps) {
  const cheapest = plans.reduce<Plan | null>((a, b) => (!a || b.price.amount < a.price.amount ? b : a), null);
  const sample = plans[0];
  const coverage = [...new Set(plans.flatMap((p) => p.coverage))];
  const coveredCountries = coverage.map((i) => COUNTRIES.find((c) => c.iso2 === i)).filter(Boolean).sort((a, b) => a!.names[lang].localeCompare(b!.names[lang], lang));
  const techs = [...new Set(plans.flatMap((p) => (p.tech?.length ? p.tech : p.networks.flatMap((n) => n.tech))))].sort();
  const live = plans.some((p) => p.source === "SUPPLIER");
  // Country names the picker needs (coverage of every bundle, data-exit countries), in the page language.
  const codes = new Set(plans.flatMap((p) => [...p.coverage, ...(p.dataExit ?? [])]));
  const names = Object.fromEntries(COUNTRIES.filter((x) => x.iso2 && codes.has(x.iso2)).map((x) => [x.iso2!, x.names[lang]]));
  const allCovered = [...new Set(plans.flatMap((p) => p.coverage))];
  const t = getDict(lang).page;
  const c = getDict(lang).common;
  const il = intlLocale(lang);
  const L = (p: string) => localePath(lang, p);
  const pl = getDict(lang).plans;
  // Travel Guides are English only: the sales page in English links to the country's pillar and three guides
  // (SEO mission T11, T13), only once they are published.
  const countrySlug = kind === "country" ? path.split("/").filter(Boolean)[1]! : null;
  const tips = lang === "en" && countrySlug ? travelTips(countrySlug) : [];
  const pillar = lang === "en" && countrySlug ? pillarOf(countrySlug) : null;
  const helpGuides = lang === "en" ? visibleDocs().filter((d) => d.fm.category === "esim" && ["is-my-phone-esim-compatible", "how-to-activate-esim"].includes(d.fm.slug)) : [];
  const exits = [...new Set(plans.flatMap((p) => p.dataExit ?? []))];
  const exitText = dataExitLabel(exits, (i) => names[i] ?? i, pl.europe, pl.or);
  const operators = kind === "country" && sample ? [...new Set(sample.networks.map((x) => x.operator + (x.tech.length ? ` (${x.tech.join("/")})` : "")))] : [];

  const faqs = [
    { q: fmt(t.q1, { name }), a: sample ? fmt(kind === "country" ? t.a1Country : t.a1Multi, { name }) : t.a1None },
    { q: t.q2, a: t.a2 },
    { q: t.q3, a: t.a3 },
    // Hotspot isn't stated in the price list, so the question is only answered when a plan says it's allowed.
    ...(plans.some((p) => p.hotspot) ? [{ q: t.q4, a: t.a4Yes }] : []),
    { q: t.q5, a: plans.some((p) => p.topUp) ? t.a5TopUp : t.a5Buy },
  ];

  // One object with a root "@context" and an "@graph": readers that expect an object at the top (Safari runs
  // one in the page, which threw on a bare array) and search engines both accept this form.
  const graph = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "BleuSIM", item: SITE + L("/") },
        { "@type": "ListItem", position: 2, name: t.destinations, item: SITE + L("/destinations") },
        { "@type": "ListItem", position: 3, name: fmt(t.title, { name }), item: SITE + L(path) },
      ],
    },
    { "@type": "FAQPage", inLanguage: lang, mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    // Offer data is published only for real supplier offers, never for sandbox fixtures.
    // One Offer per plan of the bundle shown when the page opens, each priced from the price list: the same
    // numbers as the cards and the "All plans" list in the HTML (T5).
    ...(live && cheapest ? [{
      "@type": "Product", name: fmt(t.title, { name }), brand: { "@type": "Brand", name: "BleuSIM" }, category: "eSIM data plan",
      offers: (planGroups(plans)[0]?.plans ?? []).filter((p) => p.source === "SUPPLIER").map((p) => ({
        "@type": "Offer", sku: p.id.toUpperCase(), name: `${p.dataGb === null ? c.unlimited : fmt(c.gb, { n: p.dataGb })} · ${fmt(c.days, { n: p.validityDays })}`,
        price: p.price.amount.toFixed(2), priceCurrency: p.price.currency, availability: "https://schema.org/InStock", url: SITE + L(path),
      })),
    }] : []),
  ];
  const jsonLd = { "@context": "https://schema.org", "@graph": graph };

  return (
    <CommerceShell lang={lang} wide>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label={t.breadcrumb} className="text-sm text-[var(--fg-muted)]"><a href={L("/")} className="hover:underline">BleuSIM</a> / <a href={L("/destinations")} className="hover:underline">{t.destinations}</a> / <span aria-current="page">{name}</span></nav>
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start">
          {image ? (
            <figure className="relative overflow-hidden rounded-3xl bg-[var(--bg-subtle)]">
              {video && <video aria-hidden className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden" src={video.src} poster={video.poster} autoPlay muted loop playsInline preload="metadata" />}
              <img src={src(image)} srcSet={srcSet(image)} sizes="(min-width: 1024px) 1250px, 100vw" alt={image.alt} width={1200} height={670} fetchPriority="high" className={`aspect-[16/10] w-full object-cover lg:aspect-[4/5] ${video ? "motion-safe:invisible" : ""}`} />
              <figcaption className="absolute bottom-2 end-3 rounded-full bg-black/50 px-2 py-0.5 text-[11px] text-white/80">{c.illustrative}</figcaption>
            </figure>
          ) : <div aria-hidden className="grid aspect-[16/10] place-items-center rounded-3xl bg-gradient-to-br from-ice-100 to-ice-50 text-7xl lg:aspect-[4/5]">{iso2 ? flagEmoji(iso2) : "◍"}</div>}
          <a href={L(globeHref)} className="mt-4 inline-flex h-10 items-center rounded-full border border-[var(--border)] px-4 text-sm hover:bg-[var(--bg-subtle)]">{t.viewOnGlobe}</a>
        </div>
        <div>
          <header className="flex items-center gap-4">
            {iso2 ? <img src={`/flags/${iso2.toLowerCase()}.svg`} alt="" width={48} height={48} className="size-12 shrink-0 rounded-full object-cover ring-1 ring-black/5" />
              : <span aria-hidden className="grid size-12 place-items-center rounded-full bg-[var(--bg-subtle)] text-2xl">{kind === "region" ? "◎" : "◍"}</span>}
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{fmt(t.title, { name })}</h1>
              <p className="mt-1 text-[var(--fg-muted)]">
                {cheapest ? <>{fmt(t.from, { price: formatPrice(cheapest.price.amount, cheapest.price.currency, il) })}{techs.length ? ` · ${techs.join(" / ")}` : ""}{allCovered.length > 1 ? ` · ${fmt(t.countriesCount, { n: allCovered.length })}` : ""}</> : c.notAvailable}
              </p>
            </div>
          </header>
          {plans.length > 0 ? (
            <>
              <h2 className="mb-4 mt-8 font-display text-xl font-semibold">{fmt(pl.choose, { name })}</h2>
              <PlanPicker plans={plans} strings={pl} intl={il} name={name} kind={kind} regionName={name} names={names} cashbackPct={CASHBACK_PCT} gb={c.gb} help={helpGuides.map((d) => ({ href: d.url, label: d.fm.title }))} />
            </>
          ) : (
            <p className="mt-10 rounded-2xl border border-[var(--border)] p-6 text-[var(--fg-muted)]">{fmt(t.notSold, { name })} <a href={L("/esim/global")} className="text-[var(--accent)] underline">{t.seeGlobalPlans}</a></p>
          )}
        </div>
      </div>

      {sample && (
        <section aria-labelledby="facts-h" className="mt-12">
          <h2 id="facts-h" className="font-display text-2xl font-semibold tracking-tight">{t.beforeYouBuy}</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              [t.factActivation, t.factActivationValue],
              ...(operators.length ? [[t.factOperators, operators.join(", ")]] : []),
              [t.factNetwork, techs.length ? fmt(t.factNetworkValue, { tech: techs.join(" / ") }) : t.factNetworkNone],
              ...(exitText ? [[t.factDataExit, exitText]] : []),
              [t.factNumber, t.factNumberValue],
              [t.factCompat, t.factCompatValue],
              // Hotspot and identity checks: shown only when the price list states them.
              ...(sample.hotspot ? [[t.factHotspot, t.factHotspotYes]] : []),
              ...(sample.kycRequired ? [[t.factKyc, t.factKycYes]] : []),
            ].map(([k, v]) => <div key={k} className="rounded-2xl bg-[var(--bg-subtle)] p-4"><dt className="text-sm text-[var(--fg-muted)]">{k}</dt><dd className="mt-1">{v}</dd></div>)}
          </dl>
        </section>
      )}

      {(tips.length > 0 || pillar) && (
        <section aria-labelledby="tips-h" className="mt-12">
          <h2 id="tips-h" className="font-display text-2xl font-semibold tracking-tight">Travel tips for {name}</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-3">
            {tips.map((d) => <li key={d.url}><a href={d.url} className="block h-full rounded-2xl border border-[var(--border)] p-4 hover:border-blue-500"><span className="font-medium">{d.fm.title}</span></a></li>)}
          </ul>
          {pillar && <p className="mt-4 text-sm"><a href={pillar.url} className="font-semibold text-[var(--accent)] underline">All {name} travel guides</a> · internet, eSIM and trip planning</p>}
        </section>
      )}

      {coveredCountries.length > 1 && (
        <section aria-labelledby="cov-h" className="mt-12">
          <h2 id="cov-h" className="font-display text-2xl font-semibold tracking-tight">{t.covered}</h2>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm">
            {coveredCountries.map((cc) => <li key={cc!.iso2}><a href={L(`/esim/${slugOf(cc!)}`)} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 hover:bg-[var(--bg-subtle)]"><span aria-hidden>{flagEmoji(cc!.iso2!)}</span>{cc!.names[lang]}</a></li>)}
          </ul>
        </section>
      )}

      {gallery && gallery.length > 0 && (
        <section aria-labelledby="gal-h" className="mt-12">
          <h2 id="gal-h" className="font-display text-2xl font-semibold tracking-tight">{fmt(t.gallery, { name })}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            {gallery.map((g) => <li key={g.base}><img src={src(g)} alt={g.alt} loading="lazy" width={1200} height={675} className="aspect-[4/3] w-full rounded-2xl object-cover" /></li>)}
          </ul>
          <p className="mt-2 text-xs text-[var(--fg-muted)]">{c.illustrativePlural}</p>
        </section>
      )}

      <section aria-labelledby="how-h" className="mt-12">
        <h2 id="how-h" className="font-display text-2xl font-semibold tracking-tight">{t.how}</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {[[t.step1, t.step1Body], [t.step2, t.step2Body], [t.step3, t.step3Body]].map(([t, d], i) => (
            <li key={t} className="rounded-2xl border border-[var(--border)] p-5"><span className="font-display text-sm text-[var(--accent)]">0{i + 1}</span><p className="mt-2 font-medium">{t}</p><p className="mt-1 text-sm text-[var(--fg-muted)]">{d}</p></li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="faq-h" className="mt-12">
        <h2 id="faq-h" className="font-display text-2xl font-semibold tracking-tight">{fmt(t.questions, { name })}</h2>
        <div className="mt-4 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)]">
          {faqs.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="cursor-pointer list-none font-medium marker:hidden">{f.q}<span aria-hidden className="float-end text-[var(--fg-muted)] group-open:rotate-45">+</span></summary>
              <p className="mt-2 text-sm text-[var(--fg-muted)]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </CommerceShell>
  );
}
