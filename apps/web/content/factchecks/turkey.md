<!-- Fact check written by verificateur-faits on 08/12/2026 (production chain step 3). Article: content/guides/destinations/turkey.md (TR-P). Brief: content/briefs/turkey.md. The fact checker did not write the article and has not changed its text. -->
# Fact check: Internet in Turkey (TR-P)

- Article: `apps/web/content/guides/destinations/turkey.md`
- Checked on: 8 December 2026. Every cited source [1]–[13] was opened that day, except [11] (AT&T destination list), which was checked on 7 December 2026 in `content/factchecks/what-is-data-roaming.md`. The MCKS page (BTK's device registration site) was read in the built-in browser. vodafone.com.tr, ibb.istanbul, wifi.ibb.istanbul and metro.istanbul refused or timed out for both WebFetch and the built-in browser. `pnpm content:check` could not be run (pnpm not on the agent's PATH).
- Result: **22 ✅, 0 ❌, 3 ⚠️**, plus **4 `[VERIFY]` markers still in the text**. Status stays `draft`; `factsVerifiedAt` not touched by the checker.

## Table

| Fact | Where in the article | Verified source (link, date) | Status | Note |
|---|---|---|---|---|
| Mobile networks: Turkcell, Vodafone Türkiye, Türk Telekom | keyFacts, networks section | [1] Invest in Türkiye, 08/12/2026; [MCKS registration page](https://www.mcks.gov.tr/kayit-ve-eslestirme), 08/12/2026 | ✅ | [1] names the CEOs of the three operators at the 5G ceremony; MCKS lists "TT Mobil (Türk Telekom Mobil) – Turkcell – Vodafone" as operators. |
| "BTK lists the subscriber registration centres of the same operators" | networks section | [5] BTK consumer page, 08/12/2026 | ⚠️ | [5] lists avea.com.tr, turkcell.com.tr, vodafone.com.tr. Avea is Türk Telekom's former mobile brand, so "the same operators" is true only by inference. MCKS (above) names TT Mobil directly: cite it instead, or drop the sentence. |
| 5G switched on at a ceremony on 1 April 2026 | keyFacts, FAQ 1, networks section | [1], dated 4/1/2026 (US format), 08/12/2026 | ✅ | |
| 5G first in the provincial centres of all 81 cities; nationwide within two years | keyFacts, FAQ 1, networks section | [1], 08/12/2026 | ✅ | "Initially launched in the provincial centers of all 81 cities", "planned to expand nationwide within two years". |
| Turkcell Tourist Welcome Pack: 1,800 TL / 28 days, 20 GB, 200 local minutes, valid until 31 December 2026 | answer, keyFacts, options table, local SIM section | [2] Turkcell, 08/12/2026 | ✅ | Campaign price; the page's "Kampanya Detayları" block is empty. |
| Turkcell: apply online with a valid passport (only a passport accepted) | FAQ 2, options table, local SIM section | [3] Turkcell, 08/12/2026 | ✅ | "Only a valid passport is accepted." |
| Turkcell: "pay by card in Turkish lira" | local SIM section | [3], 08/12/2026 | ⚠️ | [3] says a debit or credit card "that supports international and online transactions". "In Turkish lira" was not found on the page. |
| Turkcell: eSIM activated in the Turkcell app needs a biometric passport; or physical SIM in a Turkcell store in Türkiye | FAQ 2, local SIM section | [3], 08/12/2026 | ✅ | The app route also needs a phone with eSIM **and NFC**. The store visit must be within 90 days of the application. |
| Turkcell: lines only within 90 days before or after arrival | FAQ 2, local SIM section | [3], 08/12/2026 | ✅ | |
| Türk Telekom Welcome 10GB 250/250 7 days 320 TL; 25GB 750/750 28 days 420 TL; 50GB 1,500/1,000 28 days 550 TL; 75GB 750/750 15 days 550 TL | answer (10GB/25GB), keyFacts, options table, TT table | [4] Türk Telekom, 08/12/2026 | ✅ | All four rows match. |
| TT SIM sold by airport dealers and Türk Telekom stores; package at activation or later by SMS; one-off, no renewal | FAQ 2, local SIM section | [4], 08/12/2026 | ✅ | SMS to 5555 with the package keyword. |
| Phone brought from abroad usable 120 days from entry without registration | keyFacts, FAQ 3, IMEI section | [5] BTK consumer page (page date 2 April 2026), 08/12/2026; MCKS page (dated 3 December 2026), 08/12/2026 | ✅ | Both official pages say 120 days. |
| "Cut off if not registered within 120 days" | keyFacts, FAQ 3, IMEI section | [5], 08/12/2026 vs [MCKS](https://www.mcks.gov.tr/kayit-ve-eslestirme), 08/12/2026 | ⚠️ | [5] says so. But BTK's MCKS page, dated 3 December 2026 (newer), says: "Cihazın 365 gün içinde kayıt edilmemesi durumunda iletişime kapatılmaktadır" and registration must be done within 365 days of entry. The two official pages conflict; the article must not state the 120-day cut-off as settled. See correction 1. |
| Longer stays: register the phone and pay a fee | FAQ 3, IMEI section | [5], MCKS, 08/12/2026 | ✅ | |
| Foreign nationals without a Turkish foreigner ID number apply at an operator's subscriber registration centre | IMEI section | [5]; MCKS, 08/12/2026 | ✅ | [5] gives diplomatic document holders as the example; MCKS says foreign nationals who cannot register through e-Devlet apply at TT Mobil, Turkcell or Vodafone centres. |
| O2 Travel Bolt On: £7 a day, only on days used, no fixed allowance, 2Mbps, Turkey included | answer, keyFacts, FAQ 4, roaming section | [6] O2, 08/12/2026; `uk-roaming-costs.yaml` (07/12/2026) | ✅ | Turkey is one of 75 countries. Optional: it is a **Pay Monthly** bolt-on. |
| O2: £70 for 10 days | "Which option suits" | Arithmetic from [6] | ✅ | |
| Three: Turkey in Go Roam Around the World Extra (Pay Monthly) | roaming section | [13] Three, 08/12/2026 | ✅ | On Pay As You Go Turkey is "Rest of the World" (U1 fact check). |
| Three: £8 a day (joined/upgraded on or after 18 Dec 2025), £7 a day (1 Oct 2021 – 17 Dec 2025) | keyFacts, FAQ 4, options table, roaming section | [7] Three, 08/12/2026 | ✅ | £8 applies from 1 April 2026, with annual increases. |
| Vodafone UK: Turkey one of 84 Global Roam destinations on Xtra Global Roam plans; other plans use the charge checker | answer-adjacent, keyFacts, FAQ 4, roaming section | [8] Vodafone, 08/12/2026 | ✅ | "84 destinations in Zone A, B and C. Includes Australia, Turkey, Mexico and USA." Other plans: Zone C, £8 a day (U1 fact check). |
| Verizon TravelPass, Turkey: $12 a day | keyFacts, US paragraph | [9] Verizon, 08/12/2026 | ✅ | |
| AT&T International Day Pass: $12 a day on land with an Unlimited plan; Turkey on the destination list | keyFacts, US paragraph | [10] AT&T, 08/12/2026; [11] checked 07/12/2026 (U1 fact check) | ✅ | $6 per additional line the same day; cruise $20. |
| Istanbul Airport free internet since November 2024 (announcement 21 Nov 2024) | answer, options table, Wi-Fi section | [12] iGA, 08/12/2026 | ✅ | |
| iGA WiFi: SMS password, or kiosk scanning passport/ID; TK WiFi by SMS or ticket number; no time limit stated | FAQ 5, Wi-Fi section | [12], 08/12/2026 | ✅ | TK WiFi ticket login needs ticket number, seat number and surname, after check-in (optional detail). |
| BleuSIM Turkey: 3 / 10 / 20 GB for 30 days; unlimited 7 days = 2 GB a day at full speed then 500 kbps; prices only via `<PlanPrice>` | options table, "Which option suits" | `packages/catalog/src/price-list.json` (BLS-TR-*), 08/12/2026 | ✅ | All used plan IDs are `validated`; "unlimited" carries its rule in the same paragraph. No price written by hand. |

`[VERIFY]` markers still in the text (4): Vodafone Türkiye tourist package; IMEI rule for roaming SIMs / travel eSIMs; current IMEI fee; İBB Wi-Fi. See "Open items".

## Corrections for the writer

1. **⚠️ IMEI deadline (keyFacts, FAQ 3, IMEI section).** Keep "usable for 120 days from entry without registration" [5]. Replace "cut off if not registered within 120 days" with wording that does not overstate it, e.g.: "BTK's device-registration site says a phone brought by a traveller must be registered within 365 days of entry, or it is cut off [new source]; BTK's consumer page still says 120 days [5]." Add to `sources:` — "BTK, Mobil Cihaz Kayıt Sistemi (MCKS), Kayıt ve Eşleştirme", https://www.mcks.gov.tr/kayit-ve-eslestirme, accessed 2026-12-08 (page dated 3 December 2026). For a holiday the practical advice ("not needed for a normal holiday") is unaffected.
2. **⚠️ Operator list sentence (networks section).** Either cite MCKS, which names "TT Mobil (Türk Telekom Mobil) – Turkcell – Vodafone", or drop the sentence. [5] lists Avea, not Türk Telekom.
3. **⚠️ "pay by card in Turkish lira" (Turkcell paragraph).** Write "pay with a debit or credit card that works for international online payments [3]"; drop "in Turkish lira" unless another Turkcell page shows it.
4. **IMEI fee `[VERIFY]`.** Official value found: **54,258 TL for 2026** ("2026 yılı itibarıyla 54.258 TL tutarında"), Ministry of Trade customs FAQ "Yolcu Muafiyetleri", https://ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/bireysel/yolcu-muafiyetleri, page dated 3 March 2026, read 08/12/2026. Paid before registration (online tax office, card accepted, per MCKS). Note: MCKS still shows "20.000 TL" and [5] shows 2,006.20 TL (2020): both out of date. The amount is revalued on 1 January each year, so write "54,258 TL in 2026" and expect the `stale` check to flag it in January 2027.
5. **Roaming / travel eSIM `[VERIFY]`.** Not settled by any official page: [5] and MCKS (read 08/12/2026) do not mention roaming, foreign SIMs or eSIMs. What MCKS does say: tourists who take a subscription with a Turkish operator get their phone's IMEI paired with that Turkish number, at a subscriber registration centre with passport and contract (useful for the local SIM section). Recommended: delete the `[VERIFY]` sentence, or replace it with "BTK's pages do not say whether the 120-day count applies when you only roam on a foreign SIM [5][MCKS]" (true at 08/12/2026). Do not state an answer from news sites or eSIM blogs.
6. **Vodafone Türkiye `[VERIFY]`.** Not settled (site refused). Either Badr reads the tourist package page on vodafone.com.tr in a normal browser and supplies name/price/data/validity with the date, or the paragraph is removed (the article stays valid with Turkcell and Türk Telekom).
7. **İBB Wi-Fi `[VERIFY]`.** Not settled (ibb.istanbul, wifi.ibb.istanbul, metro.istanbul did not answer). Either Badr reads the official page, or the paragraph is removed.
8. Optional: O2 Travel is a Pay Monthly bolt-on; TK WiFi ticket login also asks for seat number and surname after check-in.

## Open items

- **(a) Vodafone Türkiye tourist package:** open. vodafone.com.tr refused WebFetch (ECONNRESET) and the built-in browser ("denied or failed") on 08/12/2026. Only third-party figures found (e.g. a reseller citing 20 GB / 28 days / 750 min, unverified): not usable. Page to read: https://www.vodafone.com.tr (tourist / "Turist" packages).
- **(b) 120-day rule and foreign SIM / eSIM roaming:** open. No official statement found. Read: https://tuketici.btk.gov.tr/merkezi-cihaz-kayit-sistemi (page dated 2 April 2026) and https://www.mcks.gov.tr/kayit-ve-eslestirme (dated 3 December 2026): neither mentions roaming. News reports conflict (clock starting at the BTK warning SMS, or with a Turkish SIM). Only BTK (consumer line 120) or the text of the "Elektronik Kimlik Bilgisini Haiz Cihazların Kayıt Altına Alınmasına Dair Yönetmelik" could settle it.
- **(c) IMEI fee:** settled: 54,258 TL (2026), https://ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/bireysel/yolcu-muafiyetleri (dated 3 March 2026, read 08/12/2026). Corroborated by press (e.g. medyascope.tv, 31/12/2025). MCKS's "20.000 TL" is outdated.
- **(d) İBB public Wi-Fi:** open. Official sites did not answer. Unofficial leads (news, 2019–2024, not usable as sources): network "ibbWiFi", login by phone number + SMS password or via the "İstanbul Senin" app; about 11,500 points; monthly quota removed in May 2024 (medyascope.tv, 02/05/2024). Pages to read: https://wifi.ibb.istanbul, https://www.ibb.istanbul.
- **(e) IMEI deadline conflict (120 vs 365 days):** see correction 1. Badr may want to confirm with BTK (120) which page is current.

# Re-check pass: 2026-12-08 (after the writer's corrections)

Re-checked every fact the writer changed or added, against the sources already read on 08/12/2026 ([5], MCKS [14], Ministry of Trade [15], Turkcell [3]). Facts that did not change keep their first-pass status. `npx tsx scripts/seo.ts check`: `guides/destinations/turkey.md` 0 errors, 0 warnings; no `[VERIFY]` left.

| Fact | Where in the article | Verified source (link, date) | Status | Note |
|---|---|---|---|---|
| 120 days without registration per BTK consumer page; 365 days to register or be cut off per MCKS; "the two official pages do not agree" | keyFacts (2 rows), FAQ 3, IMEI section | [5] (page dated 2 April 2026) and [14] (page dated 3 December 2026), 08/12/2026 | ✅ | First-pass ⚠️ fixed. [5] says "120 gün içinde kayıt edilmemesi durumunda iletişime kapatılmaktadır"; [14] says "365 gün içinde". The disagreement is stated, not resolved. |
| Fee 54,258 TL in 2026, Ministry of Trade; "revised each year" | FAQ 3, IMEI section | [15] "2026 yılı itibarıyla 54.258 TL tutarında", page dated 3 March 2026, 08/12/2026 | ✅ | Annual revaluation also shown on the MCKS fee news page (2022 revaluation). The `stale` check should flag this figure in January 2027. |
| Foreign nationals without a foreigner ID number apply at an operator's subscriber registration centre | IMEI section | [5], [14], 08/12/2026 | ✅ | Unchanged. |
| "BTK's pages do not cover foreign roaming lines" | IMEI section | [5], [14], 08/12/2026 | ✅ | Neither page mentions roaming, foreign SIMs or eSIMs. `[VERIFY]` removed. |
| MCKS names TT Mobil (Türk Telekom Mobil), Turkcell and Vodafone | networks section | [14], 08/12/2026 | ✅ | First-pass ⚠️ fixed. |
| Turkcell: debit or credit card that works for international and online payments | local SIM section | [3], 08/12/2026 | ✅ | First-pass ⚠️ fixed. |
| Sources [14] and [15] defined, with `accessed` | `sources:` | — | ✅ | Both cited in the text and keyFacts. |
| Vodafone Türkiye and İBB Wi-Fi paragraphs | — | — | — | Removed by the writer; the two `[VERIFY]` markers are gone. |

**Final counts (article): 28 ✅, 0 ❌, 0 ⚠️; no `[VERIFY]`.** The first-pass 22 ✅ + 3 fixed ⚠️ + 3 new rows (fee, roaming sentence, sources); the IMEI row was split into two keyFacts but counted once.

**Action taken:** `status: factcheck` set in the article; `factsVerifiedAt: 2026-12-08` was already in place. `status: published` not touched: only Badr sets it.

**Remaining for Badr (non-blocking):** Vodafone Türkiye's tourist package and İBB Wi-Fi can be added back later if he reads the official pages himself (vodafone.com.tr, wifi.ibb.istanbul); the author profile must still be confirmed in `content/authors.yaml` before publication (brief).

# SEO pass: 2026-12-08 (editeur-seo, step 4)

SEO and structure only: no fact, figure or source changed. `npx tsx scripts/seo.ts check`: 0 errors, 0 warnings. `links`: 5 inbound, 8 outbound; no orphan, no repeated anchor.

- **Target URL:** `/travel-guides/turkey/` (TR-P, pillar). `/esim/turkey/` is the sales page TR-V, which owns "esim turkey", "turkey esim" and "turkey sim card".
- **Title** (54 characters): primary keyword "internet in turkey" first; no clickbait. Kept.
- **Meta description** (147 characters): keyword in the first words. Kept (see the fact note below).
- **Keyword map:** "internet in turkey" is unique on the site. The TR-P row now has the article's title and its secondary keywords (mobile data in turkey; wifi in turkey), which no other page targets. The keyword still has no Semrush data (to confirm by Badr).
- **Structure:** one H1 (title); H2s written as questions, except "Planning the rest of your trip"; answer within 40 to 70 words with figures; 5 FAQ questions; no images, so no alt text to check; slug `turkey` = country (pillar rule).
- **Internal links (doc 10, T13):** every existing Turkey article is linked (TR-02, TR-03, TR-04, TR-05), plus TR-V and U1. Edits:
  - Sales page anchor varied: "Turkey eSIM page" → "BleuSIM's Turkey eSIM plans" (the same anchor appeared 4 times across the site).
  - Second link to TR-02 re-anchored: "our comparison of eSIM plans for Turkey" (was the same anchor as the first).
  - Added links to U2 ("Check first that your phone supports eSIM") and U3 ("turn data roaming on for the eSIM line"), both in this batch or existing.
  - R3 (`/travel-guides/roaming/uk-phone-in-turkey/`) does not exist yet: the link is removed. The EE and Sky bullet now points to the Turkey cost table in U1, which has EE's Turkey pass; for Sky it sends readers to Sky's own page. **Put the R3 link back when R3 is written** (mandatory link in doc 10).
- **Fact to look at (not changed):** the meta description and the intro say "the 120-day IMEI rule" / "the 120-day rule". After the re-check, the body says BTK's two pages differ (120 vs 365 days). Suggested by SEO, for the writer or checker to decide: "IMEI registration rules" in the meta and "the IMEI registration rule" in the intro.
- Status stays `factcheck`.

## Cross-check 2026-12-08 (IMEI wording, from the TR-02 re-check)

The pillar has the same problem as TR-02 had. It reads as if MCKS replaces the 120 days, and FAQ 2 says "now". On 08/12/2026 the BTK consumer page [5] said: "Yurt dışından getirilen cihazlar, yurda giriş tarihinden itibaren 120 gün kayıt yaptırmadan kullanılabilmektedir", and an unregistered phone is cut off after 120 days. MCKS [14] also said "Yurt dışından getirilen telefonlar 120 gün kayıt yaptırmadan kullanılabilmektedir", then "Cihazın 365 gün içinde kayıt edilmemesi durumunda iletişime kapatılmaktadır". Both pages give 120 days of use. They differ only on the disconnection deadline. No source dates a change, so "now" has no support. The article has not been edited. Replacement wording for the writer:

1. keyFact (line 23, source 14): replace the value with "Usable for 120 days from entry without registration; an unregistered phone is cut off after 365 days (BTK's consumer page says 120 days)".
2. FAQ "Do I need to register my phone's IMEI in Turkey?" (line 57): replace "Turkey's regulator BTK says on its consumer page that a phone brought from abroad can be used for 120 days from your date of entry without registration [5]. BTK's device registration site, MCKS, now gives 365 days to register before the phone is cut off [14]. The two pages differ, so if you are staying longer, check MCKS." with "BTK's consumer page [5] and its device registration site, MCKS [14], both say a phone brought from abroad can be used for 120 days from entry without registration. They differ on the deadline: BTK says an unregistered phone is cut off after 120 days [5], MCKS after 365 days [14]. If you are staying longer, check MCKS."
3. Body, "Do I need to register my phone's IMEI in Turkey?" (line 119): replace "BTK, Turkey's telecoms regulator, says on its consumer page … check MCKS before you go." with "BTK, Turkey's telecoms regulator, says on its consumer page [5], and its device registration site MCKS [14] agrees, that a phone brought from abroad can be used for 120 days from the date of entry without registration. The two pages differ on the deadline: BTK says an unregistered phone is cut off after 120 days [5], MCKS after 365 days [14]. If you are staying for months rather than weeks, check MCKS before you go."
4. With this wording, "the 120-day rule" in the meta description and intro is accurate again. Both pages give 120 days of use, so the SEO suggestion above is no longer needed for accuracy.

Until the writer applies 1–3, this is a ⚠️ needing action. The pillar should not move past `review` with the current wording.

- **Verification of edits 1–3 (verificateur-faits, 2026-12-08):** ✅ keyFact line 23, FAQ line 57 and body line 119 now match the replacement wording word for word, and the readings of [5] (120 days from entry, cut off after 120 days) and [14] (120 days without registration, cut off if not registered within 365 days; page dated 3 December 2026) made on 08/12/2026. MCKS does not say "from entry" in its 120-day sentence, but its 365-day rule counts from entry, so the shared wording is acceptable. No ❌ or ⚠️ remains, and `status: review` stays as it is.
