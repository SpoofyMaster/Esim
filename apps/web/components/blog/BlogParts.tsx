// The BleuSIM Blog look (10 Dec 2026): magazine cards, featured story and cover images. Server components only.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { wordCount, type Doc } from "@/lib/content/load";
import { countryName, fmtDate, SECTIONS } from "@/components/guides/GuideParts";

/** Header image of an article: the first entry of `images` (brief 14, B6). */
export function coverOf(d: Doc): { src: string; alt: string; og: string } | null {
  const im = d.fm.images[0];
  if (!im || !existsSync(join(process.cwd(), "public", im.file))) return null;
  return { src: im.file, alt: im.alt, og: im.file.replace(/^\/media\/blog\/(.+)\.(webp|avif)$/, "/media/blog/og/$1.jpg") };
}
export const readMinutes = (d: Doc) => Math.max(2, Math.round(wordCount(d.body) / 220));
export const categoryOf = (d: Doc): { name: string; href: string } =>
  d.fm.category === "destinations"
    ? { name: countryName(d.fm.country!), href: `/blog/${d.fm.country}/` }
    : { name: SECTIONS[d.fm.category].name, href: `/blog/${d.fm.category}/` };
const shortDate = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

/** Branded stand-in when an article has no cover yet: navy, BleuSIM blue glow, orbit ring and pink dot. */
function CoverArt({ d, className = "", eager = false }: { d: Doc; className?: string; eager?: boolean }) {
  const c = coverOf(d);
  if (c) return <img src={c.src} alt={c.alt} loading={eager ? "eager" : "lazy"} decoding="async" width={1600} height={900} className={`size-full object-cover transition duration-500 group-hover:scale-[1.03] ${className}`} />;
  return (
    <div aria-hidden className={`relative size-full overflow-hidden bg-space-900 ${className}`}>
      <div className="absolute -start-1/4 -top-1/3 size-[120%] rounded-full bg-[radial-gradient(circle,rgba(43,108,255,.55),transparent_60%)]" />
      <div className="absolute -bottom-1/2 start-1/4 size-[110%] rounded-full border border-cyan-300/40" />
      <span className="absolute end-[18%] top-[30%] size-3 rounded-full bg-pink-500 shadow-[0_0_18px_4px_rgba(255,77,166,.6)]" />
      <span className="absolute bottom-5 start-5 max-w-[70%] font-display text-lg font-semibold leading-tight text-white/90">{categoryOf(d).name}</span>
    </div>
  );
}

export function Tag({ d }: { d: Doc }) {
  return <span className="inline-flex rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-600">{categoryOf(d).name}</span>;
}
function Meta({ d }: { d: Doc }) {
  return (
    <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ice-500">
      <time dateTime={d.fm.dateModified}>{shortDate(d.fm.dateModified)}</time>
      <span aria-hidden>·</span><span>{readMinutes(d)} min read</span>
    </p>
  );
}

export function Card({ d, size = "md" }: { d: Doc; size?: "md" | "sm" }) {
  return (
    <article className="group relative flex flex-col">
      <div className="aspect-[16/9] overflow-hidden rounded-2xl bg-ice-100"><CoverArt d={d} /></div>
      <div className="mt-4"><Tag d={d} /></div>
      <h3 className={`mt-2 font-display font-semibold leading-snug tracking-tight text-ice-900 ${size === "md" ? "text-xl" : "text-lg"}`}>
        <a href={d.url} className="after:absolute after:inset-0 hover:text-blue-600">{d.fm.title}</a>
      </h3>
      {size === "md" && <p className="mt-2 line-clamp-2 text-sm text-ice-600">{d.fm.metaDescription}</p>}
      <Meta d={d} />
    </article>
  );
}

export function Featured({ d }: { d: Doc }) {
  return (
    <article className="group relative grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="order-2 lg:order-1">
        <Tag d={d} />
        <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.1] tracking-tight text-ice-900 sm:text-4xl lg:text-[44px]">
          <a href={d.url} className="after:absolute after:inset-0 hover:text-blue-600">{d.fm.title}</a>
        </h2>
        <p className="mt-4 line-clamp-3 text-[17px] leading-relaxed text-ice-600">{d.fm.metaDescription}</p>
        <Meta d={d} />
      </div>
      <div className="order-1 aspect-[16/10] overflow-hidden rounded-3xl bg-ice-100 shadow-[0_30px_60px_-30px_rgba(11,20,48,.45)] lg:order-2"><CoverArt d={d} eager /></div>
    </article>
  );
}

export function CardGrid({ docs, cols = 3, size = "md" }: { docs: Doc[]; cols?: 2 | 3; size?: "md" | "sm" }) {
  return <div className={`grid gap-x-6 gap-y-10 sm:grid-cols-2 ${cols === 3 ? "lg:grid-cols-3" : ""}`}>{docs.map((d) => <Card key={d.url} d={d} size={size} />)}</div>;
}

export function Row({ title, href, docs }: { title: string; href?: string; docs: Doc[] }) {
  if (!docs.length) return null;
  return (
    <section className="mt-20" aria-label={title}>
      <div className="mb-6 flex items-end justify-between gap-4 border-b border-ice-200 pb-4">
        <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
        {href && <a href={href} className="shrink-0 text-sm font-semibold text-blue-600 hover:underline">View all →</a>}
      </div>
      <CardGrid docs={docs} />
    </section>
  );
}

/** Dark BleuSIM banner that sends readers to the plans. */
export function EsimCta() {
  return (
    <section className="relative mt-24 overflow-hidden rounded-[28px] bg-space-900 px-6 py-12 text-white sm:px-12">
      <div aria-hidden className="absolute -end-24 -top-24 size-96 rounded-full bg-[radial-gradient(circle,rgba(43,108,255,.6),transparent_65%)]" />
      <div aria-hidden className="absolute -bottom-40 end-10 size-[28rem] rounded-full border border-cyan-300/30" />
      <span aria-hidden className="absolute end-[22%] top-12 size-3 rounded-full bg-pink-500 shadow-[0_0_18px_4px_rgba(255,77,166,.6)]" />
      <div className="relative max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300">BleuSIM travel eSIM</p>
        <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">Land connected in 190+ destinations</h2>
        <p className="mt-3 text-white/75">Pick a data plan, install it in about a minute, and switch it on when you arrive.</p>
        <a href="/destinations/" className="mt-7 inline-flex h-12 items-center rounded-2xl bg-blue-500 px-6 font-semibold text-white transition hover:bg-blue-400">Find your destination</a>
      </div>
    </section>
  );
}

export { fmtDate };
