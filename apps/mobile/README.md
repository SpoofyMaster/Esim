# BLEUSIM mobile app (iOS + Android)

Expo SDK 58, Expo Router, React Native 0.88. Base: the app built and simulator-tested on Badr's Mac; merged with the cloud version on 2026-11-26 (in-app checkout → order QR, photo banners, region carousel, all round flags, sandbox labels, web export).

Screens: Home (blue hero card, search, best options, regional photo carousel, global) · Search (countries, regions, cities; Dakhla/Laayoune resolve to Morocco) · Plans (photo banner, best-choice card, data plans, activation rule, coverage) · Checkout (sandbox payment through the API) · Order (QR code + LPA) · My eSIMs · Help · Guide · Profile (language, legal). 7 languages, Arabic right-to-left; `bleusim://?lang=xx` deep link.

## Data
- Dev builds call the API at localhost:4000 (`EXPO_PUBLIC_API_URL` overrides). If it can't be reached the catalog falls back to the DEV FIXTURE (labelled "Sandbox") and checkout says it can't reach the server. No fake orders.
- `EXPO_PUBLIC_API_URL=http://<host>:4000`: catalog, checkout, order and account from the BLEUSIM API (start it with `CORS_ORIGINS` including the web preview origin).
- Apple / Google sign-in show "Coming soon": they need developer accounts (ask Badr).

## Run
```
pnpm install
cd apps/mobile
npx expo start                 # scan with Expo Go on a phone (same Wi-Fi)
npx expo start --web           # browser preview
CI=1 EXPO_OFFLINE=1 npx expo export --platform web --output-dir dist
node scripts/serve-dist.mjs dist & NODE_PATH=$(npm root -g) node scripts/screens.cjs screens   # PNGs; QA copies are saved as JPG
```
`EXPO_OFFLINE=1` is needed in the cloud container (api.expo.dev is blocked). Store builds use EAS (`npx eas-cli build`) and need Apple/Google developer accounts: not set up.

## Assets
`node scripts/prepare-assets.mjs` regenerates round flags (circle-flags, MIT; no Western Sahara flag, it is part of Morocco) into `src/lib/flags.ts` and Higgsfield images (from `apps/web/public/media`, illustrative) into `src/lib/media.ts`.

## iOS release build (App Store Connect)

Uploads: build 1.0.0 (1) and (2, adds the camera purpose string Apple asked for), 8 Dec 2026; (3, BleuSIM account: Apple/Google/email-code sign-in, My eSIMs and credits from the shop, account deletion), 9 Dec 2026; (4, new app icon), 10 Dec 2026; (5, removes the unused Stripe SDK and camera permission; privacy manifest lists name and user ID), 10 Dec 2026; team CUAG92WZ8A, app "BLEUSIM" (com.bleusim.app, merchant.com.bleusim.app).
Local route (as for Iron3), from `apps/mobile`:

1. `CI=1 npx expo prebuild -p ios --no-install`, then `LANG=en_US.UTF-8 pod install` in `ios/`. (Since build 5 the app has no
   Stripe SDK: payment happens on bleusim.com/pay, so the old `$StripeDisableSPM` Podfile line is no longer needed.)
2. Xcode 26.3 (Swift 6.3) rejects one line of expo-modules-jsi 58.0.24 in Release ("sending 'slot' risks causing data
   races"). Apply `scripts/expo-modules-jsi-swift63.patch` to that package (`patch -p1 -d <package dir>`) until Expo ships a fix.
3. Bump `ios.buildNumber` in app.json, then
   `xcodebuild -workspace ios/BLEUSIM.xcworkspace -scheme BLEUSIM -configuration Release -destination generic/platform=iOS -archivePath ios/build/BLEUSIM-bN.xcarchive -allowProvisioningUpdates DEVELOPMENT_TEAM=CUAG92WZ8A CODE_SIGN_STYLE=Automatic archive`
4. `xcodebuild -exportArchive -archivePath ios/build/BLEUSIM-bN.xcarchive -exportOptionsPlist <app-store-connect upload plist> -exportPath <tmp> -allowProvisioningUpdates`

Prices: the app shows the bundled price list (same file as bleusim.com) while api.bleusim.com isn't live; checkout says
it is offline until the API is hosted.
