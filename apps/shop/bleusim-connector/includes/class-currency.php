<?php
/**
 * Several currencies on bleusim.com and in the apps (US$, A$, €, £), on top of WooCommerce's base currency, USD.
 *
 * - USD is the base: product prices, supplier costs, BleuSIM credits and Stripe payouts stay in USD.
 * - Each other currency has a mode:
 *     'fixed'   = a price we type per product (meta _bleusim_price_<cur>, e.g. _bleusim_price_aud), never converted;
 *     'convert' = USD x daily rate x (1 + markup), rounded up to .99.
 *   A 'fixed' currency may set 'fallback' => 'convert' (plans with no typed price are converted) or 'usd'
 *   (plans with no typed price are sold in USD).
 * - Rates: the European Central Bank reference rates (one fetch a day), stored in the option bleusim_fx.
 * - The list of currencies is the option bleusim_currencies (same shape as defaults()); adding CAD or CHF, or turning
 *   EUR into fixed prices, is a settings change, not code.
 */
defined('ABSPATH') || exit;

final class BleuSIM_Currency
{
    private const ECB = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml';
    private const HOOK = 'bleusim_fx_refresh';

    public static function init(): void
    {
        add_action('rest_api_init', [self::class, 'routes']);
        add_action(self::HOOK, [self::class, 'refresh']);
        add_action('bleusim_record_margin', [self::class, 'record_margin'], 10, 2);
        // Never a lone "$": US$ and A$ in e-mails, order pages and admin.
        add_filter('woocommerce_currency_symbol', static function ($sym, $code) {
            $c = self::all()[$code] ?? null;
            return $c ? $c['symbol'] : $sym;
        }, 10, 2);
        add_action('init', static function () {
            if (function_exists('as_has_scheduled_action') && !as_has_scheduled_action(self::HOOK, [], 'bleusim')) {
                as_schedule_recurring_action(time() + 60, DAY_IN_SECONDS / 2, self::HOOK, [], 'bleusim');
            }
        });
        // Product edit screen: one price field per 'fixed' currency.
        add_action('woocommerce_product_options_pricing', [self::class, 'fields']);
        add_action('woocommerce_admin_process_product_object', [self::class, 'save_fields']);
    }

    /** @return array<string, array{symbol:string,name:string,mode:string,markup?:float,fallback?:string,min?:int}> */
    public static function defaults(): array
    {
        // Same list and order as the menu on saily.com.
        return [
            'USD' => ['symbol' => 'US$', 'name' => 'US dollar', 'mode' => 'base'],
            'EUR' => ['symbol' => '€', 'name' => 'Euro', 'mode' => 'convert', 'markup' => 3.0],
            'GBP' => ['symbol' => '£', 'name' => 'British pound', 'mode' => 'convert', 'markup' => 3.0],
            'CHF' => ['symbol' => 'CHF', 'name' => 'Swiss franc', 'mode' => 'convert', 'markup' => 3.0],
            'CAD' => ['symbol' => 'CA$', 'name' => 'Canadian dollar', 'mode' => 'convert', 'markup' => 3.0],
            'AUD' => ['symbol' => 'A$', 'name' => 'Australian dollar', 'mode' => 'fixed', 'fallback' => 'convert', 'markup' => 3.0],
            'SEK' => ['symbol' => 'kr', 'name' => 'Swedish krona', 'mode' => 'convert', 'markup' => 3.0],
            'JPY' => ['symbol' => '¥', 'name' => 'Japanese yen', 'mode' => 'convert', 'markup' => 3.0],
            'MXN' => ['symbol' => 'MXN', 'name' => 'Mexican peso', 'mode' => 'convert', 'markup' => 3.0],
        ];
    }

    public static function all(): array
    {
        $o = get_option('bleusim_currencies');
        return is_array($o) && isset($o['USD']) ? $o : self::defaults();
    }

    public static function supported(string $cur): bool
    {
        return isset(self::all()[strtoupper($cur)]);
    }

    /** Units of $cur for 1 USD (raw ECB rate, no markup), or null when unknown. */
    public static function rate(string $cur): ?float
    {
        $cur = strtoupper($cur);
        if ($cur === 'USD') {
            return 1.0;
        }
        $fx = self::fx();
        $r = $fx['rates'][$cur] ?? null;
        return $r ? (float) $r : null;
    }

    /** @return array{date:string,fetched:int,rates:array<string,float>} */
    public static function fx(): array
    {
        $fx = get_option('bleusim_fx');
        if (!is_array($fx) || empty($fx['rates']) || (time() - (int) ($fx['fetched'] ?? 0)) > 3 * DAY_IN_SECONDS) {
            $fresh = self::refresh();
            if ($fresh) {
                return $fresh;
            }
        }
        return is_array($fx) ? $fx : ['date' => '', 'fetched' => 0, 'rates' => []];
    }

    /** Fetches today's ECB rates and stores them as units per 1 USD. */
    public static function refresh(): ?array
    {
        $res = wp_remote_get(self::ECB, ['timeout' => 10]);
        if (is_wp_error($res) || wp_remote_retrieve_response_code($res) !== 200) {
            return null;
        }
        $xml = wp_remote_retrieve_body($res);
        if (!preg_match("/time=['\"](\d{4}-\d{2}-\d{2})['\"]/", $xml, $d)) {
            return null;
        }
        preg_match_all("/currency=['\"]([A-Z]{3})['\"]\s+rate=['\"]([0-9.]+)['\"]/", $xml, $m, PREG_SET_ORDER);
        $per_eur = ['EUR' => 1.0];
        foreach ($m as $x) {
            $per_eur[$x[1]] = (float) $x[2];
        }
        if (empty($per_eur['USD'])) {
            return null;
        }
        $rates = [];
        foreach ($per_eur as $c => $v) {
            if ($c !== 'USD' && $v > 0) {
                $rates[$c] = round($v / $per_eur['USD'], 6);
            }
        }
        $fx = ['date' => $d[1], 'fetched' => time(), 'rates' => $rates, 'source' => 'European Central Bank'];
        update_option('bleusim_fx', $fx, false);
        return $fx;
    }

    /** USD converted with markup, rounded up to the next .99 (16.20 -> 16.99, 16.99 -> 16.99). */
    public static function convert(float $usd, string $cur): ?float
    {
        $c = self::all()[strtoupper($cur)] ?? null;
        $rate = self::rate($cur);
        if (!$c || !$rate) {
            return null;
        }
        $x = round($usd * $rate * (1 + ((float) ($c['markup'] ?? 0)) / 100), 4);
        if (self::decimals($cur) === 0) {
            return (float) (ceil($x / 10) * 10); // yen: up to the next 10 (¥1,234 -> ¥1,240)
        }
        $p = floor($x) + 0.99;
        if ($p + 1e-9 < $x) {
            $p += 1;
        }
        return round($p, 2);
    }

    /** Decimals of a currency (Stripe "zero-decimal" currencies such as JPY have none). */
    public static function decimals(string $cur): int
    {
        return in_array(strtoupper($cur), ['JPY', 'KRW', 'VND', 'CLP', 'ISK', 'UGX', 'XAF', 'XOF', 'PYG', 'RWF', 'BIF', 'DJF', 'GNF', 'KMF', 'MGA', 'VUV', 'XPF'], true) ? 0 : 2;
    }

    /** Smallest unit per major unit, for Stripe amounts: 100 (cents), or 1 for yen. */
    public static function minor(string $cur): int
    {
        return self::decimals($cur) === 0 ? 1 : 100;
    }

    public static function fixed_price(WC_Product $p, string $cur): ?float
    {
        $v = (string) $p->get_meta('_bleusim_price_' . strtolower($cur));
        return ($v !== '' && is_numeric($v) && (float) $v > 0) ? round((float) $v, 2) : null;
    }

    /**
     * The price of $p in $cur. Returns [price, currency actually used, how]. When a fixed-price currency has no
     * price for this plan and its fallback is 'usd', the plan is sold in USD (currency 'USD', how 'usd_fallback').
     * @return array{0:float,1:string,2:string}
     */
    public static function price(WC_Product $p, string $cur): array
    {
        $cur = strtoupper($cur);
        $usd = (float) $p->get_price();
        $c = self::all()[$cur] ?? null;
        if (!$c || $cur === 'USD') {
            return [$usd, 'USD', 'base'];
        }
        if ($c['mode'] === 'fixed') {
            $f = self::fixed_price($p, $cur);
            if ($f !== null) {
                return [$f, $cur, 'fixed'];
            }
            if (($c['fallback'] ?? 'usd') !== 'convert') {
                return [$usd, 'USD', 'usd_fallback'];
            }
        }
        $v = self::convert($usd, $cur);
        return $v === null ? [$usd, 'USD', 'usd_fallback'] : [$v, $cur, 'convert'];
    }

    /** Suggested currency for a country code (ISO 3166-1 alpha-2). */
    public static function for_country(string $cc): string
    {
        $cc = strtoupper($cc);
        $euro = ['AT', 'BE', 'HR', 'CY', 'EE', 'FI', 'FR', 'DE', 'GR', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PT', 'SK', 'SI', 'ES',
            'AD', 'MC', 'SM', 'VA', 'ME', 'XK', 'GP', 'MQ', 'GF', 'RE', 'YT', 'PM', 'BL', 'MF'];
        $map = ['AU' => 'AUD', 'GB' => 'GBP', 'GG' => 'GBP', 'JE' => 'GBP', 'IM' => 'GBP', 'CA' => 'CAD', 'CH' => 'CHF', 'LI' => 'CHF',
            'SE' => 'SEK', 'JP' => 'JPY', 'MX' => 'MXN'];
        $cur = in_array($cc, $euro, true) ? 'EUR' : ($map[$cc] ?? 'USD');
        return self::supported($cur) ? $cur : 'USD';
    }

    /* ---------------------------------------------------------------- margin */

    /**
     * After payment and delivery: what the customer paid (order currency), what Stripe pays us in USD (net of fees and
     * conversion, from the charge's balance transaction), the supplier cost in USD and the margin in USD.
     */
    public static function record_margin($order_id, $attempt = 1): void
    {
        $o = wc_get_order((int) $order_id);
        if (!$o || !$o->is_paid() || $o->get_meta('_bleusim_margin_usd') !== '') {
            return;
        }
        $cost = 0.0; $missing = false;
        foreach ($o->get_items() as $item) {
            $c = $item->get_meta('_bleusim_supplier_cost_usd');
            if ($c === '' || $c === null) { $missing = true; } else { $cost += (float) $c; }
        }
        $net = null; $fee = null;
        try {
            $ch = BleuSIM_Stripe::get_charge_balance((string) $o->get_transaction_id());
            $bt = $ch['balance_transaction'] ?? null;
            if (is_array($bt) && strtolower((string) ($bt['currency'] ?? '')) === 'usd') {
                $net = ((int) $bt['net']) / 100;
                $fee = ((int) $bt['fee']) / 100;
            }
        } catch (Throwable $e) {
            // credits-only order, mock mode or Stripe unreachable
        }
        if (($missing || $net === null) && $attempt < 3 && (float) $o->get_total() > 0) {
            as_schedule_single_action(time() + HOUR_IN_SECONDS, 'bleusim_record_margin', [$o->get_id(), $attempt + 1], 'bleusim');
            return;
        }
        $o->update_meta_data('_bleusim_paid', $o->get_currency() . ' ' . wc_format_decimal($o->get_total(), 2));
        if ($net !== null) {
            $o->update_meta_data('_bleusim_net_usd', (string) $net);
            $o->update_meta_data('_bleusim_stripe_fee_usd', (string) $fee);
        }
        $o->update_meta_data('_bleusim_cost_usd', (string) round($cost, 2));
        $margin = $net !== null ? round($net - $cost, 2) : null;
        $o->update_meta_data('_bleusim_margin_usd', $margin === null ? 'unknown' : (string) $margin);
        $o->save();
        $o->add_order_note(sprintf('BleuSIM margin: paid %s %s · Stripe net %s · supplier cost US$%s · margin %s.',
            $o->get_currency(), wc_format_decimal($o->get_total(), 2),
            $net === null ? 'unknown' : 'US$' . number_format($net, 2), number_format($cost, 2),
            $margin === null ? 'unknown' : 'US$' . number_format($margin, 2)));
    }

    /* ---------------------------------------------------------------- REST */

    public static function routes(): void
    {
        register_rest_route('bleusim/v1', '/web/currency', ['methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => [self::class, 'rest_currency']]);
        register_rest_route('bleusim/v1', '/web/geo', ['methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => [self::class, 'rest_geo']]);
    }

    /**
     * Everything the website and the apps need to show prices in any currency: the currencies, today's rates and the
     * typed (fixed) prices by plan SKU. The browser computes converted prices with the same rule as convert(); the
     * checkout always recomputes on the server.
     */
    public static function rest_currency()
    {
        $fx = self::fx();
        $out = [];
        foreach (self::all() as $code => $c) {
            $row = ['code' => $code, 'symbol' => $c['symbol'], 'name' => $c['name'], 'mode' => $c['mode'],
                'markup' => (float) ($c['markup'] ?? 0), 'fallback' => $c['fallback'] ?? 'usd', 'rate' => self::rate($code), 'decimals' => self::decimals($code)];
            if ($c['mode'] === 'fixed') {
                $row['prices'] = self::fixed_map($code);
            }
            $out[] = $row;
        }
        $res = new WP_REST_Response(['base' => 'USD', 'date' => $fx['date'] ?? '', 'currencies' => $out]);
        $res->header('Cache-Control', 'public, max-age=900');
        return $res;
    }

    /** @return array<string, float> SKU (lower case) => typed price */
    private static function fixed_map(string $cur): array
    {
        $key = 'bleusim_fixed_' . strtolower($cur);
        $map = get_transient($key);
        if (is_array($map)) {
            return $map;
        }
        global $wpdb;
        $meta = '_bleusim_price_' . strtolower($cur);
        $rows = $wpdb->get_results($wpdb->prepare(
            "SELECT s.meta_value AS sku, m.meta_value AS price FROM {$wpdb->postmeta} m
             JOIN {$wpdb->postmeta} s ON s.post_id = m.post_id AND s.meta_key = '_sku'
             JOIN {$wpdb->posts} p ON p.ID = m.post_id AND p.post_status = 'publish'
             WHERE m.meta_key = %s AND m.meta_value <> ''", $meta));
        $map = [];
        foreach ($rows as $r) {
            if (is_numeric($r->price) && (float) $r->price > 0) {
                $map[strtolower((string) $r->sku)] = round((float) $r->price, 2);
            }
        }
        set_transient($key, $map, 10 * MINUTE_IN_SECONDS);
        return $map;
    }

    public static function forget_fixed_cache(): void
    {
        foreach (array_keys(self::all()) as $c) {
            delete_transient('bleusim_fixed_' . strtolower($c));
        }
    }

    /** The visitor's country from their IP address (WooCommerce geolocation), and the currency it suggests. Never cached. */
    public static function rest_geo()
    {
        $ip = WC_Geolocation::get_ip_address();
        $g = WC_Geolocation::geolocate_ip($ip, true, true);
        $cc = strtoupper((string) ($g['country'] ?? ''));
        $res = new WP_REST_Response(['country' => $cc, 'currency' => $cc !== '' ? self::for_country($cc) : 'USD']);
        $res->header('Cache-Control', 'private, no-store');
        return $res;
    }

    /* ---------------------------------------------------------------- admin */

    public static function fields(): void
    {
        foreach (self::all() as $code => $c) {
            if ($c['mode'] !== 'fixed') {
                continue;
            }
            woocommerce_wp_text_input([
                'id' => '_bleusim_price_' . strtolower($code),
                'label' => sprintf('Price in %s (%s)', $code, $c['symbol']),
                'data_type' => 'price',
                'desc_tip' => true,
                'description' => 'Fixed price shown and charged in this currency. Leave empty to use the automatic rule.',
            ]);
        }
    }

    public static function save_fields(WC_Product $p): void
    {
        foreach (self::all() as $code => $c) {
            $k = '_bleusim_price_' . strtolower($code);
            if ($c['mode'] === 'fixed' && isset($_POST[$k])) {
                $v = wc_format_decimal(wp_unslash((string) $_POST[$k]));
                $p->update_meta_data($k, $v === '' ? '' : (string) round((float) $v, 2));
            }
        }
        self::forget_fixed_cache();
    }

    /**
     * CSV import: columns sku and price_<cur> (e.g. price_aud). Empty cell = remove the fixed price.
     * Used by: wp eval 'print_r(BleuSIM_Currency::import_csv("/path/file.csv"));'
     */
    public static function import_csv(string $file): array
    {
        $h = fopen($file, 'r');
        if (!$h) {
            return ['error' => 'cannot open file'];
        }
        $head = array_map(static fn($x) => strtolower(trim((string) $x, " \xEF\xBB\xBF")), (array) fgetcsv($h));
        $skuCol = array_search('sku', $head, true);
        $done = 0; $cleared = 0; $unknown = [];
        while (($row = fgetcsv($h)) !== false) {
            $sku = trim((string) ($row[$skuCol] ?? ''));
            $id = $sku !== '' ? wc_get_product_id_by_sku($sku) : 0;
            if (!$id) {
                if ($sku !== '') { $unknown[] = $sku; }
                continue;
            }
            $p = wc_get_product($id);
            foreach ($head as $i => $col) {
                if (preg_match('/^price_([a-z]{3})$/', $col, $m) && $m[1] !== 'usd') {
                    $v = trim(str_replace(',', '.', (string) ($row[$i] ?? '')));
                    if ($v === '') {
                        $p->update_meta_data('_bleusim_price_' . $m[1], '');
                        $cleared++;
                    } elseif (is_numeric($v) && (float) $v > 0) {
                        $p->update_meta_data('_bleusim_price_' . $m[1], (string) round((float) $v, 2));
                        $done++;
                    }
                }
            }
            $p->save();
        }
        fclose($h);
        self::forget_fixed_cache();
        return ['set' => $done, 'cleared' => $cleared, 'unknown_skus' => $unknown];
    }
}
