<!-- Fact check written by verificateur-faits on 08/12/2026 (production chain step 3). Article: content/guides/esim/is-my-phone-esim-compatible.md (U2). Brief: content/briefs/is-my-phone-esim-compatible.md. The fact checker did not write the article and has not changed its text. -->
# Fact check: Is my phone eSIM compatible? The complete list (U2)

- Article: `apps/web/content/guides/esim/is-my-phone-esim-compatible.md`
- Checked on: 8 December 2026. All 14 cited sources were opened on that date (WebFetch, and raw HTML for the Apple and Google pages where the exact wording mattered). Each open item was also searched independently. The FCC page was read in the built-in browser (WebFetch got HTTP 403). The Ofcom site sits behind a Cloudflare bot check (HTTP 403, "Performing security verification") in both WebFetch and the built-in browser, which agents may not complete. An Ofcom document hosted on GOV.UK was read instead.
- `npx tsx scripts/seo.ts check` (from `apps/web`): the only error for this article is `markers` (`[VERIFY]` still in the text).
- **Result: 34 ✅, 1 ❌, 10 ⚠️, plus 5 `[VERIFY]` markers still in the text.** Status stays `draft`. `factsVerifiedAt: 2026-12-08` was typed by the writer and has not been confirmed by the fact checker.

## Table

| Fact | Where in the article | Verified source (link, date) | Status | Note |
|---|---|---|---|---|
| eSIM needs "an iPhone XS, iPhone XS Max, iPhone XR, or later" | answer, keyFacts, iPhone section | [1] https://support.apple.com/en-us/118669 (published 1 Dec 2026), 08/12/2026 | ✅ | The UK page [14] (published 28 Oct 2026) says the same. |
| iPhone Air and iPhone Duo are eSIM-only, with no country condition | keyFacts, table, FAQ 3 | [2] https://support.apple.com/en-us/118569 (published 5 Nov 2026); [3] en-gb (published 12 Nov 2026), 08/12/2026 | ✅ | Both pages list them with no country in brackets. The section intro reads "In some countries and regions, you can only activate certain iPhone and iPad models with an eSIM". "Wherever bought" is a fair reading of a list entry that has no condition. |
| iPhone 18 Pro, 18 Pro Max, 17e, 17, 17 Pro, 17 Pro Max: eSIM-only when bought in the US, USVI, Canada, Mexico, Japan, Guam, UAE, Saudi Arabia, Bahrain, Kuwait, Qatar, Oman; elsewhere eSIM + nano-SIM | keyFacts, table, FAQ 3 | [2], [3], 08/12/2026 | ✅ | The country list matches word for word on [3]. The UK is not on the list. |
| iPhone 16e/16/16 Plus/16 Pro/16 Pro Max, 15 series, 14 series: eSIM-only only when bought in the US; elsewhere eSIM + nano-SIM | keyFacts, table, FAQ 3 | [2], [3], 08/12/2026 | ✅ | |
| eSIM + nano-SIM: iPhone SE (3rd gen), 13, 12 and 11 series, XS, XS Max, XR | table | [2], [3], 08/12/2026 | ✅ | |
| No eSIM: iPhone SE (2nd gen or earlier), iPhone X, iPhone 8 and older | iPhone section | [2], 08/12/2026 | ✅ | Apple lists 8/8 Plus down to 5/5c/5 as nano-SIM only. |
| "Apple's SIM page splits them into three groups", followed by a four-row table | iPhone section | [2] | ⚠️ | Apple has three sections (eSIM only, eSIM and nano-SIM, nano-SIM only). The table splits "eSIM only" into three rows and adds the eSIM + nano-SIM row, so it has four. Change "three" to "four", or say "Apple's SIM page lists them by SIM type". |
| China mainland: only iPhone Duo, 18 Pro, 18 Pro Max, 17e and Air support eSIM | keyFacts, iPhone section, FAQ 5 | [2]; also [4] and [14], 08/12/2026 | ✅ | The wording is exact. |
| Hong Kong and Macao: certain iPhone models have Dual SIM with two nano-SIM cards | iPhone section | [4] https://support.apple.com/en-us/118227 (published 22 Oct 2026), 08/12/2026 | ✅ | "May not take a travel eSIM" is a hedged inference that fits the source. |
| iPhone EID: Settings > General > About, scroll down to EID | How to check, FAQ 1 | [5] https://support.apple.com/en-us/108037 (published 12 May 2026), 08/12/2026 | ✅ | Apple: "You might need to scroll down to find the EID, IMEI/MEID, and ICCID." |
| Pixel EID: Settings > About phone > SIM status > EID | answer, How to check, FAQ 1 | [12] https://support.google.com/pixelphone/answer/10402530, raw HTML, 08/12/2026 | ✅ | The page also says the EID is on the phone's box. |
| Samsung EID: Settings > About phone > Status, or on the box; page last updated January 2022 | How to check, FAQ 1 | [9] Samsung Ireland, "Last Update date : 14.01.2022", 08/12/2026 | ✅ | The text is exact and the date is correct. See the next row for the `[VERIFY]`. |
| `[VERIFY]` current Samsung EID path | How to check | Searched samsung.com (UK, US, SG, AE, CA): no current official Samsung page gives an EID path. Samsung US, [ANS10002910](https://www.samsung.com/us/support/answer/ANS10002910/) (no date, © 2026): "About phone … Tap Status information, and then tap SIM card status". This is the current menu label but says nothing about the EID. | ⚠️ | Not fully settled. See correction 2. |
| "Dial \*#06#: on many phones this shows the IMEI, and an EID on eSIM phones" | How to check (with `[VERIFY]`) | None of the Apple [1][4][5][6][14], Google [10][11][12][13] or Samsung [7][8][9] pages mentions \*#06#. Search of support.apple.com, support.google.com and gsma.com found nothing official. The only official mention found: Samsung US, [ANS10002504](https://www.samsung.com/us/support/answer/ANS10002504/): "Dial \*#06#" shows "the IMEI and serial number", and "This only works when supported by your carrier". GSMA SGP.29 defines the EID (32 digits) but says nothing about \*#06#. Only carrier and eSIM-seller pages (Singtel, KeepGo, Saily…) claim that \*#06# shows the EID. | ❌ | The EID half is unsupported by any maker or GSMA page. The only maker page found says the code shows the IMEI and serial number, and only if the carrier supports it. See correction 1. |
| US iPhone: Settings > Cellular > "Set Up Cellular or Add eSIM" | How to check | [1], 08/12/2026 | ✅ | |
| UK iPhone: Settings > Mobile > "Set Up Mobile or Add eSIM" | How to check | [14] https://support.apple.com/en-gb/118669, 08/12/2026 | ✅ | |
| Samsung: Settings > Connections > SIM manager > Add eSIM | How to check | [7], 08/12/2026 | ✅ | |
| Samsung UK list, Galaxy S (S26 down to S20 series, S25 Edge) | Samsung section | [7] https://www.samsung.com/uk/support/mobile-devices/galaxy-esim-and-supported-network-carriers/, 08/12/2026 | ✅ | Matches the page model for model. |
| Samsung UK list, S FE: S26 FE, S25 FE, S24 FE, S23 FE | Samsung section | [7] | ✅ | |
| Samsung UK list, Galaxy Z: Fold8 Ultra … Z Flip, Galaxy Fold | Samsung section | [7] | ✅ | Samsung writes "Z Flip 7 FE"; same model. |
| Samsung UK list, Galaxy A with regional limits (A57, A37, A56, A55 none; A36, A35 Europe/North America/Korea; A54 + Japan; A27, A17 5G, A26, A16 5G North America only; A25 5G, A23 5G Japan only) | Samsung section | [7] | ✅ | |
| Samsung UK list, XCover7 Pro, XCover7; XCover6 Pro (North America only) | Samsung section | [7] | ✅ | |
| "Page updated 16 September 2026" (Samsung UK) | sources [7], Samsung section | [7], 08/12/2026 | ⚠️ | The page header says 16 September 2026, but the footer says "Last updated, April 2026". Write "page checked 8 December 2026" or give both dates. |
| First Galaxy phones with eSIM (UK list): S20, S20+, S20 Ultra; Galaxy Fold and Z Flip | answer, keyFacts | [7] | ✅ | These are the oldest phones on Samsung's list. The keyFact label says "(UK list)", which is accurate. |
| Samsung US lists the Galaxy Note20 series among phones with a physical SIM + eSIM | Samsung section | [8] https://www.samsung.com/us/support/answer/ANS10001619/ (no date, © 2026), 08/12/2026 | ✅ | |
| Samsung: depending on the country of origin, eSIM may not be supported even if listed | Samsung section, FAQ 5 | [7] | ✅ | |
| "A Galaxy bought abroad or from a grey-market seller may lack eSIM; the EID check above settles it" | Samsung section | No source | ⚠️ | Samsung speaks only of "country of origin". No Samsung, Google or Apple page says that a missing EID settles the question. Suggest: "A Galaxy first sold in another country may lack eSIM [7]; if no EID shows in Settings, ask Samsung or the seller." |
| Pixel table: 4 and later all; 3a not Verizon/Japan; 3 not US/Canadian carriers other than Sprint and Google Fi, nor Australia, Taiwan, Japan; 2 only Google Fi; Pixel (2016) none | answer, keyFacts, Pixel section, FAQ 5 | [10] https://support.google.com/pixelphone/answer/7086887, 08/12/2026 | ✅ | Wording matches. |
| Pixel 10, 10 Pro, 10 Pro XL in the US are eSIM-only | keyFacts, Pixel section | [11] https://support.google.com/pixelphone/answer/16115741, 08/12/2026 | ✅ | "Phones in the US with the Pixel 10, Pixel 10 Pro, and Pixel 10 Pro XL model don't use physical SIMs, and are eSIM-only." |
| "Pixel 3a and later phones can use one physical SIM and one eSIM [10]" | FAQ 4 | Not on [10]. It is on [12]: "If you have a Pixel 3a or later Pixel phone, you can use two SIMs: one physical SIM card and one eSIM", raw HTML, 08/12/2026 | ⚠️ | Cite [12]. Add "except US Pixel 10 models, which are eSIM-only [11]" so the FAQ does not contradict the keyFact. |
| Other brands: Motorola, OnePlus, Xiaomi, Oppo `[VERIFY]` | "What about other brands?" | See "Open items" (c) | ⚠️ | Xiaomi has an official list. Motorola and OnePlus: no official list found. Oppo was not searched. |
| "Complete list" in the title | title | Brief, pitfall 1 | ⚠️ | The title promises a complete list, but the body covers three makers and says others "will be added". Add Xiaomi (official list), or Badr decides whether "The complete list" stays. Not a fact error. |
| Apple: to use the iPhone with another carrier abroad, it cannot be locked to a carrier | FAQ 2, Lock section | [4], raw HTML, 08/12/2026 | ✅ | Apple writes it under "Purchase a travel eSIM from a local carrier or worldwide service provider", so the article's paraphrase is accurate. |
| Google: SIM-unlocked to work with any carrier; Google Store phones unlocked; carrier phone could be SIM-locked for up to 2 years | FAQ 2, Lock section | [13] https://support.google.com/pixelphone/answer/7107188, 08/12/2026 | ✅ | |
| Samsung US: when changing carriers you may need the device SIM-unlocked; contact the original carrier | Lock section | [8], 08/12/2026 | ✅ | |
| iPhone: Settings > General > About, "No SIM restrictions" next to Carrier Lock = unlocked | keyFacts, FAQ 2, Lock section | [6] https://support.apple.com/en-us/109316 (published 22 Jan 2026), 08/12/2026 | ✅ | [4] writes "No SIM Restrictions" (capital R): same label. |
| `[VERIFY]` Android / Samsung carrier-lock check | Lock section | Google [13]: "can come SIM-locked or SIM-unlocked, depending where you bought it", no check given. Samsung US [ANS10002910](https://www.samsung.com/us/support/answer/ANS10002910/): "Unlock requirements vary by carrier and are not dictated by Samsung"; "contact your carrier". No official menu found. The "Network Lock Status" path appears only in Samsung Community posts (not official). | ⚠️ | Settled in the negative: there is no official Android menu. See correction 4. |
| Apple cannot unlock; only the carrier can | Unlock section | [6]: "Apple can't unlock your iPhone for use with a different carrier" / "Only your current carrier can unlock your iPhone", 08/12/2026 | ✅ | |
| Google sends you to your mobile service provider | Unlock section | [13]: "contact your mobile service provider to discuss your options", 08/12/2026 | ✅ | |
| `[VERIFY]` UK: Ofcom ban on selling locked phones | Unlock section | See "Open items" (d) | ⚠️ | Answer found: the ban took effect in December 2021. The exact day comes from Ofcom's own page title and search snippet only (that page could not be opened). |
| `[VERIFY]` US: FCC and carrier unlocking rules | Unlock section | [FCC, Cell Phone Unlocking](https://www.fcc.gov/consumers/guides/cell-phone-unlocking-faqs), "Date Last Updated/Reviewed: Tuesday, January 14, 2025", read in the built-in browser 08/12/2026 | ⚠️ | Answer found: see "Open items" (e). Not yet written in. |
| "If your phone shows an EID … it has an eSIM" | Other brands, What next | [12]: "To use an eSIM, a phone also needs an EID (Embedded Identity Document) number." | ✅ | Google defines the EID as the eSIM's identifier. No source says the converse (no EID = no eSIM); the article does not claim it. |
| FAQ 3: UK iPhones not eSIM-only except Air and Duo | FAQ 3 | [3], 08/12/2026 | ✅ | |
| FAQ 4: iPhone with a SIM tray can use a physical SIM and an eSIM while travelling | FAQ 4 | [4]: "If your iPhone has a SIM tray, you can use both a physical SIM and an eSIM while traveling internationally." | ✅ | |
| Terms section 4: device must support eSIM and must not be locked to a carrier | last section | `apps/web/lib/legal.ts`, "4. Device compatibility" | ✅ | The text is exact. |

Counting note: the 5 `[VERIFY]` rows are ⚠️ because each now has an official answer or a sourced "no official page". They still block the move out of draft until they are rewritten.

## Corrections for the writer

1. **❌ \*#06# paragraph (How to check).** Remove "and an EID on eSIM phones" and the `[VERIFY]`. No Apple, Google, Samsung or GSMA page says this. Either drop \*#06# entirely, or write the one sourced fact: "Dialling \*#06# shows the IMEI and serial number on Samsung phones, where the carrier supports it; it is not an eSIM check" (source: https://www.samsung.com/us/support/answer/ANS10002504/, read 08/12/2026). Keep the sentence telling readers to trust the Settings check.
2. **Samsung EID path (How to check).** Replace the `[VERIFY]` with: "Samsung's help page (January 2022) gives Settings > About phone > Status, and the box [9]; on current Galaxy phones the item under About phone is called **Status information** [new source]." New source: https://www.samsung.com/us/support/answer/ANS10002910/ (accessed 2026-12-08). It confirms the label only, not the EID. Badr can add a current screenshot (brief: optional field data).
3. **"Three groups" (iPhone section):** change to "four groups", or "lists them by SIM type".
4. **Android lock check (Lock section):** replace the `[VERIFY]` with a sourced negative: "Neither Google nor Samsung gives a menu that shows the lock status; Samsung says unlock requirements vary by carrier and to contact your carrier [new source ANS10002910], and Google says a phone can come SIM-locked or unlocked depending on where you bought it [13]. Ask the carrier that sold the phone." Do not add the "Network Lock Status" path: it comes only from community posts.
5. **UK (Unlock section):** replace the `[VERIFY]` with: "Since December 2021, Ofcom rules ban UK mobile companies from selling locked phones." Source: Ofcom Annual Report and Accounts 2021/22, p. 27, "Mobile firms can no longer sell locked handsets … We brought in new rules this year that ban mobile companies from selling locked phones", https://assets.publishing.service.gov.uk/media/67af45fba1d2c59f9ba29b80/Ofcom_Annual_Report_and_Accounts_2021-2022.pdf (accessed 2026-12-08). Writing "17 December 2021" needs Badr to open https://www.ofcom.org.uk/phones-and-broadband/mobile-phones/mobile-companies-now-banned-from-selling-locked-handsets in a normal browser; the page is behind a bot check. Older locked phones: no official text was read. Suggest: "A phone bought locked before then can still be locked: ask the carrier that sold it [6][13]."
6. **US (Unlock section):** replace the `[VERIFY]` with FCC facts (Open items e), for example: "In the US, the nationwide carriers follow the CTIA unlocking standards: each posts its unlocking policy online, unlocks postpaid phones once the contract, device financing or early termination fee is paid, and unlocks prepaid phones no later than one year after activation. Unlocking an eligible device is free for customers and former customers [FCC]." Name no carrier unless its policy page is added.
7. **Other brands:** replace the `[VERIFY]` either with Xiaomi's official list (Open items c), or with a sentence without a marker ("Motorola and OnePlus publish no single eSIM model list on their support sites; use the EID check"). Oppo was not checked: leave it out.
8. **Samsung "grey-market … EID check settles it":** reword as in the table (no source for "grey-market" or "settles it").
9. **FAQ 4 Pixel:** cite [12], not [10]; add the US Pixel 10 exception [11].
10. **Samsung page date:** give "page checked 8 December 2026", or note both dates (header 16 Sep 2026, footer April 2026).
11. `factsVerifiedAt: 2026-12-08` was typed by the writer. Only the fact checker confirms it, once no ❌ and no `[VERIFY]` remain.

## Open items

**(a) \*#06# and the EID.** No official Apple, Samsung, Google or GSMA page found that documents \*#06# showing an EID. Pages searched: support.apple.com (108037, 118669, 118227: no mention), support.google.com (7086887, 10402530, 16115741: no mention), samsung.com. Samsung US ANS10002504 says \*#06# shows "the IMEI and serial number" and "only works when supported by your carrier". GSMA SGP.29 (https://www.gsma.com/esim/resources/sgp-29-v1-0-eid-definition-and-assignment-process/) defines the 32-digit EID only. Claims that \*#06# shows the EID come only from carriers and eSIM sellers (not usable under the brief). Whether a missing EID is conclusive: no official source.

**(b) Samsung EID path.** No current samsung.com page gives an EID path. The latest official one is [9] (14.01.2022). Current label "Status information": Samsung US ANS10002910 (no date).

**(c) Other brands.**
- **Xiaomi: official list exists.** https://www.mi.com/global/support/esim/, read in the built-in browser 08/12/2026 (WebFetch 403). Text: "eSIM availability may vary depending on country/region and carrier … The list is subject to update without notice." Phones listed: Xiaomi 12T Pro; 13 Pro, 13, 13 Lite, 13T, 13T Pro; Redmi Note 13 Pro 5G, 13 Pro+ 5G; Xiaomi 14, 14T, 14T Pro; Redmi Note 14 Pro 5G, 14 Pro+ 5G; Xiaomi 15, 15 Ultra, 15T Pro, 15T; POCO F8 Pro, F8 Ultra; REDMI Note 15 Pro 5G, 15 Pro+ 5G; Xiaomi 17T Pro, 17T, 17 Ultra, 17; Redmi Note 17 Pro 5G, 17 Pro Max; POCO F9 Pro, F9 Ultra, X8s; Xiaomi 18 Pro, 18 Pro Max. The list also includes Redmi Pad 2 Pro 5G and Xiaomi Watch 2 Pro (not phones). Support is per country and carrier; the page has per-country carrier tables.
- **Motorola:** no official model list found. https://www.motorola.com/us/en/motorola-esim is a Global Connect promo with no model list; per-model spec pages only.
- **OnePlus:** no official model list found. oneplus.com spec pages are per model (e.g. OnePlus 15: eSIM supported; Nord 6: no). The service.oneplus.com article could not be read (empty render).
- **Oppo:** not checked.

**(d) Ofcom (UK).** The Ofcom page "Mobile companies now banned from selling locked handsets" (search result: published 17 December 2021, last updated 5 July 2023) is behind a Cloudflare bot check (HTTP 403) in WebFetch, curl and the built-in browser; I may not complete it. Read instead: Ofcom Annual Report 2021/22 (GOV.UK-hosted PDF, p. 27): "Mobile firms can no longer sell locked handsets. We brought in new rules this year that ban mobile companies from selling locked phones." The rule applies to residential customers (Ofcom's October 2020 EECC statement, as found by search, not opened). Badr should confirm the exact day and the rule for older handsets in a normal browser.

**(e) FCC (US).** https://www.fcc.gov/consumers/guides/cell-phone-unlocking-faqs (reviewed 14 January 2025), read 08/12/2026:
- "Locking can apply to both physical SIM cards and electronic SIMs, or eSIMs."
- Even a full-price phone "may be locked for a short period of time, such as 60 days".
- The CTIA standards were adopted on 11 February 2014 and implemented by 11 February 2015. Each carrier must post its unlocking policy. Postpaid: unlock after the contract, device financing or early termination fee is paid. Prepaid: "no later than one year after initial activation". Response within two business days. No extra fee for eligible customers and former customers.
- "Unless a phone … is specifically sold as 'unlocked' at the point of purchase, it is probably locked."
- No individual carrier policy page was checked.

**Other:** `inbound-links` and author confirmation (`badr`, `confirmed: false`) are not fact-check items; see the brief.

## Site text

| String | File | Text | Verdict |
|---|---|---|---|
| `compatTitle` | `apps/web/lib/i18n/dict/en.ts:105`, `apps/mobile/src/i18n/en.ts:74` | "Does my phone support eSIM?" | ✅ A question, no claim. |
| `compatBody` | `apps/web/lib/i18n/dict/en.ts:106`, `apps/mobile/src/i18n/en.ts:75` | "Your phone must support eSIM and be carrier-unlocked. Quick check: dial \*#06#. If an EID number appears, your phone supports eSIM." | ❌ for the second and third sentences. No Apple, Google, Samsung or GSMA page says that \*#06# shows an EID. Samsung US says it shows the IMEI and serial number, and only when the carrier supports it (ANS10002504). The first sentence is ✅ (Apple [4], Google [13], Terms section 4). |
| `compatTitle` / `compatBody` (second block) | `apps/mobile/src/i18n/en.ts:302-303` | "Is my phone compatible?" / "… On iPhone, go to Settings › General › About: if you see an EID, your phone supports eSIM." | ✅ Apple [5] (EID under Settings > General > About); Google [12] (an eSIM needs an EID). |
| sales FAQ `a4` | `apps/web/lib/i18n/dict/en.ts:295` | "Most recent iPhone, Samsung Galaxy and Google Pixel models support eSIM." | ✅ Consistent with [2], [7] and [10]. |

**Proposed replacement for `compatBody` (web and mobile, line 106 / 75), with sources:**

> "Your phone must support eSIM and must not be locked to a carrier. Quick check: look for an EID in Settings (iPhone: General › About; Google Pixel: About phone › SIM status). If an EID appears, your phone has an eSIM."

Sources: Apple https://support.apple.com/en-us/108037 (EID in Settings > General > About); Google https://support.google.com/pixelphone/answer/10402530 (About phone > SIM status > EID; "To use an eSIM, a phone also needs an EID"); unlocked: Apple https://support.apple.com/en-us/118227, Google https://support.google.com/pixelphone/answer/7107188. The article's "How to check" section should say the same once correction 1 is made. Badr decides; the fact checker has not changed any site file. The French and other-language dictionaries probably carry the same \*#06# text and should be checked too.

---

# Re-check pass: 8 December 2026 (2026-12-08)

- Re-read the whole article after the writer's corrections. New sources [15]–[18] were already opened in the first pass (same URLs, same day). `npx tsx scripts/seo.ts check`: **0 errors, 0 warnings** for this article. No `[VERIFY]` left. No `*#06#` left in the article or in any web/mobile dictionary. Facts the writer did not change keep their first-pass ✅.
- **Result: 0 ⚠️ open from the first pass, 1 ❌ new.** Status stays **`draft`**. `factsVerifiedAt` is not confirmed.

| First-pass item / changed fact | Where | Source | Status | Note |
|---|---|---|---|---|
| ❌ *#06# shows an EID | How to check | removed | ✅ | Closed. |
| Samsung EID path (January 2022 page; "menu labels may vary by model and software version") | How to check, FAQ 1 | [9] | ✅ | No unsourced label. The general caveat is acceptable. |
| "Lists them by SIM type; this table groups them in four rows" | iPhone section | [2] [3] | ✅ | Closed. |
| Samsung page "header dated 16 September 2026" | Samsung section | [7] | ✅ | Accurate (footer says April 2026). The title of source [7] still says "updated 16 September 2026": optional tidy-up only. |
| "A Galaxy first sold in another country may lack eSIM [7]; if no EID shows in Settings, ask Samsung or the seller" | Samsung section | [7] | ✅ | Closed. |
| Pixel 3a and later: one physical SIM + one eSIM [12]; US Pixel 10 models eSIM-only [11] | FAQ 4 | [12], [11] | ✅ | Closed. |
| Title "iPhone, Galaxy and Pixel lists"; other-brands paragraph | title, Other brands | Xiaomi [18]: "eSIM availability may vary depending on country/region and carrier"; Google [12]: a phone needs an EID to use an eSIM | ✅ | Closed. |
| No single official Android lock-status menu; Google [13]; Samsung "unlock requirements vary by carrier … contact your carrier" [15] | Lock section | [13], [15] | ✅ | Closed. |
| US: nationwide carriers follow CTIA standards; policy posted; postpaid after contract/financing/ETF; prepaid within one year; no extra fee for eligible customers and former customers; a phone not sold as "unlocked" is probably locked | Unlock section | [16] FCC, reviewed 14 Jan 2025 | ✅ | Matches the page ("Participants include all nationwide service providers"). |
| **UK: "since December 2021, Ofcom rules ban mobile companies from selling locked phones [17]"** | Unlock section | [17] Ofcom Annual Report 2021/22, p. 27 (PDF p. 30): "We brought in new rules this year that ban mobile companies from selling locked phones." Searched the whole PDF: the month is not given for this rule. | ❌ | The cited source supports "during Ofcom's 2021/22 year" (1 April 2021 – 31 March 2022), not "December 2021". The December date comes only from the Ofcom news page (search snippet: published 17 December 2021), which is behind a bot check and was not read. |
| "A phone bought locked before then can still be locked: ask the carrier that sold it [6] [13]" | Unlock section | [6] only your carrier can unlock; [13] contact your provider | ✅ | Advice, consistent with the sources. |

## Corrections for the writer (re-check)

1. **❌ UK line.** Either (a) write what [17] says: "Ofcom brought in rules in 2021/22 that ban mobile companies from selling locked phones [17]", and keep "a phone bought locked before then…"; or (b) keep "since December 2021" (or "17 December 2021") only after Badr opens https://www.ofcom.org.uk/phones-and-broadband/mobile-phones/mobile-companies-now-banned-from-selling-locked-handsets in a normal browser and the writer adds it as a source with `accessed`.
2. Once 1 is done, nothing else blocks the facts: the fact checker then sets `status: factcheck` and confirms `factsVerifiedAt`.

## Site text (re-check)

- `compatBody` in all 14 dictionaries (web `lib/i18n/dict/{en,fr,de,es,it,pt,ar}.ts`, mobile `src/i18n/*.ts` line ~82/75) now carries the sourced EID wording (Apple 108037, Google 10402530). ✅ No `*#06#` remains.
- The second mobile `compatBody` (line ~242/303, iPhone Settings › General › About EID) was already ✅.

- **Final line (2026-12-08):** Unlock section, UK: "Ofcom rules that came in during 2021/22 ban mobile companies from selling locked phones [17]" matches [17] p. 27 ("We brought in new rules this year that ban mobile companies from selling locked phones", Annual Report 2021/22). ✅ Re-check ❌ closed. **Final: 0 ❌, no `[VERIFY]`. `status: factcheck` set, `factsVerifiedAt: 2026-12-08` confirmed by the fact checker. Not published: only Badr does that.**

# SEO pass: 2026-12-08 (editeur-seo, step 4)

SEO and structure only: no fact, figure or source changed. `npx tsx scripts/seo.ts check`: 0 errors, 0 warnings. `links`: 6 inbound, 4 outbound; no orphan, no repeated anchor.

- **Title** (59 characters): "Is my phone eSIM compatible? iPhone, Galaxy and Pixel lists". Primary keyword first, word for word; no clickbait. Checked against the keyword map: same URL and primary keyword as U2; no other page targets "is my phone esim compatible" or "esim compatible phones". The U2 row's title is updated in `keyword-map.csv`.
- **Meta description:** rewritten to start with the keyword, now 153 characters: "Is your phone eSIM compatible? Do the EID check, see the iPhone, Samsung Galaxy and Google Pixel models listed by each maker, and check the carrier lock."
- **Structure:** one H1; H2s written as questions (except "What about other brands?"); answer within 40 to 70 words with figures; 5 FAQ questions; no images, so no alt text to check; slug matches the map URL.
- **Internal links (doc 10: U3, U4, U5, U8):** only U3 exists. Links to U4 (`esim-vs-physical-sim`), U5 (`what-is-an-esim`) and U8 (`how-to-delete-esim`) are removed, because those pages do not exist: the "(see what an eSIM is)" note in the intro, the last sentence of FAQ 4 ("Our guide to eSIM vs physical SIM covers the details.") and two "what next" bullets. **Put them back when U4, U5 and U8 are written.** `relatedSlugs` still names U4 and U5; the template skips them until they exist.
- **Anchors varied:** U3 is now "step-by-step eSIM activation guide" (the old anchor appeared 3 times across the site); the sales page is "Turkey eSIM plans page". Added a link to U1 ("what data roaming is").
- Status stays `factcheck`.
