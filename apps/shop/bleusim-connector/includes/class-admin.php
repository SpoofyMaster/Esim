<?php
/** Admin: supplier details on each order, "Retry eSIM delivery" action, and a status page (import, balance, keys). */

defined('ABSPATH') || exit;

class BleuSIM_Admin
{
    public static function init(): void
    {
        add_filter('woocommerce_order_actions', static function ($actions) {
            $actions['bleusim_retry'] = 'Retry eSIM delivery';
            $actions['bleusim_resend'] = 'Resend eSIM e-mail';
            return $actions;
        });
        add_action('woocommerce_order_action_bleusim_retry', static function (WC_Order $order) {
            foreach ($order->get_items() as $item) {
                if ($item->get_meta('_bleusim_supplier') === 'manual') {
                    $item->delete_meta_data('_bleusim_supplier');
                    $item->save();
                }
            }
            $order->delete_meta_data('_bleusim_state');
            $order->save();
            BleuSIM_Fulfilment::run($order->get_id(), 0);
        });
        add_action('woocommerce_order_action_bleusim_resend', static function (WC_Order $order) {
            $order->delete_meta_data('_bleusim_email_sent');
            $order->save();
            BleuSIM_Delivery::send($order);
        });
        add_action('woocommerce_admin_order_data_after_order_details', [self::class, 'order_box']);
        add_filter('woocommerce_hidden_order_itemmeta', static fn($h) => array_merge($h, ['_bleusim_esims']));
        add_action('admin_menu', static function () {
            add_submenu_page('woocommerce', 'BleuSIM', 'BleuSIM', 'manage_woocommerce', 'bleusim', [self::class, 'page']);
        });
        add_action('admin_post_bleusim_import', static function () {
            if (!current_user_can('manage_woocommerce') || !check_admin_referer('bleusim_import')) {
                wp_die('Not allowed');
            }
            $r = BleuSIM_Importer::import();
            wp_safe_redirect(add_query_arg(['page' => 'bleusim', 'imported' => $r['created'] + $r['updated']], admin_url('admin.php')));
            exit;
        });
    }

    public static function order_box(WC_Order $order): void
    {
        echo '<div class="form-field form-field-wide"><h3>BleuSIM eSIM</h3>';
        echo '<p>State: <strong>' . esc_html($order->get_meta('_bleusim_state') ?: 'waiting for payment') . '</strong></p>';
        foreach ($order->get_items() as $item) {
            $sup = $item->get_meta('_bleusim_supplier');
            if (!$sup) {
                continue;
            }
            echo '<p>' . esc_html($item->get_name()) . '<br>Supplier: ' . esc_html($sup) . ' · code ' . esc_html($item->get_meta('_bleusim_supplier_code'))
                . ' · order ' . esc_html($item->get_meta('_bleusim_supplier_order'))
                . ($item->get_meta('_bleusim_supplier_cost_usd') !== '' ? ' · cost $' . esc_html($item->get_meta('_bleusim_supplier_cost_usd')) : '') . '<br>';
            foreach ((array) $item->get_meta('_bleusim_esims') as $e) {
                echo 'ICCID ' . esc_html($e['iccid'] ?? '') . '<br>';
            }
            echo '</p>';
        }
        echo '</div>';
    }

    public static function page(): void
    {
        $last = get_option('bleusim_last_import');
        $bal = get_option('bleusim_esa_balance');
        echo '<div class="wrap"><h1>BleuSIM</h1>';
        echo '<p>eSIM Access: <strong>' . (BleuSIM_ESA_Client::mock() ? 'MOCK (test, no real orders)' : (BleuSIM_ESA_Client::configured() ? 'keys set' : 'keys missing – orders go to manual delivery')) . '</strong></p>';
        echo '<p>MicroEsim (backup): <strong>' . (BleuSIM_MicroEsim_Client::configured() ? 'configured' : 'not configured') . '</strong></p>';
        if ($bal) {
            echo '<p>Last known prepaid balance: $' . esc_html(number_format((float) $bal['usd'], 2)) . ' (' . esc_html(wp_date('Y-m-d H:i', (int) $bal['at'])) . ')</p>';
        }
        if ($last) {
            echo '<p>Last price-list import: ' . esc_html((string) $last['count']) . ' plans from ' . esc_html((string) $last['source']) . ', ' . esc_html(wp_date('Y-m-d H:i', (int) $last['at'])) . '</p>';
        }
        echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '"><input type="hidden" name="action" value="bleusim_import">';
        wp_nonce_field('bleusim_import');
        submit_button('Import / update the price list');
        echo '</form><p>eSIM Access webhook URL: <code>' . esc_html(rest_url('bleusim/v1/esa-notify')) . '</code></p></div>';
    }
}
