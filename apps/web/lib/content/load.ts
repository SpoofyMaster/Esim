// Reads BleuSIM Travel Guides from content/ (SEO mission T10). Pure Node: used by the pages at build time, by the
// quality checks (T14), the links report (T13), the stale report (T15) and the sitemaps (T7).
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { parse as parseYaml } from "yaml";
import { z } from "zod";
import { Author, Frontmatter } from "./schema";

export const CONTENT_DIR = join(process.cwd(), "content");

export interface Doc {
  file: string; // relative to content/
  fm: Frontmatter;
  body: string; // Markdown
  url: string; // /travel-guides/.../
}

export class ContentError extends Error {}

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".md") && !e.name.startsWith("_") ? [join(dir, e.name)] : []));
}

export function urlOf(fm: Pick<Frontmatter, "type" | "category" | "country" | "slug">) {
  if (fm.type === "pillar") return `/travel-guides/${fm.country}/`;
  if (fm.category === "destinations") return `/travel-guides/${fm.country}/${fm.slug}/`;
  return `/travel-guides/${fm.category}/${fm.slug}/`;
}

/** Splits "---\nyaml\n---\nbody". */
export function splitFrontmatter(src: string, file: string) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(src);
  if (!m) throw new ContentError(`${file}: the file must start with a "---" front matter block`);
  return { yaml: m[1]!, body: m[2]! };
}

/** Parses and validates one article. Throws a ContentError that names the file and every bad field. */
export function parseDoc(src: string, file: string): Doc {
  const { yaml, body } = splitFrontmatter(src, file);
  let raw: unknown;
  try { raw = parseYaml(yaml); } catch (e) { throw new ContentError(`${file}: front matter is not valid YAML (${(e as Error).message})`); }
  const r = Frontmatter.safeParse(raw);
  if (!r.success) {
    const rec = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
    const missing = (i: z.core.$ZodIssue) => i.path.length === 1 && rec[String(i.path[0])] === undefined;
    const lines = r.error.issues.map((i) => `  - ${i.path.join(".") || "(root)"}: ${missing(i) ? "required field is missing" : i.message}`);
    throw new ContentError(`${file}: invalid front matter\n${lines.join("\n")}`);
  }
  const fm = r.data;
  if (fm.category === "destinations" && !fm.country) throw new ContentError(`${file}: country is required for category "destinations"`);
  if (fm.type === "pillar" && fm.slug !== fm.country) throw new ContentError(`${file}: a pillar's slug must be its country (${fm.country})`);
  return { file, fm, body: body.trim(), url: urlOf(fm) };
}

let cache: Doc[] | null = null;
/** Every article in content/guides, whatever its status (cached for one build). */
export function allDocs(dir = join(CONTENT_DIR, "guides")): Doc[] {
  if (cache && dir === join(CONTENT_DIR, "guides")) return cache;
  const docs = walk(dir).map((f) => parseDoc(readFileSync(f, "utf8"), relative(CONTENT_DIR, f)));
  const seen = new Map<string, string>();
  for (const d of docs) {
    const prev = seen.get(d.url);
    if (prev) throw new ContentError(`${d.file}: same address ${d.url} as ${prev}`);
    seen.set(d.url, d.file);
  }
  if (dir === join(CONTENT_DIR, "guides")) cache = docs;
  return docs;
}

/** Drafts are shown only in a local preview build (BLEUSIM_DRAFTS=1); they are never indexed. */
export const SHOW_DRAFTS = process.env.BLEUSIM_DRAFTS === "1";
/** The articles the site renders: published ones (plus drafts in a local preview). */
export const visibleDocs = () => allDocs().filter((d) => d.fm.status === "published" || SHOW_DRAFTS);
export const publishedDocs = () => allDocs().filter((d) => d.fm.status === "published");

let authorCache: Author[] | null = null;
export function authors(): Author[] {
  if (authorCache) return authorCache;
  const f = join(CONTENT_DIR, "authors.yaml");
  const raw = existsSync(f) ? parseYaml(readFileSync(f, "utf8")) : [];
  const r = z.array(Author).safeParse(raw ?? []);
  if (!r.success) throw new ContentError(`authors.yaml: ${r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
  authorCache = r.data;
  return r.data;
}
export const authorById = (id: string) => authors().find((a) => a.id === id) ?? null;
/** Author pages exist only for people who confirmed their details (never an invented profile). */
export const confirmedAuthors = () => authors().filter((a) => a.confirmed);

/** Words in a Markdown text (front matter excluded), for the table of contents rule and the answer length. */
export const wordCount = (s: string) => (s.replace(/<[^>]+>/g, " ").match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) ?? []).length;
