<!-- Review written by relecteur-final on 08/12/2026 (production chain step 5, SEO mission T17). Inputs: content/briefs/how-to-activate-esim.md, content/factchecks/how-to-activate-esim.md (first pass, re-check, SEO pass), documentation/seo/09 (T10, T11, T13, T14, T17), documentation/seo/10 card U3, /editorial-policy/, content/authors.yaml, lib/legal.ts. -->
# Review: How to activate an eSIM on iPhone and Android, step by step (U3)

**Verdict: ready for Badr.** `status` moved from `factcheck` to `review`. Nothing blocks. I made one wording edit (point 9), no fact changed.

## Points

1. **T14 (`npx tsx scripts/seo.ts check`, run from `apps/web` on 08/12/2026): 0 errors, 0 warnings** for this article. No `[VERIFY]` left.
2. **T10 fields: complete.** Title 59 characters, meta description 153, answer with the iOS 17.4 step cited [1], 5 keyFacts each with a `source`, 18 sources all with `accessed: 2026-12-08`, 5 FAQ questions, `fieldTest.done: false`, `author`/`reviewedBy: badr`, `market: both`.
3. **Consistency with the fact check: OK.** Re-check: 14 ✅, 0 ❌, 0 `[VERIFY]`. I compared every step with the tables: iPhone install (QR in email, Camera, Settings path from the iOS 27 User Guide [16], manual entry), "may see" for the iOS 26 journey [3], iOS 26 arrival flow [15], Pixel steps [6] [17] and per-SIM Roaming [18], Samsung labels from the Sept 2026 UK page [14], restart [11], Data Roaming switch [12] [13], the five checks (Pixel: power off, not restart, 30 seconds [9]). All match. The plan-start sentence, the reinstall claim and the Terms link were removed after the first pass and are still absent.
4. **Quick answer matches the body.** Install at home on Wi-Fi; on landing, choose the eSIM for data and turn roaming on for that line only. The same per-line rule is in "What do I do when I land?", FAQ 3 and check 3, and it matches U1, U2 and TR-03.
5. **Citations, authors, statistics, Saily.** Every step carries `[n]`. No invented author, review, statistic or experience ("we tried" etc.); no screenshots claimed. No Saily mention or copy. No forbidden expression.
6. **BleuSIM facts.** "BleuSIM sends the QR code by email right after payment" matches the site's own text (`en.ts` `trustDelivery`, checked by the fact checker). The support address `contact@bleusim.com` (Before you start, FAQ 4) was added after the re-check and has no source in the article; it is now the address used throughout `lib/legal.ts` (the "[support email]" placeholder is gone) and in `authors.yaml`. The coordinator relayed that Badr confirmed it on 8 Dec 2026 in the project thread; I could not see that thread myself, so Badr only needs to confirm it as he reads. No plan, price or validity claim beyond that.
7. **Disclosure: done.** The template's `AuthorLine` shows "BleuSIM publishes this guide and sells travel eSIMs, including any BleuSIM plans shown here." on every guide.
8. **Neutrality and voice: good.** The steps are generic (any provider's QR code); FAQ 5 and the last section say "contact your eSIM provider", not BleuSIM only. UK and US iPhone labels are both given; the text says which page each set of labels follows and that labels change with version and region.
9. **My wording edit (no fact changed):** "Your home SIM stays in place" → "Your home line stays in place", because on eSIM-only phones (iPhone Air, US iPhone 14 and later, per U2) the home line is an eSIM, not a SIM card.
10. **Links (T13):** U2 and U1 linked; TR-V via the product box. U4, U7 and U8 are mandatory on card U3 but not written yet: put the links back when they exist (`relatedSlugs` still names `how-to-delete-esim`; the template skips it until then).
11. **Author: confirmed.** `content/authors.yaml` now has `confirmed: true` and a bio for `badr`.

## What Badr must do before publishing

1. **Confirm `contact@bleusim.com`** is the live support inbox (point 6). It is the address readers are told to email if they deleted their eSIM.
2. **Optional field data:** your own screenshots (model, OS version, date) of the iPhone, Pixel and Galaxy screens would make this guide stronger than the support pages it follows (brief).
3. **Set `status: published`** when you have read it. The Terms (`lib/legal.ts`) still have "[refund window]" and "[name and contact]" placeholders; the article no longer links to them, so this does not block U3.
