<?php
/**
 * "Go to checkout" on bleusim.com and in the app opens https://shop.bleusim.com/?bleusim_buy=BLS-MA-10GB-30D&qty=1&lang=fr
 * Step 1→2 of the card: the plan is put in a fresh cart and the buyer lands on the WooCommerce checkout. Only the SKU
 * and quantity come from the link: the price always comes from WooCommerce.
 */

defined('ABSPATH') || exit;

class BleuSIM_Buy_Link
{
    public static function init(): void
    {
        add_action('template_redirect', [self::class, 'handle'], 5);
        add_action('woocommerce_checkout_create_order', [self::class, 'tag_order']);
        add_action('woocommerce_store_api_checkout_update_order_from_request', [self::class, 'tag_order']);
    }

    public static function handle(): void
    {
        if (!isset($_GET['bleusim_buy'])) { // phpcs:ignore WordPress.Security.NonceVerification -- public link, no state change beyond the visitor's own cart
            return;
        }
        $sku = strtoupper(sanitize_text_field(wp_unslash($_GET['bleusim_buy']))); // phpcs:ignore
        $qty = max(1, min(5, (int) ($_GET['qty'] ?? 1))); // phpcs:ignore
        $lang = sanitize_key(wp_unslash($_GET['lang'] ?? 'en')); // phpcs:ignore
        $lang = in_array($lang, BLEUSIM_LANGS, true) ? $lang : 'en';
        $product_id = preg_match('/^BLS-[A-Z0-9-]{3,40}$/', $sku) ? wc_get_product_id_by_sku($sku) : 0;
        $product = $product_id ? wc_get_product($product_id) : null;
        if (!$product || !$product->is_purchasable() || $product->get_status() !== 'publish') {
            wp_safe_redirect(add_query_arg('bleusim_error', 'plan', home_url('/')));
            exit;
        }
        if (WC()->session && !WC()->session->has_session()) {
            WC()->session->set_customer_session_cookie(true);
        }
        WC()->session->set('bleusim_lang', $lang);
        WC()->cart->empty_cart();
        WC()->cart->add_to_cart($product_id, $qty);
        wp_safe_redirect(wc_get_checkout_url());
        exit;
    }

    /** Keeps the buyer's language on the order, for the e-mail. */
    public static function tag_order($order): void
    {
        if ($order instanceof WC_Order && WC()->session) {
            $order->update_meta_data('_bleusim_lang', bleusim_order_lang(null));
        }
    }
}
