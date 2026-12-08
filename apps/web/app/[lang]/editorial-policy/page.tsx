// Editorial policy (SEO mission T12): how topics are chosen, how facts are checked, how often pages are updated,
// AI-assisted writing with human review, and neutral comparisons.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoPage, enOnly } from "@/components/guides/InfoPage";
import { OPERATOR } from "@/lib/brand";
import { absolute, robotsFor } from "@/lib/seo";

type P = { params: Promise<{ lang: string }> };
export const dynamicParams = false;
export const generateStaticParams = enOnly;
const DESC = "How BleuSIM Travel Guides are chosen, written, fact-checked against official sources, reviewed by a person and kept up to date.";
export async function generateMetadata({ params }: P): Promise<Metadata> {
  if ((await params).lang !== "en") return {};
  return { title: "Editorial policy", description: DESC, alternates: { canonical: absolute("/editorial-policy/") }, robots: robotsFor("en", "/editorial-policy/") };
}
export default async function Page({ params }: P) {
  if ((await params).lang !== "en") notFound();
  return (
    <InfoPage title="Editorial policy" crumbs={[["Home", "/"], ["About", "/about/"], ["Editorial policy", null]]} graph={[{ "@type": "WebPage", name: "Editorial policy", description: DESC, url: absolute("/editorial-policy/"), publisher: { "@id": absolute("/").replace(/\/$/, "") + "/#organization" } }]}>
      <p>{DESC} BleuSIM Travel Guides are published by BleuSIM, operated by {OPERATOR}.</p>
      <h2>How we choose topics</h2>
      <p>We write about the questions travellers actually search for before and during a trip: how to get online in a country, what their own carrier charges abroad, how to install an eSIM, and the practical details around them (transport, money, visas, timing). Each guide answers one question, and no two guides target the same search.</p>
      <h2>How we check facts</h2>
      <ul>
        <li>Every fact that can change (a price, a rule, a visa condition, a network name) comes from an official source: the carrier, the government, the manufacturer or the operator concerned.</li>
        <li>Each guide lists its sources with the date we read them, and shows the date its facts were last checked.</li>
        <li>A fact-checker who did not write the guide checks every figure, name and rule against those sources before it can be published.</li>
        <li>Facts are checked again at least every 120 days, and a guide is updated whenever a source changes.</li>
      </ul>
      <h2>Field tests</h2>
      <p>When a guide says we tested something on site, the test happened: the date, place and measured speed are shown, following our <a href="/how-we-test/">testing method</a>. Until then, our guides say “plans compared”, never “tested”.</p>
      <h2>Writing with AI, reviewed by people</h2>
      <p>We use AI tools to research and draft guides. Every guide is then fact-checked, reviewed and approved by a named person before publication, and that person signs it. AI never publishes on its own.</p>
      <h2>Comparisons and neutrality</h2>
      <ul>
        <li>Comparisons include competitors, with their prices read from their own websites and dated.</li>
        <li>We say when another option is better for a reader, including when the reader’s own phone plan already covers the destination at a fair price.</li>
        <li>BleuSIM prices in guides come from the same price list as our plan pages, so they are always the price you pay.</li>
      </ul>
      <h2>Corrections</h2>
      <p>If you spot an error, tell us through the contact details on our <a href="/about/">About page</a>. We correct the guide and update its “Updated” date when the change matters to readers.</p>
    </InfoPage>
  );
}
