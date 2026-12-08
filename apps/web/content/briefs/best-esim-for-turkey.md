<!-- Brief written by editeur-seo on 08/12/2026 (production chain step 1, SEO mission T17). Source: document 10, section 2, card TR-02; document 09, annex (title corrections) and T16 (balanced comparisons); content/keyword-map.csv; packages/catalog/src/price-list.json (destination TR). -->
# Brief — Best eSIM for Turkey (2027): plans compared
- Code (document 10) / address : TR-02 / /travel-guides/turkey/best-esim-for-turkey/ (no year in the address, document 09 annex)
- Title : "Best eSIM for Turkey (2027): plans compared" (43 characters). Not "tested": `fieldTest.done` is false (document 09 annex, T14). The year is allowed in the title only.
- Category / country / market : destinations / turkey / uk
- Primary keyword (volume, KD, base, date) : best esim for turkey — US 720 / KD 28 · UK 2 400 / KD 24 (copied from document 10, card TR-02; Semrush export date not stated in document 10, which only cites the "Plan SEO" of 4 December as its data source)
- Secondary keywords (copied from document 10, card TR-02; base not stated; export date not stated) :
  - does esim work in turkey — 40 / KD 12
  - holafly turkey — 20 (KD not stated)
  - turkey imei registration — 20 (KD not stated)
- Intent : commercial investigation: the reader compares providers before buying. The answer is "which type of plan for which traveller" (document 10), not "buy BleuSIM".
- What the reader must know in 10 seconds (target short answer, 40–70 words, with a figure) : which plan suits which trip (short city break, 1–2 weeks, heavy user), and that a travel eSIM uses a Turkish network (name it). The figure: the BleuSIM price via `<PlanPrice country="turkey" plan="10gb" />` (from the price list) and/or one dated competitor price read on its official page. No figure without source.
- Questions to answer (Google "People also ask", Semrush, Reddit) : to be collected by the writer from Google "People also ask" (UK) on the day of writing and listed in the draft notes; no Semrush question export was provided. Questions the card already implies:
  - Does an eSIM work in Turkey? (secondary keyword)
  - Which eSIM is best for Turkey? (answer by traveller type; no "the best" / "the cheapest" claim about any brand)
  - How much data do I need for 7 days / 14 days in Turkey?
  - Do I need to register my phone's IMEI in Turkey if I use an eSIM? (secondary keyword)
  - Is Holafly / Airalo good for Turkey? (secondary keyword "holafly turkey": factual, neutral)
  - Is an unlimited eSIM really unlimited? (fair-use rules of each provider)
  - Do I need an eSIM at all if my UK plan covers Turkey? (link R3)
- Entities to name : BleuSIM, Airalo, Holafly, Saily, Nomad (document 10's list); Turkcell, Vodafone Turkey, Türk Telekom; BTK (IMEI rule); UK carriers for the "your plan may be enough" section: EE, O2, Vodafone UK, Three, Sky (Roaming Passport).
- Facts to verify, with the official source expected (values NOT stated here; each must be read at the source, dated, and cited in `sources:` with `accessed`) :
  1. Airalo — Turkey plans: price of the plans closest to 5 / 10 / 20 GB, validity, any unlimited plan and its rule, network(s) used, data exit country if stated [VERIFY: Airalo's official Turkey eSIM page on airalo.com, URL recorded by the writer]
  2. Holafly — Turkey plans: prices by duration, unlimited data rule (fair use, speed after a threshold, hotspot limits), network, exit country if stated [VERIFY: Holafly's official Turkey eSIM page on holafly.com]
  3. Saily — Turkey plans: prices 5 / 10 / 20 GB, validity, unlimited if any and its rule, network, exit country if stated [VERIFY: Saily's official Turkey eSIM page on saily.com]
  4. Nomad — Turkey plans: same fields [VERIFY: Nomad's official Turkey eSIM page on getnomad.app]
  - For each competitor: the price as shown on its own site on the day of reading, the currency shown, the date; if a field (network, exit country, fair-use rule) is not published, write "not stated on its site", never a guess. Prices from comparison sites, affiliate blogs or Reddit are NOT sources. No competitor value is given in this brief.
  5. BleuSIM plans (internal source: packages/catalog/src/price-list.json, destination TR, read 08/12/2026): plan ids `3gb`, `5gb`, `10gb`, `20gb` (30 days, price status "validated"), `unlimited-7d` ("validated", 2 GB a day at full speed then 500 kbps), `unlimited-15d` (status "new_to_validate": the tag shows "See plans"). Prices ONLY via `<PlanPrice country="turkey" plan="5gb" />`, `plan="10gb"`, `plan="20gb"`, `plan="unlimited-7d"` (and `plan="3gb"` if useful). Networks listed: Turkcell, Vodafone, Türk Telekom; technologies 3G/4G/5G; data exit NL and FR. [VERIFY: Badr — which network(s) the eSIM actually attaches to, and when the exit is NL vs FR, before writing "operator" and "exit country" in the table]
  6. The IMEI registration rule for foreign phones in Turkey, and whether it applies to a phone using only a foreign eSIM for data (duration of use allowed, fee) [VERIFY: BTK / e-Devlet official pages]
  7. Data needs for 7 and 14 days: no official source gives "how much data a tourist needs". The writer gives a method (check your own usage in phone settings) plus, if used, consumption figures from official sources (e.g. a streaming or maps provider's help page stating data per hour) [VERIFY: provider help pages]. No invented "average traveller uses X GB".
  8. When the reader's plan is enough: Sky Mobile Roaming Passport coverage of Turkey and price; any UK carrier bolt-on including Turkey [VERIFY: sky.com and each carrier's official page, dated; same as R3 / R4]
- Field data needed (yes/no, which) : not required. Without a real field test (content/data/field-tests.yaml has no rows), no "tested", no speed claim, no "we used it in Istanbul". If Badr runs a test later, the title may change only after `fieldTest.done: true`.
- BleuSIM's own contribution (what competitors don't have) : (1) operator and data exit country shown for BleuSIM (document 10, and document 09 T11 "Before you buy"), once Badr confirms them; the same columns for competitors when they publish them; (2) honesty about when BleuSIM is not the best choice (document 10): e.g. a competitor with a voice number, a longer unlimited plan with a validated price, or the reader's own carrier plan; (3) the dated comparison table (T16 "balanced comparisons").
- Required outbound links (card TR-02: TR-P, TR-V, TR-03, TR-05, R3, U2, U3) :
  - TR-P — /travel-guides/turkey/ (not published yet; brief written 08/12/2026) — in the first 150 words (T13/T14 error otherwise).
  - TR-V — /esim/turkey/ (exists) — via the product box (`product: { country: turkey, highlightPlan: 10gb }`) and the PlanPrice links.
  - TR-03 — /travel-guides/turkey/turkey-travel-tips/ (not published yet; brief written 08/12/2026)
  - TR-05 — /travel-guides/turkey/istanbulkart/ (not published yet; brief written 08/12/2026)
  - R3 — /travel-guides/roaming/uk-phone-in-turkey/ (not published yet; wave 2)
  - U2 — /travel-guides/esim/is-my-phone-esim-compatible/ and U3 — /travel-guides/esim/how-to-activate-esim/ (not published yet; briefs written 08/12/2026; also added automatically by the product box once published)
  - Competitors' official pages as external sources (rel="noopener", in `sources:`).
- Existing pages that must link to this article (3 at least) :
  - /esim/turkey/ (exists): "Travel tips for Turkey" block lists TR-02 first once published (lib/content/site.ts, `TRAVEL_TIPS.turkey`).
  - TR-P (pillar, auto list) and R3 (document 10: R3 → TR-02) — not published.
  - Proposal (not in document 10): TR-03 and TR-04 can link to TR-02 from their "internet on arrival" / BleuSIM box sentence.
  - Requirement of 3 existing linking pages: NOT met today (only /esim/turkey/ exists). Met if published with TR-P and R3 in wave 2.
- Pitfalls :
  - Cannibalisation: checked in content/keyword-map.csv on 08/12/2026 — "best esim for turkey" and its secondaries appear on TR-02 only. "esim turkey", "turkey esim", "turkey sim card" belong to TR-V (/esim/turkey/): never as primary/secondary here, and not as the anchor text of the H1 or H2s; the product box links to TR-V. "o2 roaming turkey" / "ee roaming turkey" belong to R3: one paragraph + link only.
  - Title: no "tested"; keep "plans compared". The "(2027)" in the title (document 10 / keyword map) is fine if the article is published in 2027; if Badr publishes in December 2026, decide the year before publication.
  - Superlatives: "Best eSIM" is the query, not a claim. The article must not say BleuSIM (or anyone) is "the best", "the cheapest" or "the fastest" (FORBIDDEN); it says "best for <traveller type>, because <sourced fact>".
  - "Unlimited": every unlimited plan (BleuSIM and competitors) with its usage rule in the same paragraph (T14 error otherwise).
  - Currencies: BleuSIM prices come out of the price list in USD; competitors may show GBP to a UK reader. Do not convert by hand; show each price in the currency read at the source, with the date, and say so above the table.
  - Competitor brands: neutral, factual, dated; no disparaging wording; no logos.
  - IMEI: give only the sourced rule; it is a sensitive point (phones blocked after the allowed period): dated and linked to BTK.
  - No invented experience; no fake reviews or "users say".
- Writer : redacteur-destinations · Signed by : badr (author not confirmed in content/authors.yaml, `confirmed: false`: the article cannot be published until Badr confirms the profile) · Reviewed by : badr
