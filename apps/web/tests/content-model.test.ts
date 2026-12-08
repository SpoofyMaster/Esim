// T10: an article missing a field fails with a message naming the file and the field.
import { describe, expect, it } from "vitest";
import { stringify } from "yaml";
import { parseDoc, ContentError } from "../lib/content/load";
import { validFrontmatter } from "./fixtures/index";

const md = (fm: object, body = "Body.") => `---\n${stringify(fm)}---\n${body}\n`;

describe("content model (T10)", () => {
  it("accepts a complete article", () => {
    const d = parseDoc(md(validFrontmatter()), "guides/roaming/x.md");
    expect(d.url).toBe("/travel-guides/roaming/what-is-data-roaming/");
  });
  for (const field of ["title", "metaDescription", "slug", "author", "reviewedBy", "factsVerifiedAt", "sources", "status", "answer", "keyFacts"]) {
    it(`names the missing field "${field}"`, () => {
      const fm = validFrontmatter() as Record<string, unknown>;
      delete fm[field];
      expect(() => parseDoc(md(fm), "guides/roaming/x.md")).toThrow(ContentError);
      expect(() => parseDoc(md(fm), "guides/roaming/x.md")).toThrow(new RegExp(`guides/roaming/x\\.md[\\s\\S]*${field}: required field is missing`));
    });
  }
  it("rejects an unknown field and a badly written date", () => {
    expect(() => parseDoc(md({ ...validFrontmatter(), rating: 5 }), "f.md")).toThrow(/rating|unrecognized/i);
    expect(() => parseDoc(md({ ...validFrontmatter(), dateModified: "07/12/2026" }), "f.md")).toThrow(/dateModified: must be a date written YYYY-MM-DD/);
  });
  it("requires a country for a destination article", () => {
    expect(() => parseDoc(md({ ...validFrontmatter(), category: "destinations" }), "f.md")).toThrow(/country is required/);
  });
});
