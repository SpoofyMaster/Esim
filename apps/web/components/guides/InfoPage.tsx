// Shell of the English-only trust pages (About, editorial policy, how we test, authors): SEO mission T12.
import { CommerceShell } from "@/components/commerce/Shell";
import { Breadcrumbs } from "@/components/guides/GuideParts";
import { jsonLd } from "@/lib/brand";

export function InfoPage({ title, crumbs, graph, children }: { title: string; crumbs: [string, string | null][]; graph: object[]; children: React.ReactNode }) {
  return (
    <CommerceShell lang="en">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight">{title}</h1>
      <div className="guide-prose mt-6">{children}</div>
    </CommerceShell>
  );
}
export const enOnly = () => [{ lang: "en" }];
