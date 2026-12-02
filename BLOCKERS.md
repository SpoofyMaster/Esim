# Blockers / external dependencies

| ID | Blocker | Needed from | Fallback |
|---|---|---|---|
| B-1 | GitHub repository (create + push) | Badr approval or repo added in Project settings | Local git + tarball backup on Badr's Mac |
| B-2 | Higgsfield credit budget | Badr approval of a quoted budget | Real-time 3D Earth needs no generated media |
| B-3 | eSIM supplier contract + API credentials | Badr (commercial) | DEV FIXTURE provider |
| B-4 | Payment processor account (Stripe etc.) | Badr (company details) | Stripe test mode once keys exist; mock otherwise |
| B-5 | ~~Boundary policy (Western Sahara)~~ RESOLVED 2026-11-25: merged into Morocco | — | Done |
| B-6 | Higher-resolution (8k) NASA textures | Download via Badr's browser or allowlisted host | 4k from npm |
| B-7 | iOS/Android builds | Badr's Mac (Xcode/Android SDK) via Remote Control | Expo Go / web preview |

## B-8 Legal details for Privacy / Terms / Cookies (open, 2026-11-26)
Needed from Badr: company legal name, registration country and number, registered address, governing law, support and privacy emails, refund window, liability cap, partner/provider names. Then a qualified lawyer should review all three pages before launch. Placeholders are highlighted in `apps/web/lib/legal.ts`.

## Launch checklist (2026-11-29): what only Badr can provide
The app and API are built for these; each one is switched on by configuration, not new code.
| ID | Needed | Unlocks | Where it goes |
|---|---|---|---|
| L-1 | Zendit **live** API key + wallet top-up (test key works, adapter + catalog sync done 2026-12-02); Badr's own retail prices still to come (catalog uses Zendit's retail prices meanwhile) | Real eSIMs instead of test profiles | set ZENDIT_API_KEY (live), ZENDIT_TEST_MODE=false, ALLOW_LIVE_ESIMS=true; run sync:zendit |
| L-2 | Stripe account (company in a Stripe-supported country) | Card, Apple Pay, Google Pay | `STRIPE_*` in `deploy/vps/.env`, webhook `/v1/webhooks/stripe` |
| L-3 | Apple Developer Program ($99/yr) | TestFlight + App Store, Sign in with Apple, Apple Pay merchant id `merchant.com.bleusim.app` | `eas build/submit` |
| L-4 | Google Play Console ($25) + Google OAuth client ids | Play Store; "Continue with Google" | `GOOGLE_CLIENT_IDS` |
| L-5 | VPS (e.g. Hostinger KVM 1) + DNS `A api` record | Live API: checkout, accounts, credits | `deploy/vps/README.md` |
| L-6 | Expo account (free) for EAS builds | App binaries | `npx eas-cli login && eas init` in apps/mobile |
| L-7 | Company legal details (B-8) + lawyer review | Terms/Privacy for store review | `apps/web/lib/legal.ts` |
| L-8 | Credit currency: set `CREDIT_CURRENCY=EUR` once the real catalog is in euros | "3 €" instead of "$3.00" | `deploy/vps/.env` |
