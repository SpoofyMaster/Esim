// The content model of BleuSIM Travel Guides (SEO mission T10). Every article carries the same fields, validated
// here: an article missing a required field fails the build with a message naming the file and the field.
import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "must be a date written YYYY-MM-DD");
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lower-case words joined by hyphens, no year");

export const CATEGORIES = ["destinations", "esim", "roaming", "tips"] as const;
export const STATUSES = ["draft", "factcheck", "seo", "review", "published"] as const;

export const Source = z.object({
  id: z.number().int().positive(),
  title: z.string().min(3),
  url: z.url(),
  accessed: isoDate,
});
export const KeyFact = z.object({ label: z.string().min(2), value: z.string().min(1), source: z.number().int().positive() });
export const Faq = z.object({ q: z.string().min(5), a: z.string().min(10) });
export const FieldTest = z.union([
  z.object({ done: z.literal(false) }),
  z.object({ done: z.literal(true), date: isoDate, place: z.string().min(2), downloadMbps: z.number().positive(), notes: z.string().optional() }),
]);

export const Frontmatter = z.object({
  /** "article" (the default), "pillar" (/travel-guides/<country>/) or "data" (a page of original, dated data). */
  type: z.enum(["article", "pillar", "data"]).default("article"),
  /** Code in the editorial map (documentation/seo/10), e.g. "U1", "TR-02". */
  code: z.string().regex(/^[A-Z0-9]{1,3}(-[A-Z0-9]{1,2})?$/).optional(),
  title: z.string().min(10),
  metaDescription: z.string().min(50),
  slug,
  category: z.enum(CATEGORIES),
  /** URL slug of the country (/esim/<country>/); empty for universal guides. */
  country: slug.optional(),
  market: z.enum(["uk", "us", "both"]),
  primaryKeyword: z.string().min(3).transform((s) => s.trim().toLowerCase()),
  secondaryKeywords: z.array(z.string()).default([]),
  intent: z.enum(["informational", "commercial", "transactional"]),
  /** Short answer shown first (40 to 70 words, with a figure). */
  answer: z.string().min(20),
  keyFacts: z.array(KeyFact).min(1),
  factsVerifiedAt: isoDate,
  fieldTest: FieldTest.default({ done: false }),
  /** A real person with an author page (content/authors.yaml). */
  author: slug,
  reviewedBy: slug,
  datePublished: isoDate,
  dateModified: isoDate,
  sources: z.array(Source).min(1),
  faq: z.array(Faq).default([]),
  product: z.object({ country: slug, highlightPlan: z.string().regex(/^(\d+gb|unlimited)(-\d+d)?$/) }).optional(),
  relatedSlugs: z.array(slug).default([]),
  /** Publishing priority from the editorial map. */
  priority: z.enum(["P1", "P2", "P3"]).default("P2"),
  /** Pillar pages group their articles by theme. */
  theme: z.string().optional(),
  status: z.enum(STATUSES),
}).strict();
export type Frontmatter = z.infer<typeof Frontmatter>;

export const Author = z.object({
  id: slug,
  name: z.string().min(2),
  role: z.string().min(2),
  bio: z.string().min(20),
  /** Real travel experience, in the person's own words. */
  experience: z.string().optional(),
  photo: z.string().optional(),
  sameAs: z.array(z.url()).default([]),
  /** Only people who confirmed their details are shown and may sign an article. */
  confirmed: z.boolean(),
});
export type Author = z.infer<typeof Author>;
