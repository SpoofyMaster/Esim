<?php
/**
 * Plugin Name: BleuSIM Connector
 * Description: Delivers BleuSIM eSIMs for paid WooCommerce orders: reads each product's hidden supplier code, orders the eSIM from eSIM Access (MicroEsim as backup), keeps the ICCID in the order and sends the QR code under the BleuSIM brand. Also imports the price list and handles "Buy" links from bleusim.com and the app.
 * Version: 1.3.1
 * Requires Plugins: woocommerce
 * Author: BleuSIM
 * License: Proprietary
 *
 * Supplier keys live in wp-config.php, never in the database or a page:
 *   define('BLEUSIM_ESA_ACCESS_CODE', '…');  define('BLEUSIM_ESA_SECRET_KEY', '…');
 *   define('BLEUSIM_ALERT_EMAIL', 'contact@bleusim.com');      // manual-delivery and low-balance alerts
 *   define('BLEUSIM_BALANCE_ALERT_USD', 100);                     // alert below this prepaid balance
 *   define('BLEUSIM_ESA_MOCK', true);                             // local tests only: fake supplier, no API call
 *   define('BLEUSIM_STRIPE_MOCK', true);                          // local tests only: fake Stripe for the bleusim.com payment page
 *   define('BLEUSIM_SUPPORT_EMAIL', 'contact@bleusim.com');    // optional: where bleusim.com/support messages go
 *   define('BLEUSIM_WEB_URL', 'https://bleusim.com');             // where customers see their order (my-esim page)
 *   // MicroEsim (backup) is wired in once its API documentation and keys are available: BLEUSIM_MICROESIM_* .
 */

defined('ABSPATH') || exit;

define('BLEUSIM_CONNECTOR_VERSION', '1.1.0');
define('BLEUSIM_CONNECTOR_DIR', __DIR__);

require_once __DIR__ . '/includes/i18n.php';
require_once __DIR__ . '/includes/class-esa-client.php';
require_once __DIR__ . '/includes/class-microesim-client.php';
require_once __DIR__ . '/includes/class-fulfilment.php';
require_once __DIR__ . '/includes/class-delivery.php';
require_once __DIR__ . '/includes/class-buy-link.php';
require_once __DIR__ . '/includes/class-importer.php';
require_once __DIR__ . '/includes/class-admin.php';
require_once __DIR__ . '/includes/class-stripe-client.php';
require_once __DIR__ . '/includes/class-currency.php';
require_once __DIR__ . '/includes/class-web-checkout.php';
require_once __DIR__ . '/includes/class-accounts.php';
require_once __DIR__ . '/includes/class-contact.php';

add_action('plugins_loaded', static function () {
    if (!class_exists('WooCommerce')) {
        return;
    }
    BleuSIM_Fulfilment::init();
    BleuSIM_Delivery::init();
    BleuSIM_Buy_Link::init();
    BleuSIM_Admin::init();
    BleuSIM_Currency::init();
    BleuSIM_Web_Checkout::init();
    BleuSIM_Accounts::init();
    BleuSIM_Contact::init();
    if (defined('WP_CLI') && WP_CLI) {
        WP_CLI::add_command('bleusim', 'BleuSIM_Importer_CLI');
    }
});

register_activation_hook(__FILE__, static function () {
    BleuSIM_Delivery::add_endpoint();
    flush_rewrite_rules();
});
