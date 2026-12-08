// Author pages (SEO mission T12): only real people who confirmed their details in content/authors.yaml.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoPage } from "@/components/guides/InfoPage";
import { DocList } from "@/components/guides/GuideParts";
import { authorById, confirmedAuthors, visibleDocs } from "@/lib/content/load";
import { absolute, robotsFor } from "@/lib/seo";

type P = { params: Promise<{ lang: string; id: string }> };
export const dynamicParams = false;
// A static export needs at least one page per route: a placeholder that 404s when nobody is confirmed yet.
export const generateStaticParams = () => {
  const people = confirmedAuthors();
  return people.length ? people.map((a) => ({ lang: "en", id: a.id })) : [{ lang: "en", id: "_none" }];
};
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, id } = await params;
  const a = lang === "en" ? authorById(id) : null;
  if (!a?.confirmed) return { robots: { index: false, follow: false } };
  const url = `/about/authors/${a.id}/`;
  return { title: `${a.name}, ${a.role}`, description: a.bio.slice(0, 155), alternates: { canonical: absolute(url) }, robots: robotsFor("en", url) };
}
export default async function Page({ params }: P) {
  const { lang, id } = await params;
  const a = lang === "en" ? authorById(id) : null;
  if (!a?.confirmed) notFound();
  const url = `/about/authors/${a.id}/`;
  const written = visibleDocs().filter((d) => d.fm.author === a.id || d.fm.reviewedBy === a.id);
  const person = { "@type": "Person", name: a.name, jobTitle: a.role, description: a.bio, url: absolute(url), ...(a.photo ? { image: absolute(a.photo) } : {}), ...(a.sameAs.length ? { sameAs: a.sameAs } : {}), worksFor: { "@id": absolute("/").replace(/\/$/, "") + "/#organization" } };
  return (
    <InfoPage title={a.name} crumbs={[["Home", "/"], ["About", "/about/"], [a.name, null]]} graph={[{ "@type": "ProfilePage", url: absolute(url), mainEntity: person }]}>
      {a.photo && <img src={a.photo} alt={a.name} width={96} height={96} className="size-24 rounded-full object-cover" />}
      <p><strong>{a.role}</strong></p>
      <p>{a.bio}</p>
      {a.experience && <><h2>Travel experience</h2><p>{a.experience}</p></>}
      {a.sameAs.length > 0 && <><h2>Elsewhere</h2><ul>{a.sameAs.map((s) => <li key={s}><a href={s} rel="me noopener" target="_blank">{new URL(s).hostname.replace(/^www\./, "")}</a></li>)}</ul></>}
      <DocList docs={written} heading="Guides" />
    </InfoPage>
  );
}
