<!-- Brief written by editeur-seo on 08/12/2026 (production chain step 1, SEO mission T17). Source: document 10, section 1, card U2; content/keyword-map.csv; apps/web/components (sales page and product box); lib/legal.ts. -->
# Brief — Is my phone eSIM compatible? The complete list
- Code (document 10) / address : U2 / /travel-guides/esim/is-my-phone-esim-compatible/
- Category / country / market : esim / none (universal guide) / both (UK and US)
- Primary keyword (volume, KD, base, date) : is my phone esim compatible — US 2 900 / KD 26 · UK 1 600 / KD 27 (copied from document 10, card U2; Semrush export date not stated in document 10, which only cites the "Plan SEO" of 4 December as its data source)
- Secondary keywords (copied from document 10, card U2; export date not stated) :
  - esim compatible phones — 1 900 / KD 33 (base not stated in the card)
- Intent : informational (self-check before buying). The reader wants a yes/no for their own phone in under a minute, then the list by brand. Pre-purchase step for every eSIM sales page: commercial value is high but the page must not sell.
- What the reader must know in 10 seconds (target short answer, 40–70 words, with a figure) : how to check in 30 seconds (document 10): dial *#06# and look for an EID, or look in Settings for "Add eSIM" / an EID line; the phone must also be carrier-unlocked. The figure: the first iPhone, Galaxy and Pixel generations that support eSIM, each from the manufacturer's page [VERIFY: Apple, Samsung, Google support pages]. No model list from a third-party site.
- Questions to answer (Google "People also ask", Semrush, Reddit) : to be collected by the writer from Google "People also ask" (UK and US) on the day of writing and listed in the draft notes; no Semrush question export was provided. Questions the card already implies:
  - How do I know if my phone supports eSIM? (*#06# / EID, Settings menus)
  - Which iPhones support eSIM? Which Samsung Galaxy / Google Pixel models?
  - Does my phone need to be unlocked to use a travel eSIM? How do I check if it is locked?
  - Why does my phone not show an EID when the model should support eSIM? (regional variants, carrier models)
  - Are some phones sold without eSIM in certain countries? (document 10: "modèles vendus dans certains pays sans eSIM", verify)
  - Can I use an eSIM and my physical SIM at the same time? (short answer, details in U4)
- Entities to name : Apple (iPhone, iOS Settings), Samsung (Galaxy S / Z / A series, One UI), Google (Pixel), other manufacturers only if their official page is cited (e.g. Motorola, OnePlus, Xiaomi, Oppo: verify each); GSMA (EID definition); UK and US carriers only as "carrier-locked phone" examples, if sourced.
- Facts to verify, with the official source expected (values NOT stated here; each must be read at the source, dated, and cited in `sources:` with `accessed`) :
  1. List of iPhone models that support eSIM, and which iPhone models are eSIM-only in which countries [VERIFY: Apple Support "About eSIM on iPhone" / iPhone tech specs pages]
  2. iPhone models sold in some regions without eSIM (dual physical SIM instead) — which regions and models [VERIFY: Apple Support / Apple tech specs]
  3. Samsung Galaxy models that support eSIM, and regional variants without eSIM [VERIFY: Samsung UK / Samsung US support page on eSIM]
  4. Google Pixel models that support eSIM, and any regional or carrier exception [VERIFY: Google Pixel Help / Google Store page on eSIM]
  5. Any other brand named: model list from the manufacturer's own page only [VERIFY: manufacturer support page]; otherwise leave the brand out
  6. That dialling *#06# shows the EID on eSIM phones, on which platforms, and that an absent EID is or is not conclusive [VERIFY: Apple / Samsung / Google support page or GSMA]. Note: the site's own purchase-box help text already says "dial *#06#. If an EID number appears, your phone supports eSIM" (lib/i18n/dict/en.ts, `compatBody`): the article and that text must agree; if the source says something different, report it to Badr so the site text is corrected too.
  7. Exact menu path to see the EID / "Add eSIM" on iPhone (current iOS version) [VERIFY: Apple Support], on Pixel / stock Android [VERIFY: Google Pixel Help], on Samsung One UI [VERIFY: Samsung support]
  8. How to check if a phone is carrier-locked: iPhone ("Carrier Lock" line in Settings > General > About, verify the label) [VERIFY: Apple Support "Unlock your iPhone for use with a different carrier"]; Android / Samsung [VERIFY: Google / Samsung support]
  9. How to get a phone unlocked: UK rule (Ofcom ban on selling locked phones, date) [VERIFY: Ofcom page]; US: carrier unlock policies [VERIFY: FCC page and each carrier's unlock policy page if named]
- Field data needed (yes/no, which) : no field test. Optional, from Badr only: screenshots of the EID screen on a real iPhone / Android used by the team, with the device and OS version noted. No "we tried" wording.
- BleuSIM's own contribution (what competitors don't have) : a dated list maintained by BleuSIM ("List checked on <date>"), built only from manufacturers' own pages, with the source for each brand, and the link to the site's compatibility checker (document 10). PROBLEM: no standalone compatibility checker page exists today; the only check on the site is the "Does my phone support eSIM?" pop-up in the purchase box (components/PlanPicker.tsx, text `compatBody`). Until Badr decides (build a checker page, or treat this article as the reference), the writer links to a sales page purchase box only, not to a "checker".
- Required outbound links (card U2: U3, U4, U5, U8) — none of these articles is published today; the renderer shows a link to an unpublished page as plain text until it is published :
  - U3 — /travel-guides/esim/how-to-activate-esim/ (not published yet; brief written 08/12/2026, same wave 1)
  - U4 — /travel-guides/esim/esim-vs-physical-sim/ (not published yet; wave 5)
  - U5 — /travel-guides/esim/what-is-an-esim/ (not published yet; wave 5)
  - U8 — /travel-guides/esim/how-to-delete-esim/ (not published yet; wave 6)
  - Sales page reached by the product box, if the writer sets `product:` (optional for a universal guide; U1 uses `{ country: turkey, highlightPlan: 10gb }`): /esim/turkey/ (exists).
  - Terms, section "4. Device compatibility" (/terms/, exists) for the rule "must support eSIM and must not be locked to a carrier".
  - No pillar link is required (universal guide, no country).
- Existing pages that must link to this article (3 at least) :
  - Every English sales page links to U2 automatically once it is published (components/DestinationPage.tsx, `helpGuides`, next to the purchase box): /esim/turkey/, /esim/morocco/, /esim/egypt/ (exist; same for every country page). Requirement of 3 existing linking pages: MET at publication.
  - Every article's product box links to U2 automatically (components/guides/GuideParts.tsx, `ProductBox`, T13): U1 /travel-guides/roaming/what-is-data-roaming/ (status review, not published) also links to U2 in its body.
  - Document 10 also lists U2 in the "Liens vers" of U1, U3, U4, U5, U6, U8, TR-V, MA-V, EG-V, JP-V, CN-V, HK-V, MO-V, TR-02, MA-02, EG-02, JP-02, CN-02 (to write when those pages are produced).
- Pitfalls :
  - Cannibalisation: checked in content/keyword-map.csv on 08/12/2026 — "is my phone esim compatible" and "esim compatible phones" appear on U2 only. Neighbours to keep apart: U5 "what is an esim" / "how does esim work" (U2 does not explain what an eSIM is, one sentence and a link), U4 "esim vs physical sim", U3 "how to activate esim" (U2 stops at "your phone is compatible", activation steps go to U3).
  - "The complete list" in the title is a promise: the list must cover every model each manufacturer's page lists, with the date checked; the `stale` check will flag it; models launched later must be added (new iPhone / Galaxy / Pixel launches).
  - No model list copied from a competitor or a third-party database: manufacturers only.
  - Two markets: some models differ between US and UK (e.g. US iPhones eSIM-only, verify): say which market each statement applies to.
  - Consistency with the site: purchase-box text (`compatBody`), sales page FAQ (`q4`/`a4`: "Most recent iPhone, Samsung Galaxy and Google Pixel models support eSIM") and the Terms section 4 must say the same thing as the article.
  - Forbidden wording (lib/content/checks.ts FORBIDDEN): no "guaranteed", "works everywhere", "the cheapest", "the fastest". Do not write that BleuSIM "works on every phone".
  - No invented experience; no "tested" in the title.
- Writer : redacteur-esim · Signed by : badr (author not confirmed in content/authors.yaml, `confirmed: false`: the article cannot be published until Badr confirms the profile) · Reviewed by : badr
