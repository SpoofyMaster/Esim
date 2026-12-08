import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoPage, enOnly } from "@/components/guides/InfoPage";
import { BRAND_DESCRIPTION, OPERATOR, SUPPORT_EMAIL, organizationLd } from "@/lib/brand";
import { confirmedAuthors } from "@/lib/content/load";
import { absolute, robotsFor } from "@/lib/seo";
import { priceList } from "@bleusim/catalog";

type P = { params: Promise<{ lang: string }> };
export const dynamicParams = false;
export const generateStaticParams = enOnly;
export async function generateMetadata({ params }: P): Promise<Metadata> {
  if ((await params).lang !== "en") return {};
  return { title: "About BleuSIM", description: BRAND_DESCRIPTION, alternates: { canonical: absolute("/about/") }, robots: robotsFor("en", "/about/") };
}
export default async function Page({ params }: P) {
  if ((await params).lang !== "en") notFound();
  const people = confirmedAuthors();
  const countries = priceList.destinations.filter((d) => d.kind === "country").length;
  return (
    <InfoPage title="About BleuSIM" crumbs={[["Home", "/"], ["About", null]]} graph={[{ "@type": "AboutPage", url: absolute("/about/"), name: "About BleuSIM", about: { "@id": absolute("/").replace(/\/$/, "") + "/#organization" } }, organizationLd()]}>
      <p><strong>{BRAND_DESCRIPTION}</strong></p>
      <p>BleuSIM sells data-only travel eSIMs for {countries} countries, plus regional and global plans. Each plan page shows the networks the eSIM uses, the country your data is routed through, how the data may be used and the price before you buy.</p>
      <h2>Who runs BleuSIM</h2>
      <p>BleuSIM is operated by {OPERATOR}.</p>
      <h2>Contact and support</h2>
      {SUPPORT_EMAIL ? <p>Write to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p> : <p>Support contact details will be published here before launch.</p>}
      <h2>Travel Guides</h2>
      <p>Our <a href="/travel-guides/">Travel Guides</a> explain how to stay connected abroad. Read how we write and check them in our <a href="/editorial-policy/">editorial policy</a>, and how we measure networks on site in <a href="/how-we-test/">how we test</a>.</p>
      {people.length > 0 && <><h2>Our authors</h2><ul>{people.map((a) => <li key={a.id}><a href={`/about/authors/${a.id}/`}>{a.name}</a>, {a.role}</li>)}</ul></>}
    </InfoPage>
  );
}
