<?php
/**
 * Imports the validated price list (data/products.json, built from packages/catalog by apps/shop/scripts/build-products.ts)
 * as virtual WooCommerce products. Each product carries its hidden supplier code. Re-running updates names and prices;
 * products no longer in the list are set to draft (never deleted, past orders keep them).
 */

defined('ABSPATH') || exit;

class BleuSIM_Importer
{
    /** @return array{created: int, updated: int, drafted: int} */
    public static function import(?string $file = null): array
    {
        $file = $file ?: BLEUSIM_CONNECTOR_DIR . '/data/products.json';
        $data = json_decode((string) file_get_contents($file), true);
        if (!is_array($data['products'] ?? null)) {
            throw new RuntimeException('products.json is unreadable');
        }
        if (function_exists('wp_defer_term_counting')) {
            wp_defer_term_counting(true);
        }
        $cat = term_exists('eSIM', 'product_cat') ?: wp_insert_term('eSIM', 'product_cat');
        $cat_id = (int) (is_array($cat) ? $cat['term_id'] : $cat);
        $seen = [];
        $created = $updated = 0;
        foreach ($data['products'] as $p) {
            $sku = (string) $p['sku'];
            $seen[$sku] = true;
            $id = wc_get_product_id_by_sku($sku);
            $product = $id ? wc_get_product($id) : new WC_Product_Simple();
            $id ? $updated++ : $created++;
            if (!$id) {
                $product->set_sku($sku);
            }
            $product->set_name($p['name']);
            $product->set_status('publish');
            $product->set_regular_price((string) $p['price']);
            $product->set_virtual(true);
            $product->set_tax_status('none'); // prices already include tax (workbook: TTC)
            $product->set_sold_individually(false);
            $product->set_short_description(esc_html($p['description']));
            $product->set_category_ids([$cat_id]);
            $product->update_meta_data('_bleusim_destination', $p['destination']);
            $product->update_meta_data('_bleusim_coverage', implode(',', $p['coverage']));
            $esa = $p['supplier']['esimaccess'];
            $product->update_meta_data('_bleusim_esa_slug', $esa['slug']);
            $product->update_meta_data('_bleusim_esa_package', $esa['packageCode']);
            $product->update_meta_data('_bleusim_esa_qty', (int) $esa['quantity']);
            $product->update_meta_data('_bleusim_esa_daily', $esa['daily'] ? 'yes' : 'no');
            $product->save();
        }
        $drafted = 0;
        $q = new WP_Query(['post_type' => 'product', 'post_status' => 'publish', 'posts_per_page' => -1, 'fields' => 'ids',
            'meta_query' => [['key' => '_bleusim_esa_slug', 'compare' => 'EXISTS']]]);
        foreach ($q->posts as $pid) {
            $prod = wc_get_product($pid);
            if ($prod && !isset($seen[$prod->get_sku()])) {
                $prod->set_status('draft');
                $prod->save();
                $drafted++;
            }
        }
        if (function_exists('wp_defer_term_counting')) {
            wp_defer_term_counting(false);
        }
        update_option('bleusim_last_import', ['at' => time(), 'source' => $data['source'] ?? '', 'count' => count($data['products'])], false);
        return compact('created', 'updated', 'drafted');
    }
}

if (defined('WP_CLI') && WP_CLI) {
    /** BleuSIM tools. */
    class BleuSIM_Importer_CLI
    {
        /**
         * Imports the price list as WooCommerce products.
         *
         * [--file=<path>]
         * : products.json to import (default: the plugin's data/products.json)
         */
        public function import($args, $assoc)
        {
            $r = BleuSIM_Importer::import($assoc['file'] ?? null);
            WP_CLI::success(sprintf('%d created, %d updated, %d set to draft.', $r['created'], $r['updated'], $r['drafted']));
        }

        /** Runs (or retries) eSIM delivery for an order now. <order_id> */
        public function deliver($args)
        {
            BleuSIM_Fulfilment::run((int) $args[0], 0);
            $o = wc_get_order((int) $args[0]);
            WP_CLI::log('Order status: ' . ($o ? $o->get_status() : 'not found') . ' / state: ' . ($o ? $o->get_meta('_bleusim_state') : ''));
        }

        /** Shows the eSIM Access prepaid balance. */
        public function balance()
        {
            WP_CLI::log(sprintf('$%.2f', BleuSIM_ESA_Client::balanceUsd()));
        }

        /**
         * Lets Apple Pay / Google Pay show on the bleusim.com payment page: wp bleusim pay-domain bleusim.com
         *
         * @subcommand pay-domain
         */
        public function pay_domain($args)
        {
            $domain = $args[0] ?? 'bleusim.com';
            $r = BleuSIM_Stripe::register_domain($domain);
            WP_CLI::success($domain . ': ' . wp_json_encode(['apple_pay' => $r['apple_pay']['status'] ?? null, 'google_pay' => $r['google_pay']['status'] ?? null]));
        }
    }
}
