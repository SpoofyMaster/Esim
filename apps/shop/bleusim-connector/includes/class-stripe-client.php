<?php
/**
 * Minimal Stripe API client for the bleusim.com payment page.
 *
 * The keys are the ones the official "WooCommerce Stripe Payment Gateway" stores when the owner clicks
 * "Connect with Stripe" (option woocommerce_stripe_settings): nothing is copied, typed or kept elsewhere.
 * The gateway's test mode switch decides which pair is used.
 *
 * BLEUSIM_STRIPE_MOCK (wp-config, local tests only): no call to Stripe, payments succeed on confirm.
 */
defined('ABSPATH') || exit;

class BleuSIM_Stripe_Error extends RuntimeException
{
}

class BleuSIM_Stripe
{
    public static function mock(): bool
    {
        return defined('BLEUSIM_STRIPE_MOCK') && BLEUSIM_STRIPE_MOCK;
    }

    private static function settings(): array
    {
        $s = get_option('woocommerce_stripe_settings', []);
        return is_array($s) ? $s : [];
    }

    public static function test_mode(): bool
    {
        return (self::settings()['testmode'] ?? 'no') === 'yes';
    }

    public static function publishable_key(): string
    {
        $s = self::settings();
        return (string) (self::test_mode() ? ($s['test_publishable_key'] ?? '') : ($s['publishable_key'] ?? ''));
    }

    private static function secret_key(): string
    {
        $s = self::settings();
        return (string) (self::test_mode() ? ($s['test_secret_key'] ?? '') : ($s['secret_key'] ?? ''));
    }

    public static function ready(): bool
    {
        return self::mock() || (self::publishable_key() !== '' && self::secret_key() !== '');
    }

    /** @return array<string, mixed> */
    public static function create_intent(WC_Order $order): array
    {
        $amount = (int) round((float) $order->get_total() * BleuSIM_Currency::minor($order->get_currency()));
        if (self::mock()) {
            return ['id' => 'pi_mock_' . $order->get_id(), 'client_secret' => 'pi_mock_' . $order->get_id() . '_secret_mock', 'amount' => $amount, 'status' => 'requires_payment_method'];
        }
        return self::call('POST', '/v1/payment_intents', [
            'amount' => $amount,
            'currency' => strtolower($order->get_currency()),
            'automatic_payment_methods' => ['enabled' => 'true'],
            'description' => 'BleuSIM order #' . $order->get_order_number(),
            'metadata' => ['order_id' => (string) $order->get_id(), 'site_url' => home_url(), 'source' => 'bleusim-web'],
        ], 'bleusim-pi-' . $order->get_id() . '-' . $amount);
    }

    /** @return array<string, mixed> */
    public static function get_intent(string $id): array
    {
        if (self::mock()) {
            $order = wc_get_order((int) substr($id, strlen('pi_mock_')));
            $done = $order && $order->get_meta('_bleusim_mock_paid') === 'yes';
            return ['id' => $id, 'client_secret' => $id . '_secret_mock', 'status' => $done ? 'succeeded' : 'requires_payment_method', 'amount' => $order ? (int) round((float) $order->get_total() * BleuSIM_Currency::minor($order->get_currency())) : 0,
                'currency' => $order ? strtolower($order->get_currency()) : 'usd', 'metadata' => ['order_id' => $order ? (string) $order->get_id() : ''], 'latest_charge' => 'ch_mock_' . substr($id, 8)];
        }
        if (!preg_match('/^pi_[A-Za-z0-9]+$/', $id)) {
            throw new BleuSIM_Stripe_Error('bad intent id');
        }
        return self::call('GET', '/v1/payment_intents/' . $id, null, null);
    }

    /** A charge with its balance transaction (what Stripe actually pays out, in USD, after fees and conversion). */
    public static function get_charge_balance(string $id): array
    {
        if (!preg_match('/^ch_[A-Za-z0-9]+$/', $id) || self::mock()) {
            throw new BleuSIM_Stripe_Error('no real charge');
        }
        return self::call('GET', '/v1/charges/' . $id . '?expand%5B%5D=balance_transaction', null, null);
    }

    /** Lets Apple Pay / Google Pay appear on bleusim.com (Stripe "payment method domains"). */
    public static function register_domain(string $domain): array
    {
        return self::call('POST', '/v1/payment_method_domains', ['domain_name' => $domain], null);
    }

    private static function call(string $method, string $path, ?array $form, ?string $idem): array
    {
        $key = self::secret_key();
        if ($key === '') {
            throw new BleuSIM_Stripe_Error('Stripe is not connected yet.');
        }
        $headers = ['Authorization' => 'Bearer ' . $key];
        if ($idem) {
            $headers['Idempotency-Key'] = $idem;
        }
        $args = ['method' => $method, 'timeout' => 25, 'headers' => $headers];
        if ($form !== null) {
            $args['body'] = http_build_query($form, '', '&');
        }
        $res = wp_remote_request('https://api.stripe.com' . $path, $args);
        if (is_wp_error($res)) {
            throw new BleuSIM_Stripe_Error('Stripe unreachable: ' . $res->get_error_message());
        }
        $json = json_decode((string) wp_remote_retrieve_body($res), true);
        if (!is_array($json) || isset($json['error'])) {
            $msg = is_array($json) ? (string) ($json['error']['message'] ?? 'unknown error') : 'bad response';
            throw new BleuSIM_Stripe_Error('Stripe: ' . $msg);
        }
        return $json;
    }
}
