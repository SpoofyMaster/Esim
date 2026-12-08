<!-- Review written by relecteur-final on 08/12/2026 (production chain step 5, SEO mission T17). Inputs: content/briefs/turkey-travel-tips.md, content/factchecks/turkey-travel-tips.md (first pass, re-check, SEO pass), documentation/seo/09 (T10, T11, T13, T14, T17), documentation/seo/10 card TR-03, /editorial-policy/, content/authors.yaml. -->
# Review: Turkey travel tips for first-timers: 14 things to know (TR-03)

**Verdict: ready for Badr.** `status` moved from `factcheck` to `review`. Nothing blocks. I made two wording edits to the quick answer (point 5), no fact changed.

## Points

1. **T14 (`npx tsx scripts/seo.ts check`, run from `apps/web` on 08/12/2026, after my edits): 0 errors, 0 warnings** for this article. No `[VERIFY]` left.
2. **T10 fields: complete.** Title 54 characters ("14" matches the 14 numbered tips), meta description 153, answer 67 words, 9 keyFacts each with a `source`, 12 sources all with `accessed: 2026-12-08`, 5 FAQ questions, `fieldTest.done: false`, `author`/`reviewedBy: badr`, `product: turkey / 10gb`.
3. **Consistency with the fact check: OK.** Re-check: 10 ✅, 0 ❌, 0 `[VERIFY]`. I compared the body, answer, keyFacts and FAQ with both tables: 90 days in 180, 150 days passport validity and 1 blank page, land-border stamp, currency rules (5,000 USD), FCDO update 18 November 2026, 10km Syria border, insurance "could be invalidated" [9], banknotes 5 to 200 lira, 50/100 USD notes, ID rule, mosque dress, Ramadan "may cause offence", photos, smoking, 112 from the Getting help page [10], Istanbulkart ₺46.20 from 20 July 2026 [11], iGA Wi-Fi, Türk Telekom SIM at the airport [12], Apple per-line roaming [8]. All match. The removed claims (card acceptance, mosque shoes and headscarves, BleuSIM network) are still absent.
4. **Quick answer matches the body** (after point 5): lira and US dollar notes (tips 5–6), Istanbulkart (tip 8), mosque dress (tip 11), passport (tip 10), mobile data before you fly (tips 4 and 14), 112.
5. **My wording edits to the answer (no fact changed):**
   - "First-timers in Turkey most often get four things wrong: …" was an unsourced statistic-like claim. Now: "On a first trip to Turkey, four things are worth sorting out early: money, transport, mosque visits and getting online."
   - "set up an eSIM before you fly" → "set up mobile data before you fly". Tip 14 gives three neutral options (eSIM, airport Wi-Fi, local SIM); the answer no longer pushes one.
6. **Citations, authors, statistics, Saily.** Every rule and figure carries `[n]`. Our own advice is labelled as such ("Our advice, not a rule", FAQ 2). No invented author, review, statistic or experience. No Saily mention or copy. No forbidden expression.
7. **Small points, not blocking:**
   - Tip 14 table, local SIM row: Turkcell and Vodafone are named as sellers with no source of their own ([12] is Türk Telekom). The fact checker marked it ✅ and suggests MCKS as an optional citation (it is source [14] in TR-P).
   - Intro anchor "our complete guide to staying connected in Turkey": "complete" is a mild unproven claim. Badr may drop the word.
   - Tip 14 heading "Be online before you leave the plane" sits above a table that includes airport Wi-Fi (after leaving the plane). Fine as a goal, but Badr may prefer "Be online from arrival".
   - Three "is planned" mentions (visa guide, Uber guide, tipping guide). Fine if those guides will come; otherwise drop the sentences.
8. **BleuSIM facts and disclosure.** One BleuSIM plan (10 GB, 30 days) through `<PlanPrice>` only (BLS-TR-10GB-30D, `validated`); "data only, your UK number stays on your home SIM" matches the price list. The shop page link says it "lists the plans" (the unconfirmed network claim is gone). **Disclosure: done**, via the template's `AuthorLine` on every guide.
9. **Neutrality and safety: good.** Safety lines quote FCDO only, with "we do not add our own assessment". Tipping says plainly that no official guidance was found.
10. **Links (T13):** TR-P in the first 150 words, TR-V, TR-04, TR-05, TR-02 and U3 linked. TR-10, TR-12 and TR-07 are plain text ("is planned"): link them when written.
11. **Author: confirmed.** `content/authors.yaml` now has `confirmed: true` and a bio for `badr`.

## Later edit (08/12/2026)

During the TR-05 review, tip 8 was reworded: "Where to buy one, what the card costs and how to top it up are in our Istanbulkart guide" became "Fares, tourist passes and how to top the card up are in our Istanbulkart guide", because TR-05 gives no card price. No fact changed.

## What Badr must do before publishing

1. **Read the edited answer** (point 5) and decide on the small points in 7.
2. **Publish order:** the pillar TR-P is the first link; publish it first or together.
3. **Set `status: published`** when happy. Lira figures (Istanbulkart ₺46.20) change often: re-check at each `stale` alert or when IETT publishes a new tariff.
