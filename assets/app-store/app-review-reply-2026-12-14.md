# Reply to App Review — Guideline 2.1 Information Needed (2026-12-14)

Paste the text below as the reply in App Store Connect (App Review → the rejected submission), and also into
App Information → App Review Information → Notes. Attach the screen recording (see the shot list at the end).

---

Hello, and thank you for the review. Here is the information requested.

**1. Screen recording**
Attached: a recording made on a physical iPhone running the latest iOS. It starts at app launch and shows browsing destinations and plans, signing up / logging in with an e-mailed code, buying a plan (checkout on bleusim.com in Safari), the purchased eSIM in "My eSIMs" with its installation steps, BleuSIM credits, and account deletion (Profile > Delete account). The app has no user-generated content.

**2. Purpose and target audience**
BleuSIM sells prepaid travel eSIM data plans. Travellers buy a data plan for their destination before or during their trip and install it as an eSIM on their iPhone, so they have mobile internet abroad without roaming charges or a local SIM card. The app lets them compare plans for 190+ destinations, install and manage their eSIMs (QR code, one-tap install, data usage), read installation guides, and see their BleuSIM credits (2% of each purchase, usable on later purchases). The audience is international travellers with an eSIM-compatible, carrier-unlocked iPhone.

**3. How to use the app / login**
- Browsing destinations and plans needs no account.
- Sign-in is optional and only needed for "My eSIMs" and "Credits". Use Sign in with Apple, Google, or "Send me a code": enter any e-mail address you can read and a 6-digit code arrives by e-mail. There is no password, so there is no demo account; Sign in with Apple works with any Apple Account.
- To buy: open a destination, choose a plan, tap Buy. Checkout opens on our website (bleusim.com) in Safari, already signed in to the same account. After payment the eSIM appears in "My eSIMs" with its QR code and installation steps, and is also sent by e-mail.
- Account deletion: Profile > Delete account. It deletes the account immediately.

**4. External services**
- Supabase (supabase.com): account authentication (Sign in with Apple, Google, e-mail one-time code) and account data.
- Sign in with Apple and Google Sign-In: sign-in providers.
- Stripe (stripe.com): card, Apple Pay and Google Pay payments on our website checkout.
- WooCommerce on our own server (shop.bleusim.com, hosted by Hostinger): orders, plan catalogue and BleuSIM credits.
- eSIM Access (esimaccess.com): our licensed eSIM supplier; it issues the eSIM profiles and provides usage data.
- Expo (expo.dev): app framework and over-the-air updates of the app's JavaScript.
No AI services and no advertising or tracking SDKs are used.

**5. Regional differences**
The app works the same in all regions. It is available in English, French, Spanish, German, Arabic, Portuguese and Italian, following the device language. The plan catalogue is the same everywhere; the plan a customer buys works in its destination country.

**6. Regulated industry / authorization**
BleuSIM is a reseller of prepaid data eSIMs. The eSIM profiles are issued by our supplier eSIM Access, which holds the agreements with the mobile network operators. [ATTACH: reseller / partner agreement or account confirmation from eSIM Access.]

**7. In-App Purchase**
None. The app sells no digital content or features. eSIM data plans are a mobile connectivity service used outside the app, on mobile networks abroad, so purchases are made on our website (bleusim.com) in Safari with Stripe. Everything inside the app (browsing, installation, guides, usage, account) is free.

---

## Shot list for the recording (physical iPhone, latest iOS, screen recording from Control Center)

1. Start on the Home Screen, tap the BleuSIM icon (the app launches).
2. Home: search a destination (e.g. Türkiye), open it, scroll the plans.
3. Tap a plan → Buy → sign-in sheet: "Send me a code", type your e-mail, switch to Mail, copy the 6-digit code, back to the app, enter it (or use Sign in with Apple).
4. Checkout opens in Safari on bleusim.com/pay: show the plan and the payment form; complete a real purchase of a cheap plan (or stop before paying if you prefer, but Apple asks to show access to what was bought).
5. Back in the app: My eSIMs → the new eSIM → QR code / install steps / usage.
6. Credits tab → balance and history.
7. Help tab → an installation guide.
8. Profile → Delete account → confirm → shows the account is deleted (use a test e-mail account for this, not your main one).
