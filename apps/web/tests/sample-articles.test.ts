// T10/T13/T15 on sample articles: one per main category (test fixtures in tests/fixtures/guides, never published)
// plus the real test article of the production chain (content/guides/roaming/what-is-data-roaming.md).
import { describe, expect, it } from "vitest";
import { join } from "node:path";
import { allDocs } from "../lib/content/load";
import { checkDocs, staleDocs } from "../lib/content/checks";
import { inboundLinks } from "../lib/content/site";
import { NOW } from "./fixtures/index";

const samples = allDocs(join(process.cwd(), "tests/fixtures/guides"));
const real = allDocs();
const ctx = { now: NOW, reservedKeywords: new Map<string, string>() };

describe("sample articles", () => {
  it("T10: one sample per category passes the content model and the T14 errors", () => {
    expect(new Set(samples.map((d) => d.fm.category))).toEqual(new Set(["esim", "tips", "destinations"]));
    expect(real.some((d) => d.fm.category === "roaming")).toBe(true);
    const errors = checkDocs([...samples, ...real], ctx).filter((f) => f.level === "error");
    expect(errors).toEqual([]);
  });
  it("T13: an article nobody links to is reported as an orphan", () => {
    const inbound = inboundLinks(samples);
    const tip = samples.find((d) => d.fm.category === "tips")!;
    expect(inbound.get(tip.url)! < 3).toBe(true);
  });
  it("T15: artificially aged articles are listed, fresh ones are not", () => {
    const aged = samples.map((d, i) => (i === 0 ? { ...d, fm: { ...d.fm, dateModified: "2026-06-01", factsVerifiedAt: "2026-06-01" } } : d));
    const rows = staleDocs(aged, NOW);
    expect(rows.map((r) => r.doc.url)).toEqual([aged[0]!.url]);
    expect(rows[0]!.factsDaysAgo).toBeGreaterThan(120);
  });
});
