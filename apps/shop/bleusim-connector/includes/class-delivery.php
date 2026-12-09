<?php
/**
 * Step 10: the customer gets the eSIM under the BleuSIM brand: an e-mail in their language, the order page
 * (also shown after payment) and "My account › My eSIMs", each with the QR code, one-tap install links and the
 * activation code. The QR image is copied to this site, so the customer never sees the supplier's address.
 */

defined('ABSPATH') || exit;

class BleuSIM_Delivery
{
    public const ENDPOINT = 'esims';

    public static function init(): void
    {
        add_action('init', [self::class, 'add_endpoint']);
        add_filter('query_vars', static fn($v) => array_merge($v, [self::ENDPOINT]));
        add_filter('woocommerce_account_menu_items', [self::class, 'menu']);
        add_action('woocommerce_account_' . self::ENDPOINT . '_endpoint', [self::class, 'account_page']);
        add_action('woocommerce_order_details_before_order_table', [self::class, 'order_page'], 5);
    }

    public static function add_endpoint(): void
    {
        add_rewrite_endpoint(self::ENDPOINT, EP_ROOT | EP_PAGES);
    }

    /** Copies the supplier's QR image here under a random name; returns its URL ('' if none). */
    public static function store_qr(string $url): string
    {
        if ($url === '' || !preg_match('#^https://p\.qrsim\.net/[A-Za-z0-9]+\.png$#', $url)) {
            return '';
        }
        $res = wp_remote_get($url, ['timeout' => 20]);
        if (is_wp_error($res) || wp_remote_retrieve_response_code($res) !== 200) {
            return '';
        }
        $png = wp_remote_retrieve_body($res);
        if (strncmp($png, "\x89PNG", 4) !== 0) {
            return '';
        }
        $up = wp_upload_dir();
        $dir = trailingslashit($up['basedir']) . 'bleusim-esim';
        if (!is_dir($dir)) {
            wp_mkdir_p($dir);
            file_put_contents($dir . '/index.php', "<?php // Silence.\n");
        }
        $name = bin2hex(random_bytes(16)) . '.png';
        file_put_contents($dir . '/' . $name, $png);
        return trailingslashit($up['baseurl']) . 'bleusim-esim/' . $name;
    }

    /** @return array<int, array{name: string, iccid: string, ac: string, qr: string}> */
    public static function esims(WC_Order $order): array
    {
        $out = [];
        foreach ($order->get_items() as $item) {
            foreach ((array) $item->get_meta('_bleusim_esims') as $e) {
                if (!empty($e['ac']) || !empty($e['iccid'])) {
                    $prod = $item->get_product();
                    $out[] = ['name' => $item->get_name(), 'sku' => $prod ? $prod->get_sku() : '', 'iccid' => (string) $e['iccid'], 'ac' => (string) $e['ac'], 'qr' => (string) ($e['qr'] ?? '')];
                }
            }
        }
        return $out;
    }

    public static function html(WC_Order $order, bool $email = false): string
    {
        $lang = bleusim_order_lang($order);
        $rtl = $lang === 'ar' ? ' dir="rtl"' : '';
        $btn = 'display:inline-block;margin:4px 6px 4px 0;padding:12px 20px;border-radius:999px;background:#0047D6;color:#fff;text-decoration:none;font-weight:600;';
        $h = '<div class="bleusim-esims"' . $rtl . '>';
        foreach (self::esims($order) as $e) {
            $carddata = rawurlencode($e['ac']);
            $h .= '<div style="border:1px solid #DCE3EE;border-radius:16px;padding:16px;margin:0 0 16px;">';
            $h .= '<p style="margin:0 0 8px;font-weight:700;">' . esc_html($e['name']) . '</p>';
            if ($e['qr'] !== '') {
                $h .= '<p style="margin:0 0 8px;">' . esc_html(bleusim_t($lang, 'scan')) . '</p>';
                $h .= '<p><img src="' . esc_url($e['qr']) . '" alt="eSIM QR code" width="220" height="220" style="display:block;border:0;"></p>';
            }
            if ($e['ac'] !== '') {
                $h .= '<p><a style="' . $btn . '" href="' . esc_url('https://esimsetup.apple.com/esim_qrcode_provisioning?carddata=' . $carddata) . '">' . esc_html(bleusim_t($lang, 'iphone')) . '</a>';
                $h .= '<a style="' . $btn . 'background:#0B1B3F;" href="' . esc_url('https://esimsetup.android.com/esim_qrcode_provisioning?carddata=' . $carddata) . '">' . esc_html(bleusim_t($lang, 'android')) . '</a></p>';
                $h .= '<p style="margin:8px 0 4px;">' . esc_html(bleusim_t($lang, 'manual')) . '</p>';
                $h .= '<p style="font-family:monospace;word-break:break-all;background:#F4F7FC;padding:8px;border-radius:8px;">' . esc_html($e['ac']) . '</p>';
            }
            $h .= '<p style="color:#5B6B86;font-size:13px;margin:4px 0 0;">ICCID ' . esc_html($e['iccid']) . '</p>';
            $h .= '</div>';
        }
        $days = defined('BLEUSIM_INSTALL_WINDOW_DAYS') ? BLEUSIM_INSTALL_WINDOW_DAYS : 180;
        $h .= '<p style="color:#5B6B86;font-size:13px;">' . esc_html(bleusim_t($lang, 'window', ['days' => $days])) . ' ' . esc_html(bleusim_t($lang, 'help')) . '</p>';
        return $h . '</div>';
    }

    public static function send(WC_Order $order): void
    {
        if ($order->get_meta('_bleusim_email_sent') === 'yes') {
            return;
        }
        $lang = bleusim_order_lang($order);
        $mailer = WC()->mailer();
        $body = '<p' . ($lang === 'ar' ? ' dir="rtl"' : '') . '>' . esc_html(bleusim_t($lang, 'intro')) . '</p>' . self::html($order, true);
        if ($order->get_created_via() === 'bleusim-web') {
            $body .= '<p><a href="' . esc_url(BleuSIM_Web_Checkout::web_order_url($order)) . '">' . esc_html(bleusim_t($lang, 'online')) . '</a></p>';
        }
        $message = $mailer->wrap_message(bleusim_t($lang, 'heading'), $body);
        $sent = $mailer->send($order->get_billing_email(), bleusim_t($lang, 'subject', ['n' => $order->get_order_number()]), $message);
        if ($sent) {
            $order->update_meta_data('_bleusim_email_sent', 'yes');
            $order->save();
            $order->add_order_note('BleuSIM: eSIM e-mail sent to ' . $order->get_billing_email() . ' (' . $lang . ').');
        }
    }

    public static function menu(array $items): array
    {
        $lang = bleusim_order_lang(null);
        $new = [];
        foreach ($items as $k => $v) {
            $new[$k] = $v;
            if ($k === 'dashboard') {
                $new[self::ENDPOINT] = bleusim_t($lang, 'menu');
            }
        }
        return $new;
    }

    public static function account_page(): void
    {
        $lang = bleusim_order_lang(null);
        $orders = wc_get_orders(['customer_id' => get_current_user_id(), 'limit' => 50, 'status' => ['completed', 'processing', 'on-hold']]);
        $any = false;
        foreach ($orders as $o) {
            if (!self::esims($o) && $o->get_meta('_bleusim_state') === 'delivered') {
                continue;
            }
            echo '<h3>' . esc_html(bleusim_t($lang, 'order', ['n' => $o->get_order_number()])) . '</h3>';
            if (self::esims($o)) {
                echo self::html($o); // phpcs:ignore WordPress.Security.EscapeOutput -- built with esc_* above
            } else {
                echo '<p>' . esc_html(bleusim_t($lang, 'preparing')) . '</p>';
            }
            $any = true;
        }
        if (!$any) {
            echo '<p>' . esc_html(bleusim_t($lang, 'none')) . '</p>';
        }
    }

    /** Order page (also the page shown after payment, for guests too). Display only: it never triggers an order. */
    public static function order_page(WC_Order $order): void
    {
        if (self::esims($order)) {
            echo '<h2>' . esc_html(bleusim_t(bleusim_order_lang($order), 'heading')) . '</h2>' . self::html($order); // phpcs:ignore
        } elseif ($order->is_paid()) {
            echo '<p class="woocommerce-info">' . esc_html(bleusim_t(bleusim_order_lang($order), 'preparing')) . '</p>';
        }
    }
}
