<!-- Fact check written on 10/12/2026 together with the article (writer and checker in the same pass). Article: content/guides/esim/esim-with-phone-number.md (U7). -->
# Fact check: eSIM with a phone number: do you need one? (U7)

- Article: `apps/web/content/guides/esim/esim-with-phone-number.md`
- Checked on: 10 December 2026. All 10 cited sources were opened that day. Apple 109317, 118227, 104972, Pixel Help 9449293 and 2926415, Samsung US ANS10001619 and both WhatsApp pages were read in the built-in browser (collapsed sections expanded, Samsung accordions read from the page DOM). Apple 109037 and the iPhone User Guide were read with WebFetch.
- WhatsApp pages: WebFetch and curl got a French page or an error page; the English text was read in the built-in browser. Page 241717537051223 redirects to 5315147411944059 ("About data roaming charges"); the canonical id is cited.
- Site claims about BleuSIM were checked against `apps/web/lib/i18n/dict/en.ts` and `app/[lang]/support/page.tsx`.
- Result: **all claims ✅, 0 ❌, 0 `[VERIFY]`**. `npx tsx scripts/seo.ts check`: 0 errors, 0 warnings for this article. Status: `published`.

## Table

| Fact | Where in the article | Verified source (link, date) | Status | Note |
|---|---|---|---|---|
| Many local network provider plans come with a local phone number; ID such as a passport may be required depending on local regulations | keyFacts, FAQ 1, "Data-only or with a number", "Do you actually need a local number?" | [Apple 118227 (en-gb)](https://support.apple.com/en-gb/118227), published 25 Oct 2026, read 10/12/2026 | ✅ | "Many of these plans come with a local phone number." Prepaid and postpaid plans are both mentioned. |
| Worldwide providers offer prepaid data plans with different data amounts, durations and countries; many App Store apps offer data-only eSIM plans | keyFacts, FAQ 1, first H2 | Apple 118227, 10/12/2026 | ✅ | The "over 190 countries" figure on the page was not used. |
| BleuSIM plans are data only; the usual SIM keeps the number for calls and texts | first H2, FAQ 1 | `en.ts`: `trustData` "Data only, keep your usual number"; `techTypeValue` "Data only (no phone number)"; `a3` "BleuSIM plans are data only, so your usual SIM stays active for calls and texts", 10/12/2026 | ✅ | Site's own description, unambiguous. |
| Dual SIM with an eSIM: iPhone XS, XS Max, XR or later | "How do you keep your home number" | [Apple 109317 (en-gb)](https://support.apple.com/en-gb/109317), published 3 Nov 2026, 10/12/2026 | ✅ | |
| Both numbers can make and receive voice and FaceTime calls and send iMessage, SMS and MMS; one mobile data network at a time | answer, keyFacts, FAQ 2, iPhone section | Apple 109317, 10/12/2026 | ✅ | Exact wording on the page. |
| If both lines are on, the primary line's capabilities keep working | iPhone section | Apple 118227, 10/12/2026 | ✅ | "If you choose to keep both lines on, the capabilities on your primary line will continue to work." |
| iPhone: Settings > Mobile Service or Mobile Data; Mobile Data > tap the number to use for mobile data | iPhone steps 1 and 4 | Apple 109317, 10/12/2026 | ✅ | |
| iPhone: tap a line, then Turn On this Line; Default Voice Line > tap a line | iPhone steps 2–3 | [iPhone User Guide, Use Dual SIM](https://support.apple.com/en-gb/guide/iphone/iph9c5776d3c/ios), 10/12/2026 | ✅ | The User Guide uses US labels ("Cellular") even on the en-gb site; the article says US iPhones say Cellular. |
| iPhone data roaming per number: tap the number, Mobile Data Options, Data Roaming | iPhone step 5, FAQ 5, roaming section | [Apple 109037 (en-gb)](https://support.apple.com/en-gb/109037), published 24 Oct 2026, 10/12/2026 | ✅ | Page gives the per-number "turn on" path; the same switch is used to leave it off on the home number. |
| Data Roaming = internet access over a mobile data network | SMS checklist step 2 | Apple 109037, 10/12/2026 | ✅ | "Data Roaming permits internet access over a mobile data network." |
| You might still incur roaming fees from your home eSIM when using both lines | FAQ 5, roaming section | Apple 118227, 10/12/2026 | ✅ | |
| Choose which plans to use for iMessage and FaceTime, either or both numbers | iMessage section | Apple 109317, 10/12/2026 | ✅ | |
| Using only the travel eSIM, FaceTime and iMessage keep working on the home line; VoIP calls and messages on the home line while travelling | iMessage section | Apple 118227, 10/12/2026 | ✅ | |
| iMessage over Wi-Fi or mobile data; falls back to mobile data if Wi-Fi unavailable; SMS/MMS are network-provider services needing a text-messaging plan | answer, FAQ 4, iMessage and SMS sections | [Apple 104972 (en-gb)](https://support.apple.com/en-gb/104972), published 22 May 2026, 10/12/2026 | ✅ | |
| On a call, if the other number's provider supports Wi-Fi Calling, you can answer calls on the other number; check with provider for availability and fees | roaming section | Apple 109317, 10/12/2026 | ✅ | |
| If data roaming is on for the data number, the voice-only number disables Visual Voicemail and MMS | roaming section | Apple 109317 (footnote), 10/12/2026 | ✅ | |
| Pixel 3a or later: one physical SIM and one eSIM; some steps Android 11 and up | "How do you keep your home number", Pixel section, keyFacts | [Pixel Help 9449293](https://support.google.com/pixelphone/answer/9449293?hl=en), 10/12/2026 | ✅ | |
| Pixel: Network & internet > SIMs; "Your primary SIMs": Calls, Texts, Mobile data; one SIM default for data | Pixel steps 1–2, keyFacts | Pixel Help 9449293, 10/12/2026 | ✅ | |
| Pixel 8 / 8 Pro and earlier: on a call, calls to the other SIM go to voicemail | roaming section | Pixel Help 9449293, 10/12/2026 | ✅ | |
| Pixel: Roaming listed under Network & internet > SIMs; tabs at the top of "Mobile network settings" per SIM | Pixel step 3 | [Pixel Help 2926415](https://support.google.com/pixelphone/answer/2926415?hl=en), 10/12/2026 | ✅ | |
| Galaxy: Settings > Connections > SIM manager; switch next to each SIM enables or disables it; Primary SIM sets default for calls, texts and data; screens vary by carrier, software, model; dual SIM model list | Samsung section, keyFacts | [Samsung US ANS10001619](https://www.samsung.com/us/support/answer/ANS10001619/), 10/12/2026 | ✅ | |
| WhatsApp: with a local SIM you can still use WhatsApp with your home number; same internet connection as browsing and email; to re-verify, the SIM for the number must be in the device with phone or SMS service | answer, keyFacts, FAQ 3, WhatsApp section | [WhatsApp, About data roaming charges](https://faq.whatsapp.com/5315147411944059/), 10/12/2026 | ✅ | |
| WhatsApp registration: must receive a code by SMS or phone call; may not work if roaming or bad connection; code by email possible when logging in to an existing account with an email added | WhatsApp section | [WhatsApp, How to register your phone number](https://faq.whatsapp.com/684051319521343/), 10/12/2026 | ✅ | |
| BleuSIM support contact | last paragraph | `app/[lang]/support/page.tsx` (`EMAIL = "contact@bleusim.com"`), 10/12/2026 | ✅ | Linked to /support/, no address in the text. |

## Claims dropped as unverifiable

- "Your chats and contacts stay the same" on WhatsApp: not stated on the pages read. Replaced by "with the same number".
- A tip that authenticator apps or app notifications avoid SMS codes: no official source read; removed.
- Samsung per-SIM data roaming steps: not shown on Samsung's pages (see the U3 fact check); the article links to the roaming guide instead.
- Whether SMS reaches a home line abroad, and at what cost: carrier-specific; the article says to check the carrier's roaming terms and gives no figure.
