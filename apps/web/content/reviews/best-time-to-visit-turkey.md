<!-- Review written by relecteur-final on 08/12/2026 (production chain step 5, SEO mission T17). Inputs: content/briefs/best-time-to-visit-turkey.md, content/factchecks/best-time-to-visit-turkey.md (fact check, SEO pass), documentation/seo/09 (T10, T11, T13, T14, T17), documentation/seo/10 card TR-04, /editorial-policy/. -->
# Review: Best time to visit Turkey and Cappadocia, month by month (TR-04)

**Verdict: ready for Badr (re-review 08/12/2026).** `status` moved from `factcheck` to `review`. The blocking item (point 1) was fixed by the coordinator; the disclosure is now in the template. I made two wording edits (point 9), no fact changed.

## Blocking (resolved)

1. **Resolved 08/12/2026:** the coordinator deleted the sentence; I checked that the data-plan section now only states validated price-list facts (plan sizes, 30-day validity, the 7-day unlimited rule). Original finding: **Unconfirmed BleuSIM fact stated as settled** ("Which data plan fits your season and trip length?", paragraph under the table): "The 30-day plans cover a long stay or two short ones in the same month." The fact check covered plan sizes, the 30-day validity and the unlimited rule, not this sentence. The draft Terms (`lib/legal.ts`, section 5) say a plan starts when the eSIM first connects (or at the end of an activation window) and that "Validity runs from activation". So two trips work only if both fall inside 30 days of that first connection, not "in the same month", and the Terms still carry placeholders (e.g. "[refund window]"), so the rule is not final. Fix chosen: sentence deleted.

## Points

2. **T14 (`npx tsx scripts/seo.ts check`, run from `apps/web` on 08/12/2026, re-run after the fix): 0 errors, 0 warnings** for this article. No `[VERIFY]`.
3. **T10 fields: complete.** Title 56 characters, meta description 155, answer with sourced figures, 8 keyFacts each with a `source`, 12 sources with `accessed: 2026-12-08`, 5 FAQ questions, `fieldTest.done: false`, `author`/`reviewedBy: badr`, `product: turkey / 10gb`.
4. **Consistency with the fact check: OK.** 34 ✅, 0 ❌. The four ⚠️ are handled in the text: [4] now follows "Cappadocia is driest in late summer and early autumn" in the answer; source [6] uses the final `/blog/` URL; the last line no longer cites [1] as a forecast; the June/September paragraph no longer calls Istanbul "mild" in June. I spot-checked the answer, keyFacts and FAQ against the table (22.3 / 25.9°C, 34.2 / 34.1°C, 33.3°C and 0.45 days, -0.1 / 21.4 / -3.6°C, 9.6°C and about 16 days, 29.7°C, bayram dates 9-11 March and 16-19 May 2027): all match.
5. **Quick answer matches the body.** April to June and September to October; Istanbul, Antalya and Cappadocia figures are the same as in the sections and table.
6. **Citations.** Every figure carries `[n]`. One small gap: "GoTürkiye, Turkey's official tourism site" (Cappadocia section, keyFact label) is confirmed in the fact check by TGA's "About us" page, which is not in `sources:`. Not blocking; Badr may add it as a source.
7. **No invented author, review, statistic or experience. No Saily copy.** The text says openly where no official data exists (sea temperature, crowds and hotel prices) and gives no number there. No forbidden expression; "unlimited" has its rule in the same row and paragraph.
8. **BleuSIM facts and disclosure.** 5 / 10 / 20 GB for 30 days and the 7-day unlimited rule match `price-list.json` (all `validated`); prices only through `<PlanPrice>`. With point 1 deleted, nothing about BleuSIM goes beyond the price list. **Disclosure: done (08/12/2026).** The guide template's `AuthorLine` (`components/guides/GuideParts.tsx`) now shows on every guide: "BleuSIM publishes this guide and sells travel eSIMs, including any BleuSIM plans shown here."
9. **My wording edits (no fact changed):**
   - "If you want to combine…" paragraph: the sentence "June and September are the months when Istanbul is warm in June and mild in September, …" was hard to read. Now: "…look at June or September. According to the averages below, Istanbul is warm in June and mild in September, the coast is warm, and Cappadocia has fewer rainy days than in spring [1] [2] [4]."
   - "May, the wettest month" → "May, the wettest month by rainfall" (fact check optional point 5: March has slightly more rainy days).
10. **Neutrality and voice: good.** Plain English, region by region, no sales wording; the data-plan section says the plan depends on trip length, not the month, and sends the method to TR-02.
11. **Links (T13):** pillar TR-P in the first 150 words; TR-02, TR-03, TR-05 linked; TR-V via the product box. TR-11 (7-day itinerary) is not written: "A 7-day Turkey itinerary is in preparation" is plain text. Link it when TR-11 exists, or drop the sentence if it will not come soon.

## What Badr must do before publishing

1. ~~Have point 1 fixed.~~ **Done 08/12/2026** (sentence deleted; status `review`).
2. ~~Confirm your author profile.~~ **Done 08/12/2026** (`content/authors.yaml`: bio written, `confirmed: true`).
3. ~~Decide the site-wide disclosure.~~ **Done 08/12/2026** (template `AuthorLine`).
4. **Watch the 2027 Kurban Bayramı bridge:** if the government announces a 9-day holiday, update the holiday section (fact check open item).
5. **Set `status: published`** only after 2, and after TR-P is published (the pillar link is the article's first link).
