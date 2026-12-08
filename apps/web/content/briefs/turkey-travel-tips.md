<!-- Brief written by editeur-seo on 08/12/2026 (production chain step 1, SEO mission T17). Source: document 10, section 2, card TR-03; content/keyword-map.csv; packages/catalog/src/price-list.json (destination TR). -->
# Brief — Turkey travel tips for first-timers
- Code (document 10) / address : TR-03 / /travel-guides/turkey/turkey-travel-tips/
- Category / country / market : destinations / turkey / uk
- Primary keyword (volume, KD, base, date) : turkey travel tips — US 880 / KD 11 (copied from document 10, card TR-03; base US only, although the market is UK: no UK figure in document 10; Semrush export date not stated, document 10 cites the "Plan SEO" of 4 December)
- Secondary keywords : none in document 10 or content/keyword-map.csv.
- Intent : informational (trip preparation). Broad first-timer checklist; each tip is short and links to the detailed article when one exists.
- What the reader must know in 10 seconds (target short answer, 40–70 words, with a figure) : the 3–4 things first-timers get wrong (cash vs card, Istanbulkart for transport, dress code in mosques, getting online on arrival). The figure: one sourced fact, e.g. the price of an Istanbulkart or a single fare [VERIFY: Metro Istanbul / İstanbulkart official site], or the BleuSIM price via `<PlanPrice country="turkey" plan="10gb" />` (tag, not a written figure).
- Questions to answer (Google "People also ask", Semrush, Reddit) : to be collected by the writer from Google "People also ask" (UK) on the day of writing and listed in the draft notes; no Semrush question export was provided. Questions the card already implies:
  - Should I use cash or card in Turkey? Which currency?
  - How do I get around Istanbul? (Istanbulkart, link TR-05)
  - Which apps are useful in Turkey? (BiTaksi, Google Maps; Uber link TR-10)
  - What should I wear to visit a mosque?
  - Do you tip in Turkey? (summary, link TR-12)
  - Is Turkey safe for first-time visitors? (one neutral line pointing to the FCDO page; TR-09 not published)
  - How do I get internet as soon as I land?
- Entities to name : Turkish lira (TRY); Istanbulkart; BiTaksi; Google Maps; Uber (only as a link to TR-10); Diyanet / mosque visiting rules (if sourced); FCDO (UK government travel advice for Turkey); Istanbul Airport; Turkcell, Vodafone Turkey, Türk Telekom (internet tip).
- Facts to verify, with the official source expected (values NOT stated here; each must be read at the source, dated, and cited in `sources:` with `accessed`) :
  1. Currency and payment: Turkish lira, card acceptance, cash withdrawal [VERIFY: FCDO Turkey travel advice "Money" section; Central Bank of the Republic of Türkiye if needed]
  2. Istanbulkart: where to buy, card price, how fares work [VERIFY: İstanbulkart official site / Metro Istanbul / IETT] — detail in TR-05
  3. BiTaksi: what it does, availability [VERIFY: BiTaksi official site / app store listing]
  4. Mosque visits: dress code, prayer times, shoes [VERIFY: official mosque / Diyanet or Istanbul tourism (GoTürkiye) page]
  5. Tipping customs (summary only) [VERIFY: an official tourism source if one exists, e.g. GoTürkiye; otherwise leave the figure to TR-12 and say no official rule exists]
  6. Basic safety and emergency number [VERIFY: FCDO Turkey travel advice; official emergency number 112, verify]
  7. Entry requirements for UK citizens (one line only, link TR-07 when published) [VERIFY: FCDO "Entry requirements" for Turkey]
  8. Internet on arrival: options (eSIM installed before leaving, local SIM, airport Wi-Fi) [VERIFY: same sources as TR-P; BleuSIM facts from packages/catalog/src/price-list.json, confirmed by Badr]
  - Document 10 asks for 12 to 15 tips: every tip carrying a fact needs a source; opinion tips ("carry small notes") must be presented as advice, not as fact.
- Field data needed (yes/no, which) : no. No "on our last trip" or "when I landed" wording.
- BleuSIM's own contribution (what competitors don't have) : the "internet from the moment you land" tip done properly: install at home, keep data roaming off on the home line and on for the eSIM line (same per-line rule as U1 / U3), and which Turkish network the BleuSIM eSIM uses (once Badr confirms it, price list lists Turkcell, Vodafone, Türk Telekom). Each tip dated and sourced, which most "travel tips" lists are not.
- Required outbound links (card TR-03: TR-P, TR-V, TR-05, TR-04, TR-10, TR-12) :
  - TR-P — /travel-guides/turkey/ (not published yet; brief written 08/12/2026) — in the first 150 words (T13/T14).
  - TR-V — /esim/turkey/ (exists) — via the product box (`product: { country: turkey, highlightPlan: 10gb }`).
  - TR-05 — /travel-guides/turkey/istanbulkart/ (not published yet; brief written 08/12/2026)
  - TR-04 — /travel-guides/turkey/best-time-to-visit-turkey/ (not published yet; brief written 08/12/2026)
  - TR-10 — /travel-guides/turkey/uber-in-istanbul/ (not published yet; wave 5, no brief) — plain text until published.
  - TR-12 — /travel-guides/turkey/tipping-in-turkey/ (not published yet; wave 6, no brief) — plain text until published.
  - Suggested, not required: TR-02 /travel-guides/turkey/best-esim-for-turkey/ in the internet tip.
- Existing pages that must link to this article (3 at least) :
  - /esim/turkey/ (exists): "Travel tips for Turkey" block lists TR-03 once published (lib/content/site.ts, `TRAVEL_TIPS.turkey`).
  - Document 10: TR-02, TR-04, TR-05, TR-07, TR-09, TR-12 and TR-P link to TR-03 — none published.
  - Requirement of 3 existing linking pages: NOT met today (only /esim/turkey/ exists). Met if published in wave 2 with TR-P, TR-02, TR-04, TR-05.
- Pitfalls :
  - Cannibalisation: checked in content/keyword-map.csv on 08/12/2026 — "turkey travel tips" appears on TR-03 only. Overlaps to keep short (one or two lines + link): TR-05 "istanbulkart", TR-10 "uber in istanbul", TR-12 "tipping in turkey", TR-07 visa, TR-09 "is turkey safe to travel". Do not target their keywords in H2s.
  - Volume is US-only in document 10 while the market is UK: Badr may want the UK figure from Semrush before ranking priorities.
  - Safety: neutral tone, FCDO only, no claim of our own (redacteur-tips rule applies to safety lines).
  - Currency and prices: TRY prices change fast (inflation): any lira figure with its date; no conversion to GBP by hand.
  - Forbidden wording: no "guaranteed", "works everywhere", "the cheapest", "the fastest"; "unlimited" only with its rule in the same paragraph.
  - No invented experience; no "tested".
- Writer : redacteur-destinations · Signed by : badr (author not confirmed in content/authors.yaml, `confirmed: false`: the article cannot be published until Badr confirms the profile) · Reviewed by : badr
