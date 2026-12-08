<!-- Review written by relecteur-final on 08/12/2026 (production chain step 5, SEO mission T17). Inputs: content/briefs/istanbulkart.md, content/factchecks/istanbulkart.md (first pass, re-check, SEO pass), documentation/seo/09 (T10, T11, T13, T14, T17), documentation/seo/10 card TR-05, /editorial-policy/, content/authors.yaml. -->
# Review: Istanbulkart: fares, top-ups and how to use it (TR-05)

**Verdict: ready for Badr.** `status` moved from `factcheck` to `review`. Nothing blocks. I changed the title so it no longer promises what the article cannot yet give (point 1), plus three related wording edits; no fact changed.

## Points

1. **Title no longer overpromises.** The card / keyword-map title was "Istanbulkart: how to buy, top up and use it". After the fact check, the card price, ticket machines, bank-card gates and where the tourist pass is sold were all removed as unsourced (istanbulkart.istanbul and metro.istanbul did not answer). The "Where can I buy" section now only names Belbim's authorised channels [4], so "how to buy" promised more than the page delivers. New title (46 characters, keyword first): **"Istanbulkart: fares, top-ups and how to use it"**. Updated to match: the TR-05 row in `keyword-map.csv`, and the TR-P anchor in "Planning the rest of your trip". `documentation/seo/10` (card TR-05) still has the old title: it is Badr's document, so I did not touch it. Badr can restore "how to buy" once the card price and machines are sourced from an official page.
2. **Quick answer: does not overpromise.** It says what the card is, how you use it (load lira, tap), and the dated fares (TRY 46.20, 34.40, 65.00, from 20 July 2026 [2]). Nothing about buying or the card price. It matches the fare table, the limited-use ticket table and the bank-card section.
3. **Related wording edits (no fact changed):**
   - TR-03 tip 8 said "Where to buy one, what the card costs and how to top it up are in our Istanbulkart guide". TR-05 does not give the card price. Now: "Fares, tourist passes and how to top the card up are in our Istanbulkart guide".
   - FAQ 4 asked "Do children need their own İstanbulkart?" but the answer (sourced to [2]) only says children aged 7 and over pay a fare. The question is now "Do children pay on Istanbul public transport?", which the answer does answer.
4. **T14 (`npx tsx scripts/seo.ts check`, run from `apps/web` on 08/12/2026, after the edits): 0 errors, 0 warnings** for this article and site-wide. `links`: no orphans, no repeated anchors.
5. **T10 fields: complete.** Meta description 155 characters (it promises fares, transfers, tourist passes, bank cards and the top-up app, all delivered), answer within limits, 8 keyFacts each with a `source`, 5 sources with `accessed: 2026-12-08`, 5 FAQ questions, `fieldTest.done: false`, `author`/`reviewedBy: badr`.
6. **Consistency with the fact check: OK.** Re-check: 0 ❌, 0 ⚠️ open, no `[VERIFY]`. I compared every figure with the tables: fares and transfers, Metrobüs and Marmaray ranges, ferries, limited-use tickets (65 / 120 / 275 / 530), bank cards at the limited-use tariff with no transfer discount, tourist passes (615 / 1,380 / 3,080 / 4,000 / 6,160 and 30 / 70 / 150 / 200 / 300 passes), airport lines (92.40, HVL 350 to 530, metro 37.40 to 73.19, Sabiha Gökçen lines), night fares, the 30-minute repeat rule, Belbim terms 4.4, 4.13, 4.14, 4.18, 4.27, and the app listing. All match, and every fare carries its date.
7. **Citations, authors, statistics, Saily.** Every fare and rule carries `[n]`; advice is phrased as advice ("Keep the balance low if you do not register the card", "plan on one card each", following [4] 4.14). No invented author, review, statistic or experience; no Saily copy; no forbidden expression.
8. **BleuSIM and disclosure.** BleuSIM appears only in "Before you land" ("its price comes from our price list") and the product box; no hand-written price, no unconfirmed BleuSIM fact. **Disclosure: done** via the template's `AuthorLine`.
9. **Neutrality (small point, not blocking):** "Before you land" offers only a travel eSIM for getting online. The per-line roaming note implies the home plan, but local SIMs and Wi-Fi are not mentioned. Badr may add "For roaming, local SIM and Wi-Fi options, see our guide to internet in Turkey" (pillar link, new anchor).
10. **Content gaps to fill later from official pages** (fact check): card price, ticket machines and how to pay at them, which gates take bank cards (foreign cards included), where the tourist pass is sold, and whether the app works outside the Turkish App Store. Readers will look for these; once they are sourced, the title can say "how to buy" again.
11. **Links (T13):** TR-P (first 150 words), TR-03, U3, U1 linked; TR-V via the product box. TR-08 and TR-10 are plain text "(both coming soon)": link them and drop "(both coming soon)" when they are written.
12. **Author: confirmed** (`content/authors.yaml`, `confirmed: true`).

## What Badr must do before publishing

1. **Accept or change the new title** (point 1), and update card TR-05 in `documentation/seo/10` if you keep it.
2. **Optional:** read istanbulkart.istanbul / metro.istanbul yourself for the card price and machines (point 10).
3. **Set `status: published`** when happy. Fares change when İBB passes a new tariff: re-check at each `stale` alert.
