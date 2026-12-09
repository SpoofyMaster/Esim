# BleuSIM shop: WordPress + WooCommerce + Stripe (shop.bleusim.com)

Follows Badr's order card (`carte-commande-bleusim.pdf`, 9 Dec 2026). The plan picker on bleusim.com and the app's
plans screen open `https://shop.bleusim.com/?bleusim_buy=<SKU>&qty=<n>&lang=<xx>`. That link puts the plan in a fresh cart
and opens the WooCommerce checkout. Payment goes through the official WooCommerce Stripe Payment Gateway, and the
`bleusim-connector` plugin delivers the eSIM.

## Pieces
- `bleusim-connector/`: the plugin. Steps 6–9: on payment complete, it reads the product's hidden eSIM Access code,
  orders the eSIM (stable `transactionId` per order line, so there are no double orders), polls until the profile is
  allocated, stores supplier, cost, ICCID and activation code, e-mails the QR code in the buyer's language, shows it on
  the order page and in My account › My eSIMs, then completes the order. If the supplier fails, it tries MicroEsim
  (not wired yet: no docs or keys), then puts the order on hold for manual delivery and alerts the team. It also
  alerts on a low prepaid balance and cancels unused eSIMs on refund.
- `bleusim-connector/data/products.json`: 1,121 products from the validated price list with their eSIM Access codes.
  Rebuild with `npx tsx apps/shop/scripts/build-products.ts`, then import with `wp bleusim import` or
  WooCommerce › BleuSIM › Import.

## wp-config.php (keys stay on the server)
```php
define('BLEUSIM_ESA_ACCESS_CODE', '…');
define('BLEUSIM_ESA_SECRET_KEY', '…');
define('BLEUSIM_ALERT_EMAIL', 'contact@bleusim.com');
define('BLEUSIM_BALANCE_ALERT_USD', 100);
// define('BLEUSIM_ESA_MOCK', true); // local tests only
```
eSIM Access webhook (optional, speeds up delivery): `https://shop.bleusim.com/wp-json/bleusim/v1/esa-notify`.

## Install
1. In hPanel, create WordPress on shop.bleusim.com. Install WooCommerce and WooCommerce Stripe Payment Gateway,
   and upload `bleusim-connector`.
2. WooCommerce: currency USD, prices include tax (products are imported as "no tax"), coming-soon mode off.
3. Stripe: Badr clicks "Connect with Stripe" on the BleuSIM Stripe account. The module creates its own webhook.
   Run a test purchase and a test refund in test mode before going live.
4. Import the plans: WooCommerce › BleuSIM › Import.

## Payment on bleusim.com (plugin 1.1)

Customers pay on **bleusim.com/pay/** (7 languages, BleuSIM design) and follow their eSIM on **bleusim.com/my-esim/**.
WooCommerce stays the engine: the page calls the plugin's REST API on shop.bleusim.com.

| Endpoint (`/wp-json/bleusim/v1/web/…`) | Does |
|---|---|
| `GET plan?sku=` | price from WooCommerce + Stripe publishable key |
| `POST checkout` | creates the order (pending, payment method Stripe) and a Stripe PaymentIntent; rate-limited, idempotent |
| `POST confirm` | asks Stripe; marks the order paid only if the PaymentIntent succeeded for this order, amount and currency |
| `GET order?order=&key=` | status + delivered eSIMs (order key required) |

- Stripe keys are read from the official WooCommerce Stripe gateway settings (after "Connect with Stripe"). Its test-mode switch applies.
- Safety nets if the customer closes the tab after paying: checks at +2, +15, +60 min (Action Scheduler) and the gateway's own webhook.
- Refunds: from the WooCommerce order as usual (the transaction id is the Stripe charge).
- Apple Pay / Google Pay on bleusim.com: `wp bleusim pay-domain bleusim.com` once Stripe is connected.
- Local tests: `define('BLEUSIM_STRIPE_MOCK', true);` (fake Stripe) with `BLEUSIM_ESA_MOCK`.

## Accounts and BleuSIM credits (plugin 1.2)

- Sign-in: Supabase project "BleuSIM" (`ejgziozseejwfbixlsbi`), Google + Apple + 6-digit email code. wp-config:
  `BLEUSIM_SUPABASE_URL`, `BLEUSIM_SUPABASE_ANON_KEY` (publishable key). Sign-in is required to pay; to allow guest
  checkout again, add `define('BLEUSIM_GUEST_CHECKOUT', true);`.
- Credits: 2% of what was paid, valid 12 months (`BLEUSIM_CASHBACK_PERCENT`, `BLEUSIM_CREDITS_MONTHS`). Table
  `{prefix}bleusim_credits`; Stripe test-mode orders use a separate `test:` wallet.
- Apple: Services ID `com.bleusim.web`, key `YL929AHU8Z` (team `CUAG92WZ8A`). The Supabase Apple secret expires every
  6 months (current one: 7 June 2027): `node apps/shop/scripts/apple-client-secret.mjs <AuthKey_YL929AHU8Z.p8>`, then
  paste it in Supabase → Authentication → Providers → Apple.
- Apple private relay: bleusim.com, no-reply@ and contact@ are registered email sources (SPF). Shop emails are sent from
  no-reply@bleusim.com.
- Email codes: Supabase custom SMTP = no-reply@bleusim.com on Hostinger (smtp.hostinger.com:465).
