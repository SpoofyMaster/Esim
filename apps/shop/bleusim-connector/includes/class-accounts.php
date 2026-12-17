<?php
/**
 * Customer accounts and BleuSIM credits.
 *
 * Identity comes from Supabase Auth (Google, Apple or a 6-digit e-mail code), configured on bleusim.com and in the app.
 * The browser / app sends the Supabase access token as "Authorization: Bearer …"; we never trust it as is: Supabase
 * itself confirms who it belongs to (GET /auth/v1/user), cached 5 minutes per token.
 *
 * Credits (Badr's rules, 2026-11-29): every paid order earns BLEUSIM_CASHBACK_PERCENT (2 %) of what was paid, valid 12
 * months, usable on the next purchases. A refunded order loses its unused cashback and gets back the credits it spent.
 * Amounts are kept in cents of the shop currency (USD) in the table {prefix}bleusim_credits:
 *   grants (CASHBACK, ADJUSTMENT…) have amount > 0 and a "remaining" that spending lowers, oldest expiry first;
 *   SPEND rows record what an order took (amount < 0) and from which grants (alloc), so it can be given back.
 *
 * Config (wp-config.php): BLEUSIM_SUPABASE_URL, BLEUSIM_SUPABASE_ANON_KEY (public key, not a secret),
 * optional BLEUSIM_CASHBACK_PERCENT (default 2), BLEUSIM_CREDITS_MONTHS (default 12).
 */
defined('ABSPATH') || exit;

class BleuSIM_Accounts
{
    public const DB_VERSION = '2'; // column "account", not "user_id": WordPress formats any user_id as a number

    public static function init(): void
    {
        add_action('init', [self::class, 'install']);
        add_action('rest_api_init', [self::class, 'routes']);
        add_action('woocommerce_payment_complete', [self::class, 'earn'], 30);
        add_action('woocommerce_order_status_processing', [self::class, 'earn'], 30);
        add_action('woocommerce_order_status_completed', [self::class, 'earn'], 30);
        add_action('woocommerce_order_status_refunded', [self::class, 'on_refund'], 30);
        add_action('woocommerce_order_status_cancelled', [self::class, 'release'], 30);
        add_action('woocommerce_order_status_failed', [self::class, 'release'], 30);
    }

    /** Local tests only: accepts "Bearer mock:<id>:<email>" instead of a Supabase token. */
    public static function mock(): bool
    {
        return defined('BLEUSIM_SUPABASE_MOCK') && BLEUSIM_SUPABASE_MOCK;
    }

    public static function configured(): bool
    {
        return self::mock() || defined('BLEUSIM_SUPABASE_URL') && BLEUSIM_SUPABASE_URL && defined('BLEUSIM_SUPABASE_ANON_KEY') && BLEUSIM_SUPABASE_ANON_KEY;
    }

    public static function rules(): array
    {
        return [
            'cashbackPercent' => defined('BLEUSIM_CASHBACK_PERCENT') ? (float) BLEUSIM_CASHBACK_PERCENT : 2.0,
            'validityMonths' => defined('BLEUSIM_CREDITS_MONTHS') ? (int) BLEUSIM_CREDITS_MONTHS : 12,
            'currency' => get_woocommerce_currency(),
        ];
    }

    /**
     * Wallet of an account. While Stripe runs in TEST mode, credits live in a separate "test:" wallet, so credits
     * earned with test cards never become real credits when the shop goes live.
     */
    public static function wallet(string $user_id, ?bool $test = null): string
    {
        $test = $test ?? (class_exists('BleuSIM_Stripe') && BleuSIM_Stripe::test_mode() && !BleuSIM_Stripe::mock());
        return ($test ? 'test:' : '') . $user_id;
    }

    private static function table(): string
    {
        global $wpdb;
        return $wpdb->prefix . 'bleusim_credits';
    }

    public static function install(): void
    {
        if (get_option('bleusim_credits_db') === self::DB_VERSION) {
            return;
        }
        global $wpdb;
        require_once ABSPATH . 'wp-admin/includes/upgrade.php';
        $t = self::table();
        $c = $wpdb->get_charset_collate();
        dbDelta("CREATE TABLE $t (
            id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            account varchar(64) NOT NULL,
            kind varchar(20) NOT NULL,
            amount bigint(20) NOT NULL,
            remaining bigint(20) NOT NULL DEFAULT 0,
            currency char(3) NOT NULL,
            order_id bigint(20) unsigned NULL,
            alloc text NULL,
            note varchar(190) NULL,
            expires_at datetime NULL,
            created_at datetime NOT NULL,
            PRIMARY KEY  (id),
            KEY account (account),
            KEY order_id (order_id)
        ) $c;");
        update_option('bleusim_credits_db', self::DB_VERSION, false);
    }

    /* ---------------------------------------------------------------- identity */

    /** The signed-in customer of this request, confirmed by Supabase, or null. @return array{id:string,email:string,verified:bool}|null */
    public static function user(WP_REST_Request $r): ?array
    {
        $h = (string) $r->get_header('authorization');
        if (self::mock() && preg_match('/^Bearer mock:([a-z0-9-]{3,40}):(\S+@\S+)$/i', $h, $m)) {
            return ['id' => $m[1], 'email' => strtolower($m[2]), 'verified' => true]; // local tests only
        }
        if (!self::configured() || stripos($h, 'bearer ') !== 0) {
            return null;
        }
        $token = trim(substr($h, 7));
        if ($token === '' || strlen($token) > 4096) {
            return null;
        }
        $ck = 'bleusim_sb_' . hash('sha256', $token);
        $cached = get_transient($ck);
        if (is_array($cached)) {
            return $cached ?: null;
        }
        $res = wp_remote_get(rtrim(BLEUSIM_SUPABASE_URL, '/') . '/auth/v1/user', [
            'timeout' => 10,
            'headers' => ['Authorization' => 'Bearer ' . $token, 'apikey' => BLEUSIM_SUPABASE_ANON_KEY],
        ]);
        if (is_wp_error($res)) {
            return null; // Supabase unreachable: treated as signed out, never as someone else
        }
        $u = json_decode((string) wp_remote_retrieve_body($res), true);
        $ok = wp_remote_retrieve_response_code($res) === 200 && is_array($u) && !empty($u['id']) && !empty($u['email']);
        $user = $ok ? ['id' => (string) $u['id'], 'email' => strtolower((string) $u['email']), 'verified' => !empty($u['email_confirmed_at'])] : [];
        set_transient($ck, $user, 5 * MINUTE_IN_SECONDS);
        return $user ?: null;
    }

    /* ---------------------------------------------------------------- credits */

    public static function balance(string $user_id): int
    {
        global $wpdb;
        $t = self::table();
        return (int) $wpdb->get_var($wpdb->prepare(
            "SELECT COALESCE(SUM(remaining),0) FROM $t WHERE account=%s AND amount>0 AND remaining>0 AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP()) AND currency=%s",
            $user_id, get_woocommerce_currency()
        ));
    }

    private static function add(string $user_id, string $kind, int $amount, ?int $order_id, string $note = '', ?array $alloc = null, bool $expires = true): void
    {
        global $wpdb;
        $months = self::rules()['validityMonths'];
        $wpdb->insert(self::table(), [
            'account' => $user_id, 'kind' => $kind, 'amount' => $amount, 'remaining' => $amount > 0 ? $amount : 0,
            'currency' => get_woocommerce_currency(), 'order_id' => $order_id, 'alloc' => $alloc ? wp_json_encode($alloc) : null,
            'note' => substr($note, 0, 190), 'created_at' => gmdate('Y-m-d H:i:s'),
            'expires_at' => ($amount > 0 && $expires) ? gmdate('Y-m-d H:i:s', strtotime("+$months months")) : null,
        ]);
    }

    /**
     * Takes up to $want cents for $order_id, oldest expiry first. Returns what was taken. Runs in a transaction with
     * the grants locked, so two checkouts at the same time cannot spend the same credits.
     */
    public static function spend(string $user_id, int $want, int $order_id): int
    {
        global $wpdb;
        if ($want <= 0) {
            return 0;
        }
        $t = self::table();
        $wpdb->query('START TRANSACTION');
        $grants = $wpdb->get_results($wpdb->prepare(
            "SELECT id, remaining FROM $t WHERE account=%s AND amount>0 AND remaining>0 AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP()) AND currency=%s ORDER BY expires_at ASC, id ASC FOR UPDATE",
            $user_id, get_woocommerce_currency()
        ));
        $taken = 0;
        $alloc = [];
        foreach ($grants as $g) {
            if ($taken >= $want) {
                break;
            }
            $use = min((int) $g->remaining, $want - $taken);
            $wpdb->query($wpdb->prepare("UPDATE $t SET remaining = remaining - %d WHERE id=%d", $use, $g->id));
            $alloc[(string) $g->id] = $use;
            $taken += $use;
        }
        if ($taken > 0) {
            self::add($user_id, 'SPEND', -$taken, $order_id, 'Order #' . $order_id, $alloc);
        }
        $wpdb->query('COMMIT');
        return $taken;
    }

    /** Gives back what an order spent (order cancelled, failed or refunded). Safe to call more than once. */
    public static function release($order_id): void
    {
        global $wpdb;
        $order_id = (int) $order_id;
        $t = self::table();
        $wpdb->query('START TRANSACTION');
        $spends = $wpdb->get_results($wpdb->prepare("SELECT * FROM $t WHERE order_id=%d AND kind='SPEND' FOR UPDATE", $order_id));
        foreach ($spends as $s) {
            foreach ((array) json_decode((string) $s->alloc, true) as $gid => $amt) {
                $wpdb->query($wpdb->prepare("UPDATE $t SET remaining = LEAST(amount, remaining + %d) WHERE id=%d", (int) $amt, (int) $gid));
            }
            $wpdb->update($t, ['kind' => 'SPEND_RETURNED', 'note' => 'Order #' . $order_id . ' (credits returned)'], ['id' => $s->id]);
        }
        $wpdb->query('COMMIT');
        if ($spends && ($o = wc_get_order($order_id))) {
            $o->add_order_note('BleuSIM credits: the credits used on this order were returned to the customer.');
        }
    }

    /** Cashback on a paid order linked to an account: rules()['cashbackPercent'] % of what was actually paid. */
    public static function earn($order_id): void
    {
        $o = wc_get_order((int) $order_id);
        if (!$o || !$o->is_paid() || $o->get_meta('_bleusim_cashback') !== '') {
            return;
        }
        $user = (string) $o->get_meta('_bleusim_user');
        if ($user === '') {
            return;
        }
        $user = self::wallet($user, $o->get_meta('_bleusim_test') === 'yes');
        // Cashback is kept in USD cents: an order paid in A$, € or £ is converted back at the order's rate.
        $rate = $o->get_currency() === 'USD' ? 1.0 : (float) ($o->get_meta('_bleusim_fx_rate') ?: (BleuSIM_Currency::rate($o->get_currency()) ?: 1.0));
        $cents = (int) floor(round((float) $o->get_total() * 100) / $rate * self::rules()['cashbackPercent'] / 100);
        $o->update_meta_data('_bleusim_cashback', (string) $cents);
        $o->save();
        if ($cents > 0) {
            self::add($user, 'CASHBACK', $cents, $o->get_id(), 'Order #' . $o->get_order_number());
            $o->add_order_note(sprintf('BleuSIM credits: +%s cashback for the customer.', wc_price($cents / 100, ['currency' => 'USD'])));
        }
    }

    /** Refunded order: unused cashback is withdrawn and spent credits come back. */
    public static function on_refund($order_id): void
    {
        global $wpdb;
        $t = self::table();
        $row = $wpdb->get_row($wpdb->prepare("SELECT * FROM $t WHERE order_id=%d AND kind='CASHBACK'", (int) $order_id));
        if ($row && (int) $row->remaining > 0) {
            $wpdb->update($t, ['remaining' => 0, 'note' => $row->note . ' (withdrawn: order refunded)'], ['id' => $row->id]);
        }
        self::release($order_id);
    }

    /* ---------------------------------------------------------------- REST */

    public static function routes(): void
    {
        register_rest_route('bleusim/v1', '/web/me', ['methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => [self::class, 'me']]);
        register_rest_route('bleusim/v1', '/web/me', ['methods' => 'DELETE', 'permission_callback' => '__return_true', 'callback' => [self::class, 'forget']]);
    }

    /** The account page / app tabs: credits, their history and the customer's eSIM orders. */
    public static function me(WP_REST_Request $r)
    {
        $u = self::user($r);
        if (!$u) {
            return new WP_Error('signed_out', 'Please sign in again.', ['status' => 401]);
        }
        global $wpdb;
        $t = self::table();
        $wallet = self::wallet($u['id']);
        $hist = $wpdb->get_results($wpdb->prepare("SELECT kind, amount, remaining, order_id, note, expires_at, created_at FROM $t WHERE account=%s ORDER BY id DESC LIMIT 100", $wallet));
        $orders = [];
        foreach (self::orders_of($u) as $o) {
            $orders[] = BleuSIM_Web_Checkout::public_summary($o) + ['key' => $o->get_order_key(), 'date' => $o->get_date_created() ? $o->get_date_created()->date('c') : null];
        }
        $res = rest_ensure_response([
            'user' => ['email' => $u['email']],
            'credits' => ['balance' => self::balance($wallet) / 100, 'test' => strpos($wallet, 'test:') === 0, 'currency' => 'USD', 'rules' => self::rules()],
            'history' => array_map(static fn($h) => [
                'kind' => $h->kind, 'amount' => ((int) $h->amount) / 100, 'remaining' => ((int) $h->remaining) / 100,
                'order' => $h->order_id ? (int) $h->order_id : null, 'note' => $h->note,
                'expiresAt' => $h->expires_at ? $h->expires_at . 'Z' : null, 'createdAt' => $h->created_at . 'Z',
            ], $hist ?: []),
            'orders' => $orders,
        ]);
        $res->header('Cache-Control', 'no-store');
        return $res;
    }

    /**
     * Account deletion (from the app's Profile): the person's credits are deleted and their orders unlinked from the
     * account. The orders themselves stay, as accounting requires; the app then deletes the Supabase sign-in.
     */
    public static function forget(WP_REST_Request $r)
    {
        $u = self::user($r);
        if (!$u) {
            return new WP_Error('signed_out', 'Please sign in again.', ['status' => 401]);
        }
        global $wpdb;
        $t = self::table();
        $wpdb->query($wpdb->prepare("DELETE FROM $t WHERE account IN (%s, %s)", $u['id'], 'test:' . $u['id']));
        foreach (wc_get_orders(['limit' => -1, 'meta_key' => '_bleusim_user', 'meta_value' => $u['id']]) as $o) {
            $o->delete_meta_data('_bleusim_user');
            $o->add_order_note('BleuSIM account deleted by the customer: order unlinked from the account.');
            $o->save();
        }
        return rest_ensure_response(['deleted' => true]);
    }

    /** Orders linked to the account, plus earlier guest orders with the same (verified) e-mail. @return WC_Order[] */
    private static function orders_of(array $u): array
    {
        $seen = [];
        $out = [];
        $lists = [wc_get_orders(['limit' => 50, 'meta_key' => '_bleusim_user', 'meta_value' => $u['id'], 'orderby' => 'date', 'order' => 'DESC'])];
        if ($u['verified']) {
            $lists[] = wc_get_orders(['limit' => 50, 'billing_email' => $u['email'], 'orderby' => 'date', 'order' => 'DESC']);
        }
        foreach ($lists as $list) {
            foreach ($list as $o) {
                if (!isset($seen[$o->get_id()]) && !in_array($o->get_status(), ['pending', 'failed', 'cancelled', 'checkout-draft'], true)) {
                    $seen[$o->get_id()] = true;
                    $out[] = $o;
                }
            }
        }
        usort($out, static fn($a, $b) => $b->get_id() <=> $a->get_id());
        return $out;
    }
}
