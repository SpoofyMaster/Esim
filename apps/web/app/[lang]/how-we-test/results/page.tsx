// Field test results (SEO mission T16): original, dated measurements, from content/data/field-tests.yaml.
// Out of the index while it has no data.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoPage, enOnly } from "@/components/guides/InfoPage";
import { fmtDate } from "@/components/guides/GuideParts";
import { dataFile, type FieldTestRow } from "@/lib/content/pages";
import { absolute, robotsFor } from "@/lib/seo";

type P = { params: Promise<{ lang: string }> };
export const dynamicParams = false;
export const generateStaticParams = enOnly;
const DESC = "Mobile data speeds BleuSIM measured on site, with the date, place, network, phone and app of every test.";
export async function generateMetadata({ params }: P): Promise<Metadata> {
  if ((await params).lang !== "en") return {};
  const d = dataFile<FieldTestRow>("field-tests");
  return { title: "Field test results", description: DESC, alternates: { canonical: absolute("/how-we-test/results/") }, robots: d.published ? robotsFor("en", "/how-we-test/results/") : { index: false, follow: true } };
}
export default async function Page({ params }: P) {
  if ((await params).lang !== "en") notFound();
  const d = dataFile<FieldTestRow>("field-tests");
  return (
    <InfoPage title="Field test results" crumbs={[["Home", "/"], ["How we test", "/how-we-test/"], ["Results", null]]} graph={d.rows.length ? [{ "@type": "Dataset", name: "BleuSIM field test results", description: DESC, url: absolute("/how-we-test/results/"), ...(d.updated ? { dateModified: d.updated } : {}) }] : []}>
      <p>{DESC} Method: <a href="/how-we-test/">how we test</a>.</p>
      {d.updated && <p>Updated <time dateTime={d.updated}>{fmtDate(d.updated)}</time>.</p>}
      {d.rows.length ? (
        <div className="table-wrap"><table>
          <thead><tr>{["Date", "Place", "Network", "Download", "Upload", "Latency", "Phone", "App"].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{d.rows.map((r) => <tr key={r.date + r.place}><th scope="row"><time dateTime={r.date}>{fmtDate(r.date)}</time></th><td>{r.place}</td><td>{r.network}</td><td>{r.downloadMbps} Mbps</td><td>{r.uploadMbps ? `${r.uploadMbps} Mbps` : "–"}</td><td>{r.latencyMs ? `${r.latencyMs} ms` : "–"}</td><td>{r.device}</td><td>{r.app}</td></tr>)}</tbody>
        </table></div>
      ) : <p>No field test has been published yet. Results appear here as soon as they are measured.</p>}
    </InfoPage>
  );
}
