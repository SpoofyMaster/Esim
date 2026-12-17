<?php
/**
 * Payment on bleusim.com: the website's /pay/ page uses these endpoints, WooCommerce stays the engine.
 *
 *   GET  /wp-json/bleusim/v1/web/plan?sku=BLS-…            price (from the shop, never the browser) + Stripe public key
 *   POST /wp-json/bleusim/v1/web/checkout                  creates the WooCommerce order + a Stripe PaymentIntent
 *   POST /wp-json/bleusim/v1/web/confirm {order, key}      asks Stripe whether it is paid; if so marks the order paid
 *   GET  /wp-json/bleusim/v1/web/order?order=&key=         order status + delivered eSIMs, for bleusim.com/my-esim/
 *
 * An order is marked paid only after Stripe itself says the PaymentIntent succeeded for exactly that order and
 * amount (server-to-server). Three safety nets confirm it too if the customer closes the tab: checks scheduled
 * 2, 15 and 60 minutes after the order, and the official Stripe gateway's webhook (same PaymentIntent id).
 * Delivery then runs as before (BleuSIM_Fulfilment on "payment complete").
 */
defined('ABSPATH') || exit;

class BleuSIM_Web_Checkout
{
    private const NS = 'bleusim/v1';
    private const SKU_RE = '/^BLS-[A-Z0-9-]{3,40}$/';

    public static function init(): void
    {
        add_action('rest_api_init', [self::class, 'routes']);
        add_action('bleusim_verify_payment', [self::class, 'verify_job'], 10, 1);
        add_action('bleusim_release_unpaid', [self::class, 'release_unpaid'], 10, 1);
    }

    /** Where customers see their order: bleusim.com/<lang>/my-esim/?order=…&key=… */
    public static function web_order_url(WC_Order $order): string
    {
        $base = defined('BLEUSIM_WEB_URL') ? rtrim(BLEUSIM_WEB_URL, '/') : 'https://bleusim.com';
        $lang = bleusim_order_lang($order);
        $prefix = $lang === 'en' ? '' : '/' . $lang;
        return $base . $prefix . '/my-esim/?order=' . $order->get_id() . '&key=' . rawurlencode($order->get_order_key());
    }

    public static function routes(): void
    {
        register_rest_route(self::NS, '/web/plan', ['methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => [self::class, 'plan']]);
        register_rest_route(self::NS, '/web/checkout', ['methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => [self::class, 'checkout']]);
        register_rest_route(self::NS, '/web/confirm', ['methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => [self::class, 'confirm']]);
        register_rest_route(self::NS, '/web/order', ['methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => [self::class, 'order']]);
    }

    private static function err(string $code, string $message, int $status = 400): WP_Error
    {
        return new WP_Error($code, $message, ['status' => $status]);
    }

    private static function product_by_sku(string $sku): ?WC_Product
    {
        $sku = strtoupper(trim($sku));
        if (!preg_match(self::SKU_RE, $sku)) {
            return null;
        }
        $id = wc_get_product_id_by_sku($sku);
        $p = $id ? wc_get_product($id) : null;
        return ($p && $p->get_status() === 'publish' && $p->get_meta('_bleusim_esa_slug') !== '') ? $p : null;
    }

    public static function plan(WP_REST_Request $r)
    {
        $p = self::product_by_sku((string) $r->get_param('sku'));
        if (!$p) {
            return self::err('unknown_plan', 'This plan is not available.', 404);
        }
        [$price, $cur] = BleuSIM_Currency::price($p, (string) ($r->get_param('cur') ?: 'USD'));
        return [
            'sku' => $p->get_sku(),
            'name' => $p->get_name(),
            'price' => $price,
            'currency' => $cur,
            'priceUsd' => (float) $p->get_price(),
            'stripe' => ['ready' => BleuSIM_Stripe::ready(), 'publishableKey' => BleuSIM_Stripe::publishable_key(), 'test' => BleuSIM_Stripe::test_mode(), 'mock' => BleuSIM_Stripe::mock()],
            'accounts' => self::accounts_info(),
        ];
    }

    /** Sign-in settings for the website / app (public values only). */
    public static function accounts_info(): array
    {
        $on = BleuSIM_Accounts::configured();
        return [
            'enabled' => $on,
            'required' => $on && !(defined('BLEUSIM_GUEST_CHECKOUT') && BLEUSIM_GUEST_CHECKOUT),
            'supabaseUrl' => defined('BLEUSIM_SUPABASE_URL') ? BLEUSIM_SUPABASE_URL : '',
            'supabaseAnonKey' => defined('BLEUSIM_SUPABASE_ANON_KEY') ? BLEUSIM_SUPABASE_ANON_KEY : '',
            'mock' => BleuSIM_Accounts::mock(),
            'credits' => BleuSIM_Accounts::rules(),
        ];
    }

    /** At most 10 new orders per IP address per 10 minutes. */
    private static function rate_limited(): bool
    {
        $ip = WC_Geolocation::get_ip_address();
        $k = 'bleusim_rl_' . md5($ip);
        $n = (int) get_transient($k);
        if ($n >= 10) {
            return true;
        }
        set_transient($k, $n + 1, 10 * MINUTE_IN_SECONDS);
        return false;
    }

    public static function checkout(WP_REST_Request $r)
    {
        $j = $r->get_json_params() ?: [];
        $p = self::product_by_sku((string) ($j['sku'] ?? ''));
        if (!$p) {
            return self::err('unknown_plan', 'This plan is not available.', 404);
        }
        $qty = (int) ($j['qty'] ?? 1);
        if ($qty < 1 || $qty > 5) {
            return self::err('bad_qty', 'Choose between 1 and 5 eSIMs.');
        }
        $user = BleuSIM_Accounts::user($r);
        if (!$user && self::accounts_info()['required']) {
            return self::err('sign_in_required', 'Please sign in to continue.', 401);
        }
        $email = $user ? $user['email'] : sanitize_email((string) ($j['email'] ?? ''));
        if (!is_email($email)) {
            return self::err('bad_email', 'Enter a valid email address.');
        }
        $use_credits = $user && !empty($j['useCredits']);
        // Currency the visitor chose (or was given from their country). The price is always recomputed here.
        [$unit, $cur, $how] = BleuSIM_Currency::price($p, (string) ($j['currency'] ?? 'USD'));
        $rate = BleuSIM_Currency::rate($cur) ?: 1.0; // units of $cur per 1 USD, for credits and cashback
        $lang = in_array($j['lang'] ?? '', BLEUSIM_LANGS, true) ? (string) $j['lang'] : 'en';
        $idem = preg_replace('/[^A-Za-z0-9-]/', '', (string) ($j['idem'] ?? ''));
        if (!BleuSIM_Stripe::ready()) {
            return self::err('payments_unavailable', 'Payments are not open yet.', 503);
        }

        // Same click sent twice (double tap, retry): give back the same unpaid order instead of a new one.
        $idem_key = $idem !== '' ? 'bleusim_idem_' . md5($idem . '|' . strtolower($email) . '|' . $p->get_sku() . '|' . $qty . '|' . ($use_credits ? 'c' : '') . '|' . $cur) : '';
        if ($idem_key !== '' && ($prev = (int) get_transient($idem_key))) {
            $o = wc_get_order($prev);
            if ($o && $o->needs_payment()) {
                try {
                    $pi = BleuSIM_Stripe::get_intent((string) $o->get_meta('_stripe_intent_id'));
                    return ['order' => $o->get_id(), 'key' => $o->get_order_key(), 'clientSecret' => (string) ($pi['client_secret'] ?? ''), 'total' => (float) $o->get_total(), 'currency' => $o->get_currency(), 'paid' => false];
                } catch (Throwable $e) {
                    // fall through: create a fresh order
                }
            }
        }
        if (self::rate_limited()) {
            return self::err('slow_down', 'Too many attempts. Please wait a few minutes.', 429);
        }

        $order = wc_create_order(['created_via' => 'bleusim-web']);
        if (is_wp_error($order)) {
            return self::err('order_failed', 'The order could not be created.', 500);
        }
        $order->set_currency($cur);
        $line = round($unit * $qty, 2);
        $order->add_product($p, $qty, ['subtotal' => $line, 'total' => $line]);
        $order->update_meta_data('_bleusim_price_rule', $how);
        $order->update_meta_data('_bleusim_fx_rate', (string) $rate);
        $order->update_meta_data('_bleusim_list_usd', (string) round((float) $p->get_price() * $qty, 2));
        $order->set_billing_email($email);
        $order->set_customer_ip_address(WC_Geolocation::get_ip_address());
        $order->set_customer_user_agent(substr((string) $r->get_header('user_agent'), 0, 250));
        $gateways = WC()->payment_gateways() ? WC()->payment_gateways()->payment_gateways() : [];
        if (isset($gateways['stripe'])) {
            $order->set_payment_method($gateways['stripe']);
        } else {
            $order->set_payment_method('stripe');
            $order->set_payment_method_title('Stripe');
        }
        $order->update_meta_data('_bleusim_lang', $lang);
        $order->update_meta_data('_bleusim_source', 'bleusim.com');
        $att = is_array($j['attribution'] ?? null) ? $j['attribution'] : [];
        foreach (['source', 'medium', 'campaign'] as $f) {
            if (!empty($att[$f])) {
                $order->update_meta_data('_bleusim_utm_' . $f, substr(sanitize_text_field((string) $att[$f]), 0, 80));
            }
        }
        if ($user) {
            $order->update_meta_data('_bleusim_user', $user['id']);
        }
        $test = BleuSIM_Stripe::test_mode() && !BleuSIM_Stripe::mock();
        $order->update_meta_data('_bleusim_test', $test ? 'yes' : 'no');
        $order->calculate_totals(false);
        $order->set_status('pending');
        $order->save();

        // BleuSIM credits: taken now (locked to this order), given back if the order is cancelled or never paid.
        if ($use_credits) {
            // Credits are kept in USD cents; the order may be in A$, € or £: convert at today's rate (no markup).
            $mu = BleuSIM_Currency::minor($cur); // 100, or 1 for yen
            $total = (int) round((float) $order->get_total() * $mu);
            $have = (int) floor(BleuSIM_Accounts::balance(BleuSIM_Accounts::wallet($user['id'], $test)) / 100 * $rate * $mu);
            $want = min($have, $total);
            $floor = $mu === 1 ? 100 : 50; // Stripe minimum charge: leave at least about 0.50 (¥100) to pay by card
            if ($want < $total && $total - $want < $floor) {
                $want = max(0, $total - $floor);
            }
            $want_usd = $cur === 'USD' ? $want : (int) min(BleuSIM_Accounts::balance(BleuSIM_Accounts::wallet($user['id'], $test)), (int) ceil($want / $mu * 100 / $rate));
            $used = BleuSIM_Accounts::spend(BleuSIM_Accounts::wallet($user['id'], $test), $want_usd, $order->get_id());
            $used_cur = $cur === 'USD' ? $used : min($want, (int) floor($used / 100 * $rate * $mu));
            if ($used > 0) {
                $fee = new WC_Order_Item_Fee();
                $fee->set_name(bleusim_t($lang, 'credits_line'));
                $fee->set_amount((string) (-$used_cur / $mu));
                $fee->set_total((string) (-$used_cur / $mu));
                $fee->set_tax_status('none');
                $order->add_item($fee);
                $order->update_meta_data('_bleusim_credits_used', (string) $used);
                $order->calculate_totals(false);
                $order->save();
                $order->add_order_note(sprintf('BleuSIM credits: %s used by the customer%s.', wc_price($used / 100, ['currency' => 'USD']),
                    $cur === 'USD' ? '' : ' (' . wc_price($used_cur / $mu, ['currency' => $cur]) . ' on this order)'));
            }
        }
        if ((float) $order->get_total() <= 0) {
            // Fully paid with credits: no card payment.
            $order->set_payment_method('bleusim_credits');
            $order->set_payment_method_title('BleuSIM credits');
            $order->save();
            $order->add_order_note('BleuSIM: order paid entirely with BleuSIM credits (' . $lang . ').');
            $order->payment_complete('credits-' . $order->get_id());
            if ($idem_key !== '') {
                set_transient($idem_key, $order->get_id(), HOUR_IN_SECONDS);
            }
            return ['order' => $order->get_id(), 'key' => $order->get_order_key(), 'clientSecret' => '', 'total' => 0.0, 'currency' => $cur, 'paid' => true];
        }

        try {
            $pi = BleuSIM_Stripe::create_intent($order);
        } catch (Throwable $e) {
            $order->update_status('failed', 'BleuSIM: payment could not start: ' . $e->getMessage());
            return self::err('payment_start_failed', 'Payment could not start. Please try again.', 502);
        }
        $order->update_meta_data('_stripe_intent_id', (string) $pi['id']);
        $order->save();
        $order->add_order_note('BleuSIM: order created on bleusim.com (' . $lang . ', ' . $cur . ($how === 'base' ? '' : ' ' . $how . ' price') . '), Stripe PaymentIntent ' . $pi['id'] . '.');
        if ($idem_key !== '') {
            set_transient($idem_key, $order->get_id(), HOUR_IN_SECONDS);
        }
        foreach ([2 * MINUTE_IN_SECONDS, 15 * MINUTE_IN_SECONDS, HOUR_IN_SECONDS] as $delay) {
            as_schedule_single_action(time() + $delay, 'bleusim_verify_payment', [$order->get_id()], 'bleusim');
        }
        if ($order->get_meta('_bleusim_credits_used') !== '') {
            as_schedule_single_action(time() + HOUR_IN_SECONDS + 5 * MINUTE_IN_SECONDS, 'bleusim_release_unpaid', [$order->get_id()], 'bleusim');
        }
        return ['order' => $order->get_id(), 'key' => $order->get_order_key(), 'clientSecret' => (string) $pi['client_secret'], 'total' => (float) $order->get_total(), 'currency' => $cur, 'paid' => false];
    }

    private static function order_from(WP_REST_Request $r): ?WC_Order
    {
        $j = $r->get_json_params() ?: [];
        $id = (int) ($j['order'] ?? $r->get_param('order'));
        $key = (string) ($j['key'] ?? $r->get_param('key'));
        $o = $id ? wc_get_order($id) : null;
        if (!$o || $key === '' || !hash_equals($o->get_order_key(), $key)) {
            return null;
        }
        return $o;
    }

    /**
     * Asks Stripe about the order's PaymentIntent and marks the order paid when Stripe says it succeeded for this
     * order and this amount. Returns 'paid', 'processing' (bank still deciding) or 'unpaid'.
     */
    public static function sync_payment(WC_Order $order): string
    {
        if (!$order->needs_payment()) {
            return 'paid';
        }
        $pid = (string) $order->get_meta('_stripe_intent_id');
        if ($pid === '') {
            return 'unpaid';
        }
        $pi = BleuSIM_Stripe::get_intent($pid);
        $amount = (int) round((float) $order->get_total() * BleuSIM_Currency::minor($order->get_currency()));
        $mine = (string) ($pi['metadata']['order_id'] ?? '') === (string) $order->get_id()
            && (int) ($pi['amount'] ?? -1) === $amount
            && strtolower((string) ($pi['currency'] ?? '')) === strtolower($order->get_currency());
        if (!$mine) {
            $order->add_order_note('BleuSIM: PaymentIntent ' . $pid . ' does not match this order (amount/currency/order). Not marked paid.');
            return 'unpaid';
        }
        $status = (string) ($pi['status'] ?? '');
        if ($status === 'processing') {
            return 'processing';
        }
        if ($status !== 'succeeded') {
            return 'unpaid';
        }
        $order = wc_get_order($order->get_id()); // fresh copy: the gateway webhook may have just completed it
        if (!$order->needs_payment()) {
            return 'paid';
        }
        $charge = (string) ($pi['latest_charge'] ?? '');
        $order->update_meta_data('_stripe_charge_captured', 'yes');
        $order->update_meta_data('_stripe_currency', strtoupper((string) $pi['currency']));
        $order->add_order_note('BleuSIM: Stripe confirms the payment (' . $pid . ').');
        $order->payment_complete($charge !== '' ? $charge : $pid);
        if ($charge !== '' && function_exists('as_schedule_single_action')) {
            as_schedule_single_action(time() + 5 * MINUTE_IN_SECONDS, 'bleusim_record_margin', [$order->get_id()], 'bleusim');
        }
        return 'paid';
    }

    public static function confirm(WP_REST_Request $r)
    {
        $o = self::order_from($r);
        if (!$o) {
            return self::err('not_found', 'Order not found.', 404);
        }
        if (BleuSIM_Stripe::mock() && !empty(($r->get_json_params() ?: [])['mockPay'])) {
            $o->update_meta_data('_bleusim_mock_paid', 'yes');
            $o->save();
        }
        try {
            $state = self::sync_payment($o);
        } catch (Throwable $e) {
            return self::err('stripe_unreachable', 'We could not check the payment yet. Your order is safe: we will check again automatically.', 502);
        }
        return ['payment' => $state] + self::summary(wc_get_order($o->get_id()));
    }

    public static function verify_job($order_id): void
    {
        $o = wc_get_order((int) $order_id);
        if (!$o || !$o->needs_payment()) {
            return;
        }
        try {
            self::sync_payment($o);
        } catch (Throwable $e) {
            $o->add_order_note('BleuSIM: payment check failed: ' . $e->getMessage());
        }
    }

    /** An order that used credits and is still unpaid after an hour is cancelled, which gives its credits back. */
    public static function release_unpaid($order_id): void
    {
        $o = wc_get_order((int) $order_id);
        if (!$o || !$o->needs_payment()) {
            return;
        }
        try {
            if (self::sync_payment($o) !== 'unpaid') {
                return;
            }
        } catch (Throwable $e) {
            return; // Stripe unreachable: do not cancel an order that may be paid
        }
        $o->update_status('cancelled', 'BleuSIM: not paid within an hour.');
    }

    public static function order(WP_REST_Request $r)
    {
        $o = self::order_from($r);
        if (!$o) {
            return self::err('not_found', 'Order not found.', 404);
        }
        $res = rest_ensure_response(self::summary($o));
        $res->header('Cache-Control', 'no-store');
        return $res;
    }

    public static function public_summary(WC_Order $o): array
    {
        return self::summary($o);
    }

    private static function summary(WC_Order $o): array
    {
        $status = $o->get_status();
        $state = [
            'pending' => 'unpaid', 'failed' => 'unpaid', 'processing' => 'preparing', 'completed' => 'ready',
            'on-hold' => 'delayed', 'refunded' => 'refunded', 'cancelled' => 'cancelled',
        ][$status] ?? 'preparing';
        $items = [];
        foreach ($o->get_items() as $item) {
            $prod = $item->get_product();
            $items[] = ['name' => $item->get_name(), 'sku' => $prod ? $prod->get_sku() : '', 'qty' => (int) $item->get_quantity()];
        }
        $esims = [];
        if (in_array($state, ['ready', 'delayed', 'preparing'], true)) {
            foreach (BleuSIM_Delivery::esims($o) as $e) {
                $card = rawurlencode($e['ac']);
                $esims[] = [
                    'name' => $e['name'], 'sku' => $e['sku'] ?? '', 'iccid' => $e['iccid'], 'activationCode' => $e['ac'], 'qr' => $e['qr'],
                    'iphone' => $e['ac'] !== '' ? 'https://esimsetup.apple.com/esim_qrcode_provisioning?carddata=' . $card : '',
                    'android' => $e['ac'] !== '' ? 'https://esimsetup.android.com/esim_qrcode_provisioning?carddata=' . $card : '',
                ];
            }
        }
        return [
            'order' => $o->get_id(), 'number' => $o->get_order_number(), 'state' => $state,
            'email' => $o->get_billing_email(), 'total' => (float) $o->get_total(), 'currency' => $o->get_currency(),
            'creditsUsed' => ((int) $o->get_meta('_bleusim_credits_used')) / 100, 'creditsEarned' => ((int) $o->get_meta('_bleusim_cashback')) / 100,
            'lang' => bleusim_order_lang($o), 'items' => $items, 'esims' => $esims,
        ];
    }
}
