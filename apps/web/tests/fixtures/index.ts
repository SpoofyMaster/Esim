// A complete, valid article used by the tests. Its content is a test fixture, never published.
export const NOW = new Date("2026-12-07T12:00:00Z");
export const validFrontmatter = () => ({
  type: "article",
  title: "What is data roaming and what does it cost",
  metaDescription: "Data roaming explained: what it is, how UK and US carriers charge for it abroad and how to avoid surprise bills, with dated sources for every figure.",
  slug: "what-is-data-roaming",
  category: "roaming",
  market: "both",
  primaryKeyword: "what is data roaming",
  intent: "informational",
  answer: "Data roaming means using mobile data on a foreign network. Carriers charge for it by the day, by the megabyte or through a bundle, and the rate depends on the country you visit. Test fixture figure: 2 sources are listed below, and the facts were checked on 1 December 2026 for this example.",
  keyFacts: [{ label: "Fixture fact", value: "Example value", source: 1 }],
  factsVerifiedAt: "2026-12-01",
  author: "fixture-author",
  reviewedBy: "fixture-reviewer",
  datePublished: "2026-12-01",
  dateModified: "2026-12-01",
  sources: [
    { id: 1, title: "Fixture source one", url: "https://example.com/one", accessed: "2026-12-01" },
    { id: 2, title: "Fixture source two", url: "https://example.com/two", accessed: "2026-12-01" },
  ],
  faq: [
    { q: "Is roaming charged by the day?", a: "Often it is, depending on the carrier [1]." },
    { q: "Can I turn roaming off?", a: "Yes, in the phone's mobile data settings." },
    { q: "Does Wi-Fi count as roaming?", a: "No, Wi-Fi does not use the mobile network." },
  ],
  images: [{ file: "/media/airport-window-traveller-4x5-640.webp", alt: "A traveller at an airport window (test fixture)", credit: "BleuSIM", license: "BleuSIM own work" }],
  status: "draft",
});
