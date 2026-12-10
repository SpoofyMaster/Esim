import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageSeo } from "@/lib/seo";
import { isLocale, localePath } from "@/lib/i18n";
import { getDict } from "@/lib/i18n/dicts";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

const EMAIL = "contact@bleusim.com";

type P = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang).support;
  return { title: t.title, description: t.description, ...pageSeo(lang, "/support") };
}

/** Help & support page: the App Store "Support URL" (bleusim.com/support). FAQ reuses the home page answers. */
export default async function Page({ params }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const t = d.support;
  const l = d.landing;
  const faq = [[l.q1, l.a1], [l.q2, l.a2], [l.q3, l.a3], [l.q4, l.a4], [l.q5, l.a5], [l.q6, l.a6]] as const;
  return (
    <>
      <SiteHeader lang={lang} />
      <main>
        <section className="relative overflow-hidden bg-gradient-to-b from-ice-50 to-white">
          <div aria-hidden className="drift absolute -top-32 end-[-8%] size-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(57,198,255,0.22),transparent_65%)]" />
          <div className="relative mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
            <nav aria-label="Breadcrumb" className="text-sm text-ice-600"><a href={localePath(lang, "/")} className="hover:underline">BleuSIM</a> / <span aria-current="page">{t.title}</span></nav>
            <h1 className="mt-4 font-display text-[40px] font-semibold tracking-[-0.03em] text-ice-900 md:text-[56px]">{t.title}</h1>
            <p className="mt-3 max-w-2xl text-lg text-ice-600">{t.intro}</p>
          </div>
        </section>

        <div className="mx-auto grid max-w-6xl gap-5 px-5 md:grid-cols-3 md:px-8">
          <section id="contact" aria-labelledby="contact-h" className="scroll-mt-28 rounded-3xl bg-[linear-gradient(135deg,#0057FF_0%,#2F7BFF_55%,#39C6FF_100%)] p-7 text-white">
            <h2 id="contact-h" className="font-display text-2xl font-semibold tracking-tight">{t.contactTitle}</h2>
            <p className="mt-3 leading-relaxed text-white/85">{t.contactBody}</p>
            <a href={`mailto:${EMAIL}`} className="mt-5 inline-flex rounded-full bg-white px-5 py-3 font-semibold text-blue-700 transition hover:bg-ice-50" dir="ltr">{EMAIL}</a>
          </section>
          <section id="install" aria-labelledby="install-h" className="scroll-mt-28 rounded-3xl border border-ice-200 bg-white p-7">
            <h2 id="install-h" className="font-display text-2xl font-semibold tracking-tight text-ice-900">{t.installTitle}</h2>
            <p className="mt-3 leading-relaxed text-ice-600">{t.installBody}</p>
          </section>
          <section id="account" aria-labelledby="account-h" className="scroll-mt-28 rounded-3xl border border-ice-200 bg-white p-7">
            <h2 id="account-h" className="font-display text-2xl font-semibold tracking-tight text-ice-900">{t.accountTitle}</h2>
            <p className="mt-3 leading-relaxed text-ice-600">{t.accountBody}</p>
          </section>
        </div>

        <section id="faq" aria-labelledby="faq-h" className="scroll-mt-28">
          <div className="mx-auto max-w-3xl px-5 py-16 md:py-20">
            <h2 id="faq-h" className="text-center font-display text-[32px] font-semibold tracking-[-0.02em] text-ice-900 md:text-[40px]">{l.faqTitle}</h2>
            <div className="mt-10 space-y-3">
              {faq.map(([q, a]) => (
                <details key={q} className="group rounded-2xl border border-ice-200 bg-white transition-colors open:border-ice-300 open:bg-ice-50/60">
                  <summary className="flex cursor-pointer list-none items-center gap-4 px-6 py-5 text-lg font-medium text-ice-900">
                    <span className="flex-1">{q}</span>
                    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" className="chev shrink-0 text-ice-600 transition-transform duration-300"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </summary>
                  <p className="px-6 pb-6 leading-relaxed text-ice-600">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
