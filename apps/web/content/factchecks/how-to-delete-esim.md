<!-- Fact check written on 10/12/2026 together with the article (writer and checker in the same pass). Article: content/guides/esim/how-to-delete-esim.md (U8). -->
# Fact check: How to delete an eSIM, and can you reuse it? (U8)

- Article: `apps/web/content/guides/esim/how-to-delete-esim.md`
- Checked on: 10 December 2026. All 9 cited sources were opened that day. Apple 102421 (en-us and en-gb), 102478 and the iPhone User Guide with WebFetch; Apple 118227 and 109317, Pixel Help 9449293 (collapsed sections expanded) and both Samsung pages in the built-in browser (Samsung accordions read from the page DOM).
- Site claims about BleuSIM were checked against `apps/web/app/[lang]/support/page.tsx` and `apps/web/lib/legal.ts`.
- Result: **all claims ✅, 0 ❌, 0 `[VERIFY]`**. `npx tsx scripts/seo.ts check`: 0 errors, 0 warnings for this article. Status: `published`.

## Table

| Fact | Where in the article | Verified source (link, date) | Status | Note |
|---|---|---|---|---|
| iPhone: Settings > Cellular (UK: Mobile) > Delete eSIM (single plan) or tap the plan > Delete Plan (several plans) | answer, keyFacts, iPhone steps | [Apple 102421 (en-us)](https://support.apple.com/en-us/102421), published 17 Sep 2026; [en-gb](https://support.apple.com/en-gb/102421), published 5 Oct 2026; read 10/12/2026 | ✅ | 4 numbered steps on the page (the "4 steps" figure in the answer). UK page says "Mobile", US "Cellular". |
| iPad: Cellular Data (UK: Mobile Data), same steps | iPhone section | Apple 102421 en-us and en-gb, 10/12/2026 | ✅ | |
| If you erase an eSIM, contact your carrier to get a new one | answer, keyFacts, FAQ 1, "What happens", "Can you reuse" | Apple 102421 en-us, 10/12/2026 | ✅ | "If you erase an eSIM, you'll need to contact your carrier to get a new one." |
| Erase when the plan/number moved to another device, or when selling, trading in or giving away | "Delete or turn off", FAQ 5, checklist | Apple 102421, 10/12/2026 | ✅ | |
| Don't erase as a troubleshooting step unless the carrier says so | FAQ 4, "Delete or turn off", checklist | Apple 102421, 10/12/2026 | ✅ | |
| To cancel the plan, contact the carrier | FAQ 2, "What happens" | Apple 102421, 10/12/2026 | ✅ | |
| Erase content and settings: choose to erase or keep the eSIM | iPhone section, FAQ 5 | Apple 102421, 10/12/2026 | ✅ | |
| iPhone Handoff: contact carrier to turn off Handoff; carrier may keep charging | iPhone section | Apple 102421 en-us, 10/12/2026 | ✅ | |
| Pixel: Settings > Network & internet > Mobile network > select eSIM > Erase eSIM; Security > Advanced > Confirm SIM deletion; Android 11 note | answer, keyFacts, Pixel section | [Pixel Help 9449293](https://support.google.com/pixelphone/answer/9449293?hl=en), 10/12/2026 | ✅ | Google's page uses "Mobile network" here, not "SIMs". |
| Pixel: turn off temporarily: Network & internet > Mobile network > tap SIM > turn off Use this SIM | Turn off, Pixel | Pixel Help 9449293, 10/12/2026 | ✅ | |
| Samsung UK (updated 22 Jan 2025): SIM card manager > select plan > toggle off (greyed out) > Remove; Remove all mobile plans; removing does not affect the contract; contact carrier to terminate | keyFacts, Samsung section, FAQ 2, "What happens" | [Samsung UK, How to use an eSIM](https://www.samsung.com/uk/support/mobile-devices/how-to-use-an-esim-with-your-galaxy-phone/), 10/12/2026 | ✅ | Older page; its date is stated in the text and the keyFact label. No newer Samsung page with removal steps was found (Samsung UK Sept 2026 page and Samsung Malaysia page checked; the Malaysia page, Jun 2024, has the same steps). |
| Samsung newer label "SIM manager"; switch next to each SIM enables/disables it; screens vary | Samsung section, Turn off Galaxy, "which line" | [Samsung US ANS10001619](https://www.samsung.com/us/support/answer/ANS10001619/), 10/12/2026 | ✅ | |
| iPhone: Turn On this Line per line | Turn off, iPhone | [iPhone User Guide, Use Dual SIM](https://support.apple.com/en-gb/guide/iphone/iph9c5776d3c/ios); Apple 118227, 10/12/2026 | ✅ | The guide says "tap a line, then tap Turn On this Line"; 118227 says make sure it is "enabled". Switching it off is the same control. |
| iPhone: Settings > Mobile Service; turn the line off and back on (troubleshooting) | Turn off, FAQ 4, checklist | [Apple 102478 (en-gb)](https://support.apple.com/en-gb/102478), published 27 Apr 2026, 10/12/2026 | ✅ | |
| Turn off travel eSIM lines no longer in use; iOS 26+ turns off travel eSIM and turns home SIM back on when you return, depending on country or region | FAQ 3, Turn off, iPhone | [Apple 118227 (en-gb)](https://support.apple.com/en-gb/118227), published 25 Oct 2026, 10/12/2026 | ✅ | |
| Label plans: Settings > Mobile Service or Mobile Data > tap number > Mobile Plan Label | "Which line is the travel eSIM?" | [Apple 109317 (en-gb)](https://support.apple.com/en-gb/109317), published 3 Nov 2026, 10/12/2026 | ✅ | |
| BleuSIM support: contact@bleusim.com, /support/ | FAQ 1, "Can you reuse" | `app/[lang]/support/page.tsx`, 10/12/2026 | ✅ | |

## Claims dropped as unverifiable

- "You usually cannot reinstall an eSIM from the same QR code" as a general rule: no Apple, Google or Samsung page says this. Rewritten to Apple's statement (contact your carrier for a new eSIM) and "do not count on it".
- BleuSIM's own reinstall rule: `lib/legal.ts` §5 says "An eSIM profile can usually be installed only once", but the Terms are a draft with placeholders; not quoted. The article only says to email support before deleting.
- Google and Samsung on reinstalling a removed profile: their pages are silent; the article says so.
- "A prepaid plan ends when data or validity runs out": no source read; removed from FAQ 2.
