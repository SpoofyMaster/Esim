<!-- Review written by relecteur-final on 08/12/2026 (production chain step 5, SEO mission T17). Inputs: content/briefs/is-my-phone-esim-compatible.md, content/factchecks/is-my-phone-esim-compatible.md (first pass, re-check, final line, SEO pass), documentation/seo/09 (T10, T11, T13, T14, T17), documentation/seo/10 card U2, /editorial-policy/. -->
# Review: Is my phone eSIM compatible? iPhone, Galaxy and Pixel lists (U2)

**Verdict: ready for Badr.** `status` moved from `factcheck` to `review`. Nothing blocks; points 6 and 7 are small wording choices for Badr.

## Points

1. **T14 (`npx tsx scripts/seo.ts check`, run from `apps/web` on 08/12/2026): 0 errors, 0 warnings** for this article. No `[VERIFY]`, no `*#06#` left.
2. **T10 fields: complete.** Title 59 characters, meta description 153, answer with sourced models and paths plus "List checked 8 December 2026", 7 keyFacts each with a `source`, 18 sources all with `accessed: 2026-12-08`, 5 FAQ questions, `fieldTest.done: false`, `author`/`reviewedBy: badr`, `market: both`.
3. **Consistency with the fact check: OK.** First pass ❌ (`*#06#` shows an EID) and re-check ❌ (Ofcom "since December 2021") are both closed; final line: 0 ❌, no `[VERIFY]`. I compared the iPhone table, China mainland exception, Samsung UK list (S, S FE, Z, A with regional limits, XCover), Note20 (Samsung US), Pixel table, Pixel 10 US eSIM-only, lock and unlock sections (Apple, Google, Samsung [15], FCC/CTIA [16], Ofcom 2021/22 [17]) and Xiaomi [18] with the tables: all match. FAQ 4 now cites [12] and the Pixel 10 exception [11], so it no longer contradicts the keyFact.
4. **Quick answer matches the body.** Two conditions (eSIM support, not carrier-locked), first iPhones, first Galaxy phones, Pixel 4 and later, and the EID check paths for iPhone [5] and Pixel [12], all as in the sections below.
5. **Citations, authors, statistics, Saily.** Every model list, menu path and rule carries `[n]`. No invented author, review, statistic or experience; no Saily mention or copy. No forbidden expression. The title says "lists", not "complete list", which fits a page that covers three makers and says so.
6. **One unsourced figure (wording, not blocking):** "30 seconds" in the intro ("the 30-second check") and the H2 "How do I check if my phone supports eSIM in 30 seconds?". It is a figure of speech, not a measured time. Badr may keep it or change it to "quick check" (the H2 change would also change the table of contents anchor; no internal link uses it today).
7. **Optional tidy-up:** the title of source [7] says "updated 16 September 2026", while the page footer says April 2026 (fact check). The body says "page header dated 16 September 2026", which is exact; the source title can say the same.
8. **BleuSIM facts and disclosure.** The body does not name BleuSIM. The last section says the Turkey eSIM plans page shows the compatibility reminder before you buy (true: `PlanPicker` shows `compatTitle` / `compatBody`, whose wording the fact check approved) and quotes Terms section 4 (checked against `lib/legal.ts`). No price, no plan claim. The product box comes from the template. **Disclosure: done (08/12/2026).** The guide template's `AuthorLine` (`components/guides/GuideParts.tsx`) now shows on every guide: "BleuSIM publishes this guide and sells travel eSIMs, including any BleuSIM plans shown here."
9. **Neutrality: good.** Each maker's list is quoted from its own page; the text says what the makers do not offer (no official Android lock-status menu) and sends readers to their carrier. No product push.
10. **Plain English, UK and US readers: good.** Short numbered steps; UK and US iPhone labels both given ("Mobile" / "Cellular"); UK (Ofcom) and US (FCC) unlocking rules side by side.
11. **Links (T13):** U3 (activation) and U1 (roaming) linked, plus TR-V and the Terms. U4 (`esim-vs-physical-sim`), U5 (`what-is-an-esim`) and U8 (`how-to-delete-esim`) are mandatory on card U2 but not written yet: put the links back when they exist. `relatedSlugs` still names U4 and U5; the template skips them until then.

## What Badr must do before publishing

1. ~~Confirm your author profile.~~ **Done 08/12/2026** (`content/authors.yaml`: bio written, `confirmed: true`).
2. ~~Decide the site-wide disclosure.~~ **Done 08/12/2026** (template `AuthorLine`).
3. **Decide points 6 and 7** (wording only).
4. **Optional field data:** a current Samsung screenshot of the EID screen (brief), since Samsung's own EID path dates from January 2022 [9].
5. **Set `status: published`** once 1 is done. Model lists change at every launch: re-check Apple [2], Samsung [7] and Google [10] at each `stale` alert.
