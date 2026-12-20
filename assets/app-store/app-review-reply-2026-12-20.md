# Reply to App Review: Guideline 2.1 Information Needed (final, 2026-12-20)

Paste the text below as the reply in App Store Connect (App Review → the submission's message) and attach
`~/Downloads/BleuSIM-App-Review-2026-12-20.mp4` (card details blurred). Paste the same text into
App Information → App Review Information → Notes, and fill "Sign-in required" there with review@bleusim.com and its password.
Replace [PASSWORD] below with the reviewer password (it is not stored in the repo).

---

Hello, and thank you for the review. Here is the information requested.

**1. Screen recording**
Attached: a recording made on a physical iPhone 17 Pro running the latest iOS. It starts on the Home Screen with the app launch and shows the typical flow:
- browsing destinations, regional plans and search, then opening a plan (Türkiye, 3 GB / 30 days, US$5.99) with its details;
- "Go to checkout": checkout opens on our website bleusim.com in Safari, where the user signs up / logs in with a 6-digit code sent by e-mail, then pays by card through Stripe (card details are blurred in the video for privacy);
- the order confirmation, then the purchased eSIM with its QR code and "Install on this iPhone", and the iOS eSIM installation completing;
- back in the app: "My eSIMs" with the purchased eSIMs, "Credits" (the 2% earned on the purchase), "Help" and its guides, and Sign in with Google;
- account deletion: Profile > Delete account > Delete, then the confirmation that the account has been deleted.
The app has no user-generated content.

**2. Purpose and target audience**
BleuSIM sells prepaid travel eSIM data plans. Travellers buy a data plan for their destination before or during their trip and install it as an eSIM on their iPhone, so they have mobile internet abroad without roaming charges or a local SIM card. The app lets them compare plans for 190+ destinations, install and manage their eSIMs (QR code, one-tap install), read installation guides, and see their BleuSIM credits (2% of each purchase, usable on later purchases). The audience is international travellers with an eSIM-compatible, carrier-unlocked iPhone.

**3. How to use the app / login credentials**
- Browsing destinations and plans needs no account.
- Signing in is needed only for "My eSIMs", "Credits" and the account (Profile). Customers use Sign in with Apple, Google, or a 6-digit code sent by e-mail.
- Demo account for review: open the Profile tab, enter review@bleusim.com in the e-mail field and tap "Send me a code"; a password field appears instead of a code. Password: [PASSWORD]
- To buy: open a destination, choose a plan, tap "Go to checkout". Checkout opens on bleusim.com in Safari. After payment the eSIM appears in "My eSIMs" with its QR code and installation steps, and is also sent by e-mail. No purchase is needed to review the app.
- Prices can be shown in 9 currencies (Profile > Currency); it is set automatically from the user's country and can be changed.
- Account deletion: Profile > Delete account. It deletes the account immediately. If the demo account is deleted during review, we recreate it.

**4. External services**
- Supabase (supabase.com): account authentication (Sign in with Apple, Google, e-mail one-time code, demo account password) and account data.
- Sign in with Apple and Google Sign-In: sign-in providers.
- Stripe (stripe.com): card, Apple Pay and Google Pay payments on our website checkout.
- WooCommerce on our own server (shop.bleusim.com, hosted by Hostinger): orders, plan catalogue, prices and BleuSIM credits.
- European Central Bank daily reference rates: currency conversion of displayed prices.
- eSIM Access (esimaccess.com): our eSIM supplier; it issues the eSIM profiles.
- Expo (expo.dev): app framework and over-the-air updates of the app's JavaScript.
No AI services and no advertising or tracking SDKs are used.

**5. Regional differences**
The app works the same in all regions. It is available in English, French, Spanish, German, Arabic, Portuguese and Italian, following the device language. The plan catalogue is the same everywhere; only the display currency follows the user's country (and can be changed). The plan a customer buys works in its destination country.

**6. Regulated industry / authorization**
BleuSIM is a reseller of prepaid data eSIMs. The eSIM profiles are issued by our supplier eSIM Access, which holds the agreements with the mobile network operators. [ATTACH, if you have one: reseller agreement or account confirmation from eSIM Access. Otherwise delete this bracket.]

**7. In-App Purchase**
None. The app sells no digital content or features. eSIM data plans are a mobile connectivity service used outside the app, on mobile networks abroad, so purchases are made on our website (bleusim.com) in Safari with Stripe. Everything inside the app (browsing, installation, guides, account) is free.

Thank you.
