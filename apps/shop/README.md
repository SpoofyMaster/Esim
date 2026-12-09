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
