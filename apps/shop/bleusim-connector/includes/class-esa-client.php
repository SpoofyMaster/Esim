<?php
/**
 * eSIM Access API client (https://docs.esimaccess.com, API v1).
 * Every request is signed: HMAC-SHA256(SecretKey, Timestamp + RequestID + AccessCode + Body), hex, sent with
 * RT-AccessCode, RT-Timestamp (ms), RT-RequestID and RT-Signature. Money is in 1/10,000 USD (10000 = $1.00).
 */

defined('ABSPATH') || exit;

class BleuSIM_ESA_Error extends RuntimeException
{
    public string $esaCode;

    public function __construct(string $message, string $esaCode = '')
    {
        parent::__construct($message);
        $this->esaCode = $esaCode;
    }

    /** Profiles not allocated yet: ask again a little later. */
    public function isPending(): bool
    {
        return $this->esaCode === '200010';
    }

    public function isInsufficientBalance(): bool
    {
        return $this->esaCode === '200007';
    }
}

class BleuSIM_ESA_Client
{
    private const HOST = 'https://api.esimaccess.com';

    public static function configured(): bool
    {
        return self::mock() || (defined('BLEUSIM_ESA_ACCESS_CODE') && BLEUSIM_ESA_ACCESS_CODE && defined('BLEUSIM_ESA_SECRET_KEY') && BLEUSIM_ESA_SECRET_KEY);
    }

    /** Set while handling an order paid in Stripe TEST mode: such orders never buy a real eSIM. */
    public static bool $sandbox = false;

    public static function mock(): bool
    {
        return self::$sandbox || (defined('BLEUSIM_ESA_MOCK') && BLEUSIM_ESA_MOCK);
    }

    /**
     * Orders eSIMs. $transactionId must be stable for the order line: eSIM Access treats a repeated transactionId as the
     * same request, so a retry never buys twice.
     * @param array<int, array{packageCode: string, count: int, periodNum?: int}> $packages
     * @return string orderNo
     */
    public static function order(string $transactionId, array $packages): string
    {
        if (self::mock()) {
            return BleuSIM_ESA_Mock::order($transactionId, $packages);
        }
        $obj = self::call('/api/v1/open/esim/order', ['transactionId' => $transactionId, 'packageInfoList' => $packages]);
        if (empty($obj['orderNo'])) {
            throw new BleuSIM_ESA_Error('eSIM Access returned no orderNo');
        }
        return (string) $obj['orderNo'];
    }

    /** Profiles of an order; throws a pending error (200010) while they are being allocated. @return array<int, array> */
    public static function profiles(string $orderNo): array
    {
        if (self::mock()) {
            return BleuSIM_ESA_Mock::profiles($orderNo);
        }
        $obj = self::call('/api/v1/open/esim/query', ['orderNo' => $orderNo, 'iccid' => '', 'pager' => ['pageNum' => 1, 'pageSize' => 50]]);
        return is_array($obj['esimList'] ?? null) ? $obj['esimList'] : [];
    }

    /** Cancels an unused profile; its price goes back to the prepaid balance. */
    public static function cancel(string $esimTranNo): void
    {
        if (self::mock()) {
            return;
        }
        self::call('/api/v1/open/esim/cancel', ['esimTranNo' => $esimTranNo]);
    }

    /** Our purchase price of a package in USD (per day for daily plans), or null if unknown. Best effort, cached 1 day. */
    public static function package_cost_usd(string $slug): ?float
    {
        if (self::mock()) {
            return 1.0;
        }
        $key = 'bleusim_esa_cost_' . md5($slug);
        $cached = get_transient($key);
        if ($cached !== false) {
            return (float) $cached;
        }
        try {
            $obj = self::call('/api/v1/open/package/list', ['locationCode' => '', 'type' => 'BASE', 'slug' => $slug, 'packageCode' => '', 'iccid' => '']);
        } catch (Throwable $e) {
            return null;
        }
        $price = $obj['packageList'][0]['price'] ?? null;
        if ($price === null) {
            return null;
        }
        $usd = ((int) $price) / 10000;
        set_transient($key, $usd, DAY_IN_SECONDS);
        return $usd;
    }

    /** Prepaid balance in USD. */
    public static function balanceUsd(): float
    {
        if (self::mock()) {
            return 500.0;
        }
        $obj = self::call('/api/v1/open/balance/query', null);
        return ((int) ($obj['balance'] ?? 0)) / 10000;
    }

    /** @return array<string, mixed> the "obj" of a successful response */
    private static function call(string $path, ?array $payload): array
    {
        if (!self::configured()) {
            throw new BleuSIM_ESA_Error('eSIM Access keys are not configured');
        }
        $body = $payload === null ? '' : wp_json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $timestamp = (string) (int) floor(microtime(true) * 1000);
        $requestId = wp_generate_uuid4();
        $signature = hash_hmac('sha256', $timestamp . $requestId . BLEUSIM_ESA_ACCESS_CODE . $body, BLEUSIM_ESA_SECRET_KEY);
        $res = wp_remote_post(self::HOST . $path, [
            'timeout' => 30,
            'headers' => [
                'Content-Type' => 'application/json',
                'RT-AccessCode' => BLEUSIM_ESA_ACCESS_CODE,
                'RT-Timestamp' => $timestamp,
                'RT-RequestID' => $requestId,
                'RT-Signature' => $signature,
            ],
            'body' => $body,
        ]);
        if (is_wp_error($res)) {
            throw new BleuSIM_ESA_Error('eSIM Access unreachable: ' . $res->get_error_message());
        }
        $json = json_decode((string) wp_remote_retrieve_body($res), true);
        if (!is_array($json)) {
            throw new BleuSIM_ESA_Error('eSIM Access: unreadable response (HTTP ' . wp_remote_retrieve_response_code($res) . ')');
        }
        $ok = $json['success'] === true || $json['success'] === 'true';
        if (!$ok) {
            $code = (string) ($json['errorCode'] ?? '');
            throw new BleuSIM_ESA_Error('eSIM Access error ' . $code . ': ' . ($json['errorMsg'] ?? $json['errorMessage'] ?? ''), $code);
        }
        return is_array($json['obj'] ?? null) ? $json['obj'] : [];
    }
}

/** Fake supplier for local tests (BLEUSIM_ESA_MOCK): profiles appear on the second query, like the real async API. */
class BleuSIM_ESA_Mock
{
    public static function order(string $transactionId, array $packages): string
    {
        $all = get_option('bleusim_esa_mock', []);
        foreach ($all as $no => $o) {
            if ($o['tx'] === $transactionId) {
                return $no; // same transactionId = same order, as documented
            }
        }
        if (get_option('bleusim_esa_mock_fail')) {
            throw new BleuSIM_ESA_Error('Insufficient account balance', '200007');
        }
        $no = 'MOCK' . gmdate('ymdHis') . wp_rand(100, 999);
        $count = 0;
        foreach ($packages as $p) {
            $count += (int) $p['count'];
        }
        $all[$no] = ['tx' => $transactionId, 'count' => $count, 'queries' => 0, 'packages' => $packages];
        update_option('bleusim_esa_mock', $all, false);
        return $no;
    }

    public static function profiles(string $orderNo): array
    {
        $all = get_option('bleusim_esa_mock', []);
        if (!isset($all[$orderNo])) {
            throw new BleuSIM_ESA_Error('The orderNo does not exist.', '310272');
        }
        $all[$orderNo]['queries']++;
        update_option('bleusim_esa_mock', $all, false);
        if ($all[$orderNo]['queries'] < 2) {
            throw new BleuSIM_ESA_Error('Profile is being downloaded for the order.', '200010');
        }
        $list = [];
        for ($i = 0; $i < $all[$orderNo]['count']; $i++) {
            $iccid = '8999' . substr(preg_replace('/\D/', '', $orderNo) . str_repeat('0', 20), 0, 14) . $i;
            $list[] = [
                'esimTranNo' => 'T' . $orderNo . $i,
                'orderNo' => $orderNo,
                'iccid' => $iccid,
                'ac' => 'LPA:1$rsp.example.test$MOCK' . strtoupper(substr(md5($orderNo . $i), 0, 24)),
                'qrCodeUrl' => '',
                'smdpStatus' => 'RELEASED',
                'esimStatus' => 'GOT_RESOURCE',
            ];
        }
        return $list;
    }
}
