<!-- Brief written by editeur-seo on 08/12/2026 (production chain step 1, SEO mission T17). Source: document 10, section 2, card TR-P; document 09, T11 (pillar template) and T13; content/keyword-map.csv; packages/catalog/src/price-list.json (destination TR). -->
# Brief — Staying connected in Turkey: the complete guide
- Code (document 10) / address : TR-P (country pillar) / /travel-guides/turkey/
- Category / country / market : destinations / turkey / uk (UK first; US roaming costs also shown in the facts table, document 09 T11 pillar template)
- Primary keyword (volume, KD, base, date) : PROPOSED, to be confirmed by Badr: **internet in turkey** — volume UNKNOWN, KD UNKNOWN (document 10 card TR-P: "à relever dans Semrush (pistes : internet in turkey, turkey sim card for tourists) [INCONNU]"; no Semrush export provided; not estimated). Base to pull: UK (market), and US for reference.
  - Why this one: it is the first lead named by document 10, it matches the pillar's question ("how do I get internet in Turkey", all options), and it is not used by any page in content/keyword-map.csv.
  - Rejected: "turkey sim card for tourists" (contains "turkey sim card", a secondary keyword of the sales page TR-V /esim/turkey/: same purchase intent, cannibalisation); "esim turkey", "turkey esim" (TR-V); "does esim work in turkey", "turkey imei registration" (TR-02 secondaries); "o2 roaming turkey", "ee roaming turkey" (R3).
- Secondary keywords (PROPOSED, volumes unknown, to pull from Semrush before writing; none is used elsewhere in the keyword map) :
  - mobile data in turkey (volume unknown)
  - wifi in turkey (volume unknown)
  - Do not add any "sim card" or "esim" + turkey phrase (TR-V, TR-02).
- Intent : informational, top of funnel: the reader wants to know all ways to get online in Turkey and pick one. The pillar orients and distributes links (all TR articles, TR-V, R3, U1); comparison of eSIM providers stays in TR-02.
- What the reader must know in 10 seconds (target short answer, 40–70 words, with a figure) : the options to get internet in Turkey, from the cheapest to the simplest (document 10): home carrier roaming, local SIM, travel eSIM, Wi-Fi. The figure: one sourced, dated number, e.g. a UK carrier's daily roaming charge for Turkey (U1 already cites EE's Roaming Pass and Vodafone's Zone C daily charge, read 07/12/2026: re-read at the source, not copied) or the BleuSIM 10 GB price via `<PlanPrice country="turkey" plan="10gb" />` (the tag does not count as a written figure; a written figure must be sourced).
- Questions to answer (Google "People also ask", Semrush, Reddit) : to be collected by the writer from Google "People also ask" (UK) on the day of writing and listed in the draft notes; no Semrush question export was provided. Questions the card already implies:
  - What is the best way to get internet in Turkey as a tourist? (answer by traveller type, no "the best" / "the cheapest" claim)
  - Which mobile networks are there in Turkey? Is there 5G?
  - Can I buy a local SIM at Istanbul airport, and what does it cost?
  - Will my UK phone work in Turkey, and what will my carrier charge? (summary, link R3)
  - Do I need to register my phone's IMEI in Turkey? (summary, link TR-02 / R3)
  - Is there free public Wi-Fi in Istanbul / at the airport?
- Entities to name : Turkcell, Vodafone Turkey, Türk Telekom; BTK (Turkish telecoms regulator, Bilgi Teknolojileri ve İletişim Kurumu) for the IMEI rule; e-Devlet (if the IMEI registration process is described there); Istanbul Airport, Sabiha Gökçen Airport (only for SIM shops / Wi-Fi, if sourced); UK carriers EE, O2, Vodafone UK, Three, Sky; US carriers Verizon, AT&T, T-Mobile (roaming row); BleuSIM.
- Facts to verify, with the official source expected (values NOT stated here; each must be read at the source, dated, and cited in `sources:` with `accessed`) :
  1. The three mobile network operators in Turkey and their names as used today [VERIFY: BTK or each operator's official site]
  2. 4G / 5G availability in Turkey (5G launch status and date, coverage claims) [VERIFY: BTK and operators' official pages]
  3. Price of a tourist SIM / tourist package from each operator, where sold, and what ID is needed [VERIFY: Turkcell, Vodafone TR, Türk Telekom tourist package pages]
  4. The IMEI rule for foreign phones: how long a phone with a foreign SIM can be used before registration, whether it applies to eSIM / data-only use, and the registration fee and procedure [VERIFY: BTK / e-Devlet official pages]. Detail belongs to TR-02 and R3; the pillar gives the rule in two sentences with the date.
  5. UK carriers' cost for Turkey (EE, O2, Vodafone UK, Three, Sky) [VERIFY: each carrier's official price page or price guide, dated; same sources as U1 / R3]
  6. US carriers' cost for Turkey (Verizon TravelPass, AT&T International Day Pass, T-Mobile) [VERIFY: each carrier's official page, dated]
  7. Public Wi-Fi: free Wi-Fi at Istanbul Airport (conditions, time limit) and city Wi-Fi (e.g. Istanbul municipality Wi-Fi) [VERIFY: airport and municipality official pages]
  8. BleuSIM facts for Turkey (internal source: packages/catalog/src/price-list.json, destination TR; confirm with Badr before stating): networks listed Turkcell, Vodafone, Türk Telekom; technologies 3G / 4G / 5G; data exit countries NL and FR; plans 3 / 5 / 10 / 20 GB (30 days), unlimited 7 days and unlimited 15 days (2 GB a day at full speed, then 500 kbps). [VERIFY: Badr — whether the eSIM can use all three networks or depends on the supplier, and when data exits via NL vs FR]
- Field data needed (yes/no, which) : no for the first version. Optional later: Badr's speed measurements in Turkey (content/data/field-tests.yaml has no rows today). Until then, the "network on site" section stays cautious (document 10, section 8) and no "tested" wording.
- BleuSIM's own contribution (what competitors don't have) : (1) the facts table of the country (operators, 4G/5G, local SIM price, UK and US roaming cost), each row with its source and date (document 09 T11 pillar template); (2) the local carrier and data exit country of the BleuSIM eSIM (from the price list, confirmed by Badr); (3) the full list of Turkey guides grouped by theme (generated automatically from published articles).
- Required outbound links (card TR-P: all TR articles, TR-V, R3, U1) :
  - TR-V — /esim/turkey/ (exists): product box (`product: { country: turkey, highlightPlan: 10gb }`) and in the "options" section.
  - U1 — /travel-guides/roaming/what-is-data-roaming/ (status review, not published; T13: automatic link from every pillar).
  - R3 — /travel-guides/roaming/uk-phone-in-turkey/ (not published yet; wave 2) in the roaming row.
  - All TR articles: the list is generated automatically from published articles (T13). In the body, link at least: TR-02 /travel-guides/turkey/best-esim-for-turkey/, TR-03 /travel-guides/turkey/turkey-travel-tips/, TR-04 /travel-guides/turkey/best-time-to-visit-turkey/, TR-05 /travel-guides/turkey/istanbulkart/ (briefs written 08/12/2026, not published); TR-06 to TR-12 (not briefed, wave 5–6) appear in the list once published.
  - Not linked: TR-07 visa and TR-09 safety until published (renderer shows plain text anyway).
- Existing pages that must link to this article (3 at least) :
  - /esim/turkey/ (exists): links to the pillar automatically once it is published (components/DestinationPage.tsx, `pillarOf`).
  - Every TR article must link to the pillar in its first 150 words (T13, checked by T14): TR-02, TR-03, TR-04, TR-05 (briefs written 08/12/2026, not published), R3 (not published).
  - U1 (status review) does not link to TR-P today; it is not required to by document 10.
  - Requirement of 3 existing linking pages: NOT met today (only /esim/turkey/ exists). Met if TR-P is published in the same wave as TR-02 / TR-03 / TR-05 (wave 2, document 10 section 7), which is the plan.
- Pitfalls :
  - Keyword: the primary keyword is a proposal with unknown volume; content/keyword-map.csv still has an empty `primary_keyword` for TR-P ("keyword to research in Semrush"). The keyword map must be updated (one keyword = one page) once Badr confirms it and gives the Semrush figures; the T14 check needs a `primaryKeyword` in the front matter.
  - Cannibalisation with TR-V (/esim/turkey/: "esim turkey", "turkey esim", "turkey sim card"): the pillar does not target them, and does not use "Turkey eSIM" as an H1/H2 anchor; the eSIM option points to TR-V (buy) and TR-02 (compare).
  - Cannibalisation with TR-02 and R3: provider comparison stays in TR-02; carrier-by-carrier roaming detail stays in R3; the pillar summarises (one row each) and links.
  - Honesty: if a UK reader's plan already covers Turkey at a fair price (e.g. a carrier bolt-on or Sky's Roaming Passport, verify), say so.
  - Forbidden wording: no "guaranteed coverage", "works everywhere", "the cheapest", "the fastest" (document 10's "from the cheapest to the simplest" is an ordering of options, each cost sourced; no superlative claim about BleuSIM); "unlimited" only with its rule in the same paragraph (2 GB a day at full speed, then 500 kbps, from the price list).
  - Prices: no BleuSIM price written by hand; `<PlanPrice country="turkey" plan="unlimited-15d" />` shows "See plans" today (price not validated); 3gb / 5gb / 10gb / 20gb / unlimited-7d are validated.
  - Every operator / local SIM price changes often: each with its date; the `stale` check will flag the page.
  - No invented experience; no "tested".
- Writer : redacteur-destinations · Signed by : badr (author not confirmed in content/authors.yaml, `confirmed: false`: the article cannot be published until Badr confirms the profile) · Reviewed by : badr
