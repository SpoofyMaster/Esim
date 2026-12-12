// content/coverage.csv must match what is live (brief 14, B8). Regenerate with `npx tsx scripts/seo.ts coverage`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { coverageCsv } from "../lib/content/site";

describe("coverage table", () => {
  it("content/coverage.csv is up to date", () => {
    expect(readFileSync(join(process.cwd(), "content", "coverage.csv"), "utf8")).toBe(coverageCsv());
  });
});
