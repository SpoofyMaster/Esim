<?php
/**
 * Steps 6 to 9 of the order card: when WooCommerce reports a completed payment (Stripe webhook → order "processing"),
 * read each line's hidden supplier code, order the eSIM, keep supplier / cost / ICCID / activation code in the order,
 * then hand over to BleuSIM_Delivery (e-mail + "My account") and complete the order.
 *
 * Rules (the "pièges" on the card):
 * - Never triggered by the thank-you page: only woocommerce_payment_complete / status "processing", run in the
 *   background through Action Scheduler.
 * - No double orders: an order or line that already has its eSIMs is skipped, runs are locked, and the supplier's
 *   transactionId is stable per order line (eSIM Access treats a repeated transactionId as the same order).
 * - Supplier down or balance empty: MicroEsim backup, then "on hold – manual delivery" with an alert to the team.
 * - Profiles are allocated asynchronously (up to ~30 s): we poll, and the supplier's ORDER_STATUS webhook speeds it up.
 * - Low prepaid balance: alert e-mail.
 */

defined('ABSPATH') || exit;

class BleuSIM_Fulfilment
{
    public const HOOK = 'bleusim_fulfil_order';
    private const MAX_ATTEMPTS = 40; // × 15 s ≈ 10 minutes of polling before manual delivery

    public static function init(): void
    {
        add_action('woocommerce_payment_complete', [self::class, 'schedule'], 20);
        add_action('woocommerce_order_status_processing', [self::class, 'schedule'], 20);
        add_action(self::HOOK, [self::class, 'run'], 10, 2);
        add_action('woocommerce_order_status_refunded', [self::class, 'cancel_unused'], 20);
        add_action('rest_api_init', [self::class, 'routes']);
        // Our own e-mail carries the eSIM: no generic "Completed order" mail, and no "on hold" mail (which talks about
        // awaiting payment) when an order is held for manual delivery.
        add_filter('woocommerce_email_enabled_customer_completed_order', [self::class, 'not_for_esim_orders'], 10, 2);
        add_filter('woocommerce_email_enabled_customer_on_hold_order', [self::class, 'not_for_esim_orders'], 10, 2);
        // Orders paid on bleusim.com: the page confirms at once and the eSIM e-mail (in the buyer's language) follows
        // within a minute, so WooCommerce's English "Processing order" mail is not sent.
        add_filter('woocommerce_email_enabled_customer_processing_order', static function ($enabled, $order) {
            return ($order instanceof WC_Order && $order->get_created_via() === 'bleusim-web') ? false : $enabled;
        }, 10, 2);
    }

    public static function not_for_esim_orders($enabled, $order)
    {
        return ($order instanceof WC_Order && $order->get_meta('_bleusim_state') !== '') ? false : $enabled;
    }

    public static function schedule($order_id, int $attempt = 0, int $delay = 0): void
    {
        $order_id = (int) $order_id;
        $order = wc_get_order($order_id);
        if (!$order || $order->get_meta('_bleusim_delivered') === 'yes' || !self::has_esims($order)) {
            return;
        }
        $args = [$order_id, $attempt];
        if (function_exists('as_has_scheduled_action') && as_has_scheduled_action(self::HOOK, null, 'bleusim')
            && self::pending_for($order_id)) {
            return;
        }
        if (function_exists('as_schedule_single_action')) {
            $action_id = as_schedule_single_action(time() + $delay, self::HOOK, $args, 'bleusim');
            // Run it at the end of this request instead of waiting for WP-Cron (which only fires on site visits):
            // the response goes out first, then the eSIM is ordered. The queue stays the fallback.
            if ($delay === 0 && $action_id && class_exists('ActionScheduler_QueueRunner')) {
                add_action('shutdown', static function () use ($action_id) {
                    if (function_exists('fastcgi_finish_request')) {
                        fastcgi_finish_request();
                    } elseif (function_exists('litespeed_finish_request')) {
                        litespeed_finish_request();
                    }
                    try {
                        ActionScheduler_QueueRunner::instance()->process_action((int) $action_id, 'bleusim-now');
                    } catch (Throwable $e) {
                        // left in the queue; WP-Cron picks it up
                    }
                }, 100);
            }
        } else {
            self::run($order_id, $attempt);
        }
    }

    private static function pending_for(int $order_id): bool
    {
        $actions = as_get_scheduled_actions(['hook' => self::HOOK, 'group' => 'bleusim', 'status' => ActionScheduler_Store::STATUS_PENDING, 'per_page' => 50], 'ids');
        foreach ($actions as $id) {
            $a = ActionScheduler::store()->fetch_action($id);
            if ((int) ($a->get_args()[0] ?? 0) === $order_id) {
                return true;
            }
        }
        return false;
    }

    private static function has_esims(WC_Order $order): bool
    {
        foreach ($order->get_items() as $item) {
            $p = $item->get_product();
            if ($p && $p->get_meta('_bleusim_esa_slug')) {
                return true;
            }
        }
        return false;
    }

    /** One background run. Safe to call any number of times. */
    public static function run($order_id, $attempt = 0): void
    {
        $order_id = (int) $order_id;
        $attempt = (int) $attempt;
        $order = wc_get_order($order_id);
        if (!$order || $order->get_meta('_bleusim_delivered') === 'yes') {
            return;
        }
        if (!$order->is_paid()) {
            // The job can start in the same second as the payment and read the order before its paid status is
            // visible (object cache, parallel request): look again shortly instead of dropping the delivery.
            if (in_array($order->get_status(), ['pending', 'on-hold'], true) && $attempt < 6) {
                as_schedule_single_action(time() + 20, self::HOOK, [$order_id, $attempt + 1], 'bleusim');
            }
            return;
        }
        $lock = 'bleusim_lock_' . $order_id;
        if (!add_option($lock, time(), '', false)) {
            if (time() - (int) get_option($lock) < 300) {
                return; // another run is working on this order
            }
            update_option($lock, time(), false);
        }
        // Orders paid with Stripe TEST keys get sandbox eSIMs (fake codes): never a real supplier purchase.
        $sandbox = self::is_test_order($order);
        BleuSIM_ESA_Client::$sandbox = $sandbox;
        if ($sandbox && $order->get_meta('_bleusim_test_noted') !== 'yes') {
            $order->update_meta_data('_bleusim_test_noted', 'yes');
            $order->add_order_note('TEST order (Stripe test mode): sandbox eSIM with a fake code, nothing ordered from eSIM Access.');
            $order->save();
        }
        try {
            self::fulfil($order, $attempt);
        } finally {
            BleuSIM_ESA_Client::$sandbox = false;
            delete_option($lock);
        }
    }

    /** Paid in Stripe test mode: marked at checkout on bleusim.com, or the gateway is in test mode for shop orders. */
    public static function is_test_order(WC_Order $order): bool
    {
        // Temporary switch for an end-to-end check with the real supplier (Stripe test card, real eSIM): set it in
        // wp-config only for the duration of that check.
        if (defined('BLEUSIM_TEST_ORDERS_USE_REAL_SUPPLIER') && BLEUSIM_TEST_ORDERS_USE_REAL_SUPPLIER) {
            return false;
        }
        if ($order->get_meta('_bleusim_test') !== '') {
            return $order->get_meta('_bleusim_test') === 'yes';
        }
        $test = class_exists('BleuSIM_Stripe') && BleuSIM_Stripe::test_mode() && !BleuSIM_Stripe::mock();
        $order->update_meta_data('_bleusim_test', $test ? 'yes' : 'no');
        $order->save();
        return $test;
    }

    private static function fulfil(WC_Order $order, int $attempt): void
    {
        $waiting = false;
        foreach ($order->get_items() as $item_id => $item) {
            /** @var WC_Order_Item_Product $item */
            $product = $item->get_product();
            $slug = $product ? (string) $product->get_meta('_bleusim_esa_slug') : '';
            if ($slug === '') {
                continue;
            }
            $needed = (int) $item->get_quantity();
            $have = $item->get_meta('_bleusim_esims');
            if (is_array($have) && count($have) >= $needed) {
                continue; // anti-doublon: this line already has its eSIMs
            }

            $order_no = (string) $item->get_meta('_bleusim_supplier_order');
            if ($order_no === '' && $item->get_meta('_bleusim_supplier') !== 'manual') {
                try {
                    $order_no = self::order_esa($order, $item_id, $item, $product, $needed);
                } catch (Throwable $e) {
                    if (!self::backup($order, $item_id, $item, $product, $needed, $e->getMessage())) {
                        self::manual($order, $e->getMessage());
                        return;
                    }
                    continue;
                }
            }
            if ($order_no === '') {
                continue;
            }

            try {
                $profiles = BleuSIM_ESA_Client::profiles($order_no);
            } catch (BleuSIM_ESA_Error $e) {
                if ($e->isPending() || $e->esaCode === '' || $e->esaCode === '900001') {
                    $waiting = true;
                    continue;
                }
                self::manual($order, $e->getMessage());
                return;
            }
            $profiles = array_values(array_filter($profiles, static fn($p) => !empty($p['ac']) || !empty($p['iccid'])));
            if (count($profiles) < $needed) {
                $waiting = true;
                continue;
            }
            $esims = [];
            foreach (array_slice($profiles, 0, $needed) as $p) {
                $esims[] = [
                    'iccid' => (string) ($p['iccid'] ?? ''),
                    'ac' => (string) ($p['ac'] ?? ''),
                    'esimTranNo' => (string) ($p['esimTranNo'] ?? ''),
                    'qr' => BleuSIM_Delivery::store_qr((string) ($p['qrCodeUrl'] ?? '')),
                ];
            }
            $item->update_meta_data('_bleusim_esims', $esims);
            $item->save();
            $order->add_order_note(sprintf('eSIM ready (eSIM Access %s): ICCID %s', $order_no, implode(', ', array_column($esims, 'iccid'))));
        }

        if ($waiting) {
            if ($attempt + 1 >= self::MAX_ATTEMPTS) {
                self::manual($order, 'eSIM profiles still not allocated after 10 minutes');
                return;
            }
            self::schedule($order->get_id(), $attempt + 1, 15);
            return;
        }

        // Every line delivered: e-mail, "My account", order completed.
        $order->update_meta_data('_bleusim_delivered', 'yes');
        $order->update_meta_data('_bleusim_state', 'delivered');
        $order->save();
        BleuSIM_Delivery::send($order);
        $order->update_status('completed', 'BleuSIM: eSIM delivered by e-mail and in My account.');
        self::check_balance();
    }

    private static function order_esa(WC_Order $order, int $item_id, WC_Order_Item_Product $item, WC_Product $product, int $needed): string
    {
        $slug = (string) $product->get_meta('_bleusim_esa_slug');
        $per = max(1, (int) $product->get_meta('_bleusim_esa_qty'));
        $daily = $product->get_meta('_bleusim_esa_daily') === 'yes';
        // Daily plans: one profile per eSIM, periodNum = number of days. Others: count = eSIMs × packages per eSIM.
        $package = $daily
            ? ['packageCode' => $slug, 'count' => $needed, 'periodNum' => $per]
            : ['packageCode' => $slug, 'count' => $needed * $per];
        $tx = 'BLS' . $order->get_id() . '-' . $item_id; // stable: a retry is the same order at eSIM Access
        $order_no = BleuSIM_ESA_Client::order($tx, [$package]);
        $item->update_meta_data('_bleusim_supplier', 'esimaccess');
        $item->update_meta_data('_bleusim_supplier_order', $order_no);
        $item->update_meta_data('_bleusim_supplier_code', $slug);
        $unit = BleuSIM_ESA_Client::package_cost_usd($slug); // per package, or per day for daily plans
        if ($unit !== null) {
            $item->update_meta_data('_bleusim_supplier_cost_usd', round($unit * $per * $needed, 2));
        }
        $item->save();
        $order->add_order_note(sprintf((BleuSIM_ESA_Client::mock() ? '[SANDBOX] ' : '') . 'eSIM ordered from eSIM Access: %s × %d (order %s).', $slug, $package['count'], $order_no));
        return $order_no;
    }

    /** MicroEsim backup. Returns true when it delivered the line. */
    private static function backup(WC_Order $order, int $item_id, WC_Order_Item_Product $item, WC_Product $product, int $needed, string $why): bool
    {
        $code = (string) $product->get_meta('_bleusim_microesim_code');
        if (!BleuSIM_MicroEsim_Client::configured() || $code === '') {
            return false;
        }
        try {
            $list = BleuSIM_MicroEsim_Client::order('BLS' . $order->get_id() . '-' . $item_id, $code, $needed);
        } catch (Throwable $e) {
            return false;
        }
        $esims = array_map(static fn($p) => ['iccid' => $p['iccid'], 'ac' => $p['ac'], 'esimTranNo' => '', 'qr' => ''], $list);
        $item->update_meta_data('_bleusim_supplier', 'microesim');
        $item->update_meta_data('_bleusim_supplier_code', $code);
        $item->update_meta_data('_bleusim_esims', $esims);
        $item->save();
        $order->add_order_note('eSIM Access failed (' . $why . '): delivered by MicroEsim.');
        return true;
    }

    /** The customer has paid but no supplier could deliver: hold, alert, deliver by hand (target < 30 minutes). */
    private static function manual(WC_Order $order, string $why): void
    {
        $order->update_meta_data('_bleusim_state', 'manual');
        $order->save();
        $order->update_status('on-hold', 'BleuSIM: MANUAL DELIVERY NEEDED – ' . $why);
        self::alert(
            sprintf('[BleuSIM] Manual eSIM delivery needed – order #%d', $order->get_id()),
            sprintf("Order #%d is paid but the eSIM could not be ordered automatically.\n\nReason: %s\n\nCustomer: %s\nOrder: %s\n\nDeliver it within 30 minutes, or use \"Retry eSIM delivery\" in the order actions.",
                $order->get_id(), $why, $order->get_billing_email(), $order->get_edit_order_url())
        );
    }

    /** Refunded order: cancel the eSIMs that were never installed, so their price returns to the prepaid balance. */
    public static function cancel_unused($order_id): void
    {
        $order = wc_get_order($order_id);
        if (!$order) {
            return;
        }
        if (self::is_test_order($order)) {
            return; // sandbox eSIMs: nothing to cancel at the supplier
        }
        foreach ($order->get_items() as $item) {
            if ($item->get_meta('_bleusim_supplier') !== 'esimaccess') {
                continue;
            }
            foreach ((array) $item->get_meta('_bleusim_esims') as $e) {
                if (empty($e['esimTranNo'])) {
                    continue;
                }
                try {
                    BleuSIM_ESA_Client::cancel($e['esimTranNo']);
                    $order->add_order_note('Refund: eSIM ' . $e['iccid'] . ' cancelled at eSIM Access (credited back).');
                } catch (Throwable $ex) {
                    $order->add_order_note('Refund: eSIM ' . $e['iccid'] . ' could not be cancelled (probably installed): ' . $ex->getMessage());
                }
            }
        }
    }

    public static function check_balance(): void
    {
        $limit = defined('BLEUSIM_BALANCE_ALERT_USD') ? (float) BLEUSIM_BALANCE_ALERT_USD : 100.0;
        try {
            $balance = BleuSIM_ESA_Client::balanceUsd();
        } catch (Throwable $e) {
            return;
        }
        update_option('bleusim_esa_balance', ['usd' => $balance, 'at' => time()], false);
        if ($balance < $limit && !get_transient('bleusim_balance_alerted')) {
            set_transient('bleusim_balance_alerted', 1, 12 * HOUR_IN_SECONDS);
            self::alert('[BleuSIM] eSIM Access prepaid balance is low', sprintf('Balance: $%.2f (alert threshold $%.2f). Top up the eSIM Access account so orders keep being delivered automatically.', $balance, $limit));
        }
    }

    public static function alert(string $subject, string $body): void
    {
        $to = defined('BLEUSIM_ALERT_EMAIL') ? BLEUSIM_ALERT_EMAIL : get_option('admin_email');
        wp_mail($to, $subject, $body);
    }

    /** eSIM Access webhook (set it to https://shop.bleusim.com/wp-json/bleusim/v1/esa-notify). Only a hint: nothing in it
     *  is trusted, it just makes us query the supplier now instead of at the next poll. */
    public static function routes(): void
    {
        register_rest_route('bleusim/v1', '/esa-notify', [
            'methods' => 'POST',
            'permission_callback' => '__return_true',
            'callback' => static function (WP_REST_Request $r) {
                $json = $r->get_json_params() ?: [];
                $type = (string) ($json['notifyType'] ?? '');
                $orderNo = (string) ($json['content']['orderNo'] ?? '');
                if ($type === 'ORDER_STATUS' && preg_match('/^[A-Za-z0-9]{6,40}$/', $orderNo)) {
                    foreach (wc_get_orders(['status' => ['processing'], 'limit' => 20, 'orderby' => 'date', 'order' => 'DESC']) as $o) {
                        foreach ($o->get_items() as $item) {
                            if ($item->get_meta('_bleusim_supplier_order') === $orderNo) {
                                self::schedule($o->get_id());
                            }
                        }
                    }
                } elseif (stripos($type, 'BALANCE') !== false) {
                    self::check_balance();
                }
                return ['ok' => true];
            },
        ]);
    }
}
