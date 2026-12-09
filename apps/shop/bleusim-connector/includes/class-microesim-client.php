<?php
/**
 * MicroEsim, the backup supplier. Its API documentation and keys are not available yet, so this adapter reports
 * "not configured" and the order goes to manual delivery with an alert. When the documentation arrives, implement
 * order() here and add each product's MicroEsim code (product meta _bleusim_microesim_code).
 */

defined('ABSPATH') || exit;

class BleuSIM_MicroEsim_Client
{
    public static function configured(): bool
    {
        return false;
    }

    /**
     * @return array<int, array{iccid: string, ac: string, ref: string}>
     * @throws RuntimeException always, until the API is wired in
     */
    public static function order(string $transactionId, string $code, int $count): array
    {
        throw new RuntimeException('MicroEsim is not configured');
    }
}
