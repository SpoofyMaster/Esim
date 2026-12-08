// Which Travel Guides pages are built, and what each address shows. English only at launch (SEO mission T4):
// these pages carry no hreflang.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { CONTENT_DIR, visibleDocs, allDocs, ContentError, SHOW_DRAFTS, type Doc } from "./load";
import { checkDocs } from "./checks";
import { checkContext } from "./site";
import { authorById } from "./load";

export type GuidePage =
  | { kind: "section"; id: "esim" | "roaming" | "tips" }
  | { kind: "doc"; doc: Doc }
  | { kind: "data"; id: "uk-roaming-costs" };

export function guidePages(): { path: string[]; page: GuidePage }[] {
  assertPublishable();
  const out: { path: string[]; page: GuidePage }[] = (["esim", "roaming", "tips"] as const).map((id) => ({ path: [id], page: { kind: "section", id } }));
  // The UK roaming costs data page always exists (T16), even before it has data.
  out.push({ path: ["roaming", "uk-roaming-costs"], page: { kind: "data", id: "uk-roaming-costs" } });
  for (const d of visibleDocs()) {
    const path = d.url.split("/").filter(Boolean).slice(1);
    if (path.join("/") === "roaming/uk-roaming-costs") continue;
    out.push({ path, page: { kind: "doc", doc: d } });
  }
  return out;
}
export const guidePage = (path: string[]) => guidePages().find((p) => p.path.join("/") === path.join("/"))?.page ?? null;

let checked = false;
/** The build fails when a PUBLISHED article breaks a T14 rule or names an author who hasn't confirmed their
 * details. Drafts are checked by `npm run content:check` instead. */
export function assertPublishable() {
  if (checked) return;
  checked = true;
  const published = allDocs().filter((d) => d.fm.status === "published");
  const errors = checkDocs(published, checkContext()).filter((f) => f.level === "error").map((f) => `${f.file}: [${f.rule}] ${f.message}`);
  for (const d of published) for (const who of [d.fm.author, d.fm.reviewedBy]) {
    const a = authorById(who);
    if (!a?.confirmed) errors.push(`${d.file}: [author] "${who}" has no confirmed author page (content/authors.yaml)`);
  }
  if (errors.length) throw new ContentError(`Travel Guides: ${errors.length} problem(s) block publication:\n${errors.join("\n")}`);
}

export interface RoamingRow { carrier: string; destination: string; dailyCost: string; conditions: string; checkedOn: string; sourceUrl: string }
export interface FieldTestRow { date: string; place: string; country: string; network: string; downloadMbps: number; uploadMbps?: number; latencyMs?: number; device: string; app: string }
/** A data file (content/data/<name>.yaml). `published: true` is set by PATRIS only, after the fact check: until
 * then the page is noindex and out of the sitemap, like a draft article. */
export function dataFile<T>(name: string): { updated: string | null; rows: T[]; published: boolean } {
  const f = join(CONTENT_DIR, "data", `${name}.yaml`);
  if (!existsSync(f)) return { updated: null, rows: [], published: false };
  const raw = parseYaml(readFileSync(f, "utf8")) as { updated?: string | null; rows?: T[]; published?: boolean } | null;
  const rows = raw?.rows ?? [];
  const published = raw?.published === true && rows.length > 0;
  // Unpublished data is shown only in a local preview build (BLEUSIM_DRAFTS=1), like draft articles.
  return { updated: raw?.updated ?? null, rows: published || SHOW_DRAFTS ? rows : [], published };
}
