// Field-test method (SEO mission T12). Results live on /how-we-test/results/ (T16).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoPage, enOnly } from "@/components/guides/InfoPage";
import { absolute, robotsFor } from "@/lib/seo";

type P = { params: Promise<{ lang: string }> };
export const dynamicParams = false;
export const generateStaticParams = enOnly;
const DESC = "How BleuSIM measures mobile data on site: the phone, the speed test app, the place, the date and the network, recorded for every test.";
export async function generateMetadata({ params }: P): Promise<Metadata> {
  if ((await params).lang !== "en") return {};
  return { title: "How we test", description: DESC, alternates: { canonical: absolute("/how-we-test/") }, robots: robotsFor("en", "/how-we-test/") };
}
export default async function Page({ params }: P) {
  if ((await params).lang !== "en") notFound();
  return (
    <InfoPage title="How we test" crumbs={[["Home", "/"], ["About", "/about/"], ["How we test", null]]} graph={[{ "@type": "WebPage", name: "How we test", description: DESC, url: absolute("/how-we-test/") }]}>
      <p>{DESC}</p>
      <h2>What we record for every test</h2>
      <ul>
        <li>The date and local time, and the exact place (city and district, or the route for tests on the move).</li>
        <li>The phone model and its system version.</li>
        <li>The eSIM plan used and the network the phone connected to, with the generation shown (4G or 5G).</li>
        <li>Download and upload speed and latency, measured with a named speed test app, three times in a row; we publish the median.</li>
        <li>Notes on anything that affects the result: indoors or outdoors, crowds, weather, a moving train.</li>
      </ul>
      <h2>What a test does and does not tell you</h2>
      <p>A speed test shows what one phone measured at one place and time. Networks vary with location, time of day and load, so a result is an example, not a promise. We never describe coverage we have not checked, and guides without a test say so.</p>
      <h2>Results</h2>
      <p>Every measurement is published, dated, on <a href="/how-we-test/results/">our field test results</a>. Guides that rely on a test link to it.</p>
    </InfoPage>
  );
}
