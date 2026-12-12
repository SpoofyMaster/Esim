---
title: "Example country guide for the build checks"
metaDescription: "Test fixture for the destination guides category: it is validated by the content model tests and is never part of the published site or its sitemaps."
slug: example-destination-guide
category: destinations
country: turkey
primaryKeyword: example country guide fixture
answer: "TEST FIXTURE, never published. This text exists so the build checks can validate one example article in this category. It has 2 numbered sources, 3 questions and 1 key fact, which is what the content model asks every BleuSIM guide to carry before review."
factsVerifiedAt: 2026-12-01
author: fixture-author
reviewedBy: fixture-reviewer
datePublished: 2026-12-01
dateModified: 2026-12-01
sources:
  - { id: 1, title: "Fixture source one", url: "https://example.com/one", accessed: 2026-12-01 }
  - { id: 2, title: "Fixture source two", url: "https://example.com/two", accessed: 2026-12-01 }
keyFacts:
  - { label: "Fixture fact", value: "Example value", source: 1 }
faq:
  - { q: "Is this a real article?", a: "No, it is a test fixture that is never published." }
  - { q: "Where does it live?", a: "In apps/web/tests/fixtures, outside the content folder." }
  - { q: "What does it check?", a: "That the content model accepts one article per category." }
intent: informational
market: both
images:
  - { file: "/media/airport-window-traveller-4x5-640.webp", alt: "A traveller at an airport window (test fixture)", credit: "BleuSIM", license: "BleuSIM own work" }
theme: connected
status: draft
---
Part of the [Turkey travel guide](/blog/turkey/). This fixture stands in for a country article [1], with figures sourced [2].
