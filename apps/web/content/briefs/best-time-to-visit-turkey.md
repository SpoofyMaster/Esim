<!-- Brief written by editeur-seo on 08/12/2026 (production chain step 1, SEO mission T17). Source: document 10, section 2, card TR-04; content/keyword-map.csv; packages/catalog/src/price-list.json (destination TR). -->
# Brief — Best time to visit Turkey (and Cappadocia)
- Code (document 10) / address : TR-04 / /travel-guides/turkey/best-time-to-visit-turkey/
- Category / country / market : destinations / turkey / uk
- Primary keyword (volume, KD, base, date) : best time to visit turkey — US 2 900 / KD 26 (copied from document 10, card TR-04; base US only, although the market is UK: no UK figure in document 10; Semrush export date not stated, document 10 cites the "Plan SEO" of 4 December)
- Secondary keywords (copied from document 10, card TR-04; base not stated) :
  - best time to visit cappadocia — 390 / KD 20
- Intent : informational (trip planning, month choice). Seasonal decision page; BleuSIM appears only in the box "plan by season and duration".
- What the reader must know in 10 seconds (target short answer, 40–70 words, with a figure) : the best months per region (Istanbul, Aegean / Mediterranean coast, Cappadocia) and why (weather, crowds). The figure: one sourced climate value, e.g. average temperature or sea temperature for a month in one region [VERIFY: Turkish State Meteorological Service (MGM) climate normals].
- Questions to answer (Google "People also ask", Semrush, Reddit) : to be collected by the writer from Google "People also ask" (UK) on the day of writing and listed in the draft notes; no Semrush question export was provided. Questions the card already implies:
  - What is the best month to visit Turkey? (by region)
  - When is the best time to visit Cappadocia / to see the hot air balloons? (secondary keyword)
  - When is it too hot on the coast? When is the sea warm enough to swim?
  - When are prices and crowds lowest?
  - Which holidays and festivals affect travel (Ramadan, Eid / bayram, national holidays)?
  - Is Turkey worth visiting in winter?
- Entities to name : Istanbul, Aegean coast (e.g. Izmir, Bodrum), Mediterranean coast (e.g. Antalya), Cappadocia (Göreme); Turkish State Meteorological Service (MGM); Ramadan, Ramazan Bayramı, Kurban Bayramı; Turkish public holidays; GoTürkiye (official tourism site); hot air balloon flights (and the authority that permits them, if sourced).
- Facts to verify, with the official source expected (values NOT stated here; each must be read at the source, dated, and cited in `sources:` with `accessed`) :
  1. Monthly temperature / rainfall per region (Istanbul, Antalya or Izmir, Nevşehir for Cappadocia) [VERIFY: MGM climate statistics]
  2. Sea temperature by month on the coast, if quoted [VERIFY: MGM or another official marine source]
  3. Dates of Ramadan and the two bayrams in the years covered, and national holidays [VERIFY: Diyanet calendar / official Turkish public holiday list] (document 10: "verify dates")
  4. Hot air balloon flights in Cappadocia: season, cancellations for weather, who authorises flights [VERIFY: Turkish civil aviation authority (SHGM) or GoTürkiye page]
  5. Crowds and prices by month: only from an official source (e.g. tourism arrivals statistics from the Ministry of Culture and Tourism / TÜİK) [VERIFY]; otherwise phrase as general advice without figures
  6. BleuSIM box (document 10: "forfait conseillé selon la saison et la durée"): plans from packages/catalog/src/price-list.json, destination TR — `<PlanPrice country="turkey" plan="5gb" />`, `plan="10gb"`, `plan="20gb"`, `plan="unlimited-7d"` (validated); `unlimited-15d` shows "See plans" (not validated). Any "X GB for a week" advice needs a stated basis (see pitfalls).
- Field data needed (yes/no, which) : no. No "we visited in May" wording.
- BleuSIM's own contribution (what competitors don't have) : (1) month-by-month table built from official climate data with the source and date; (2) the BleuSIM box matching plan to trip length (short break → 30-day GB plan; heavy use for a week → unlimited 7 days with its rule: 2 GB a day at full speed, then 500 kbps, from the price list).
- Required outbound links (card TR-04: TR-P, TR-V, TR-11, TR-03) :
  - TR-P — /travel-guides/turkey/ (not published yet; brief written 08/12/2026) — in the first 150 words (T13/T14).
  - TR-V — /esim/turkey/ (exists) — via the product box (`product: { country: turkey, highlightPlan: 10gb }`, or `unlimited-7d` if the box recommends it).
  - TR-11 — /travel-guides/turkey/turkey-itinerary-7-days/ (not published yet; wave 5, no brief) — plain text until published.
  - TR-03 — /travel-guides/turkey/turkey-travel-tips/ (not published yet; brief written 08/12/2026)
- Existing pages that must link to this article (3 at least) :
  - Document 10: only TR-03 and TR-11 link to TR-04, plus the pillar's automatic list (TR-P). None exists.
  - TR-04 is NOT in the sales page "Travel tips for Turkey" block (TR-02, TR-03, TR-05: lib/content/site.ts) and gets no automatic link from /esim/turkey/.
  - Requirement of 3 existing linking pages: NOT met today (0 existing pages). After wave 2: TR-P (auto list) + TR-03 (body link) = 2, plus related-article blocks of TR-02 / TR-05 (automatic, same-country P1 articles, lib/content/site.ts `relatedDocs`, not guaranteed). Proposal for Badr (not in document 10): add a TR-04 link in TR-02 (data needs by season) or TR-05, so that 3 is reached in wave 2.
- Pitfalls :
  - Cannibalisation: checked in content/keyword-map.csv on 08/12/2026 — "best time to visit turkey" and "best time to visit cappadocia" appear on TR-04 only. TR-11 "turkey itinerary 7 days" is a different query: TR-04 links to it, no itinerary in TR-04.
  - Volume is US-only in document 10 while the market is UK; UK figure to pull if Badr wants it.
  - Dates: religious holiday dates move each year; give the year, the source and the date read; the `stale` check will flag the page.
  - Data advice: "how much data for X days" must not be invented; give a method or a sourced figure (same rule as TR-02, which owns this question in depth: link to TR-02 rather than repeat).
  - Forbidden wording: no "guaranteed", "works everywhere", "the cheapest", "the fastest" (e.g. not "the cheapest month" unless a source proves it); "unlimited" only with its rule in the same paragraph.
  - No invented experience; no "tested".
- Writer : redacteur-destinations · Signed by : badr (author not confirmed in content/authors.yaml, `confirmed: false`: the article cannot be published until Badr confirms the profile) · Reviewed by : badr
