// T14: each quality rule is triggered by a fixture that breaks only that rule.
import { describe, expect, it } from "vitest";
import { checkDocs, type CheckContext } from "../lib/content/checks";
import { urlOf, type Doc } from "../lib/content/load";
import { Frontmatter } from "../lib/content/schema";
import { NOW, validFrontmatter } from "./fixtures/index";

const BODY = "Roaming is charged by your home carrier when you use a foreign network [1]. Rates are set per country [2].";
const ctx: CheckContext = { now: NOW, reservedKeywords: new Map([["esim turkey", "/esim/turkey/"], ["turkey esim", "/esim/turkey/"]]) };
function doc(over: Record<string, unknown> = {}, body = BODY): Doc {
  const fm = Frontmatter.parse({ ...validFrontmatter(), ...over });
  return { file: `guides/${fm.slug}.md`, fm, body, url: urlOf(fm) };
}
const rules = (d: Doc[], level = "error") => checkDocs(d, ctx).filter((f) => f.level === level).map((f) => f.rule);

describe("quality checks (T14)", () => {
  it("the valid fixture has no error and no warning", () => {
    expect(checkDocs([doc()], ctx)).toEqual([]);
  });
  const cases: [string, Record<string, unknown>, string?][] = [
    ["answer-length", { answer: "Roaming costs 2 pounds a day in this short fixture answer." }],
    ["answer-figure", { answer: "Data roaming means using mobile data on a foreign network. Carriers charge for it by the day, by the megabyte or through a bundle, and the rate depends on the country you visit, so check the price page of your carrier before you leave and switch data off when you do not need it abroad." }],
    ["sources", { sources: [{ id: 1, title: "Only one", url: "https://example.com/one", accessed: "2026-12-01" }] }, "Only source [1] is cited here."],
    ["facts-age", { factsVerifiedAt: "2026-06-01" }],
    ["markers", {}, `${BODY} [VERIFY price]`],
    ["hard-coded-price", {}, `${BODY}\n\nIt costs £2.50 a day.`],
    ["tested-title", { title: "Data roaming tested in Spain" }],
    ["forbidden", {}, `${BODY} This plan works everywhere.`],
    ["unlimited-rule", {}, `${BODY}\n\nThis plan gives unlimited data.`],
    ["cannibalisation", { primaryKeyword: "turkey esim" }],
    ["pillar-link", { category: "destinations", country: "turkey", slug: "istanbul-esim" }],
    ["theme", { country: "turkey" }],
    ["images", { images: [] }],
    ["images", { images: [{ file: "/media/does-not-exist.webp", alt: "A missing image for the test", credit: "BleuSIM", license: "BleuSIM own work" }] }],
  ];
  for (const [rule, over, body] of cases) {
    it(`flags ${rule}`, () => expect(rules([doc(over, body)])).toContain(rule));
  }
  it("accepts a sourced operator price and a qualified unlimited", () => {
    expect(rules([doc({}, `${BODY}\n\nThe carrier charges £2.50 a day [1].\n\nUnlimited plans run at full speed, then speed is reduced after 2 GB per day [2].`)])).toEqual([]);
  });
  it("flags one fact with two values in the same country (brief 14, B8)", () => {
    const fact = (value: string) => ({ country: "turkey", theme: "connected", keyFacts: [{ label: "Phone brought from abroad", value, source: 1 }] });
    expect(rules([doc(fact("120 days")), doc({ ...fact("365 days"), slug: "roaming-explained", primaryKeyword: "other keyword" })])).toContain("fact-consistency");
  });
  it("flags the same keyword on two articles", () => {
    expect(rules([doc(), doc({ slug: "roaming-explained" })])).toContain("cannibalisation");
  });
  it("warns about FAQ count, title and meta length, inbound links", () => {
    const d = doc({ faq: [], title: "What is data roaming, how carriers bill it, and how to avoid surprise bills abroad", metaDescription: "Too short a description for the search result snippet here." });
    const w = checkDocs([d], { ...ctx, inbound: new Map([[d.url, 1]]) }).filter((f) => f.level === "warning").map((f) => f.rule);
    expect(w).toEqual(expect.arrayContaining(["faq-count", "title-length", "meta-length", "inbound-links"]));
  });
});
