<?php
/**
 * Contact form on bleusim.com/support: customers write to BleuSIM without leaving the website.
 *
 *   POST /wp-json/bleusim/v1/web/contact   (multipart/form-data)
 *        name, email, subject, message, lang, optional file (pdf, doc, docx, jpg, png, webp; 5 MB max),
 *        website = honeypot (must stay empty)
 *
 * The message goes by email to BLEUSIM_SUPPORT_EMAIL (else BLEUSIM_ALERT_EMAIL, else contact@bleusim.com) with
 * the customer's address in the subject and text (plus a ready-made reply link), so support answers from their inbox. Nothing is stored in the database;
 * an uploaded file is attached to the email and deleted straight after. Limited to 5 messages per hour per IP.
 */
defined('ABSPATH') || exit;

class BleuSIM_Contact
{
    private const NS = 'bleusim/v1';
    public const SUBJECTS = ['order', 'install', 'topup', 'refund', 'account', 'other'];
    private const SUBJECT_LABELS = [
        'order' => 'My order',
        'install' => 'Installing my eSIM',
        'topup' => 'Top-up or data',
        'refund' => 'Refund',
        'account' => 'My account',
        'other' => 'Something else',
    ];
    private const MAX_BYTES = 5 * 1024 * 1024;
    private const EXT = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'webp'];
    private const PER_HOUR = 5;

    public static function init(): void
    {
        add_action('rest_api_init', static function () {
            register_rest_route(self::NS, '/web/contact', ['methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => [self::class, 'submit']]);
        });
    }

    private static function err(string $code, string $message, int $status = 400): WP_Error
    {
        return new WP_Error($code, $message, ['status' => $status]);
    }

    /** One line, no control characters (keeps headers and the subject line safe). */
    private static function line(string $s, int $max): string
    {
        $s = trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $s) ?? '');
        return function_exists('mb_substr') ? mb_substr($s, 0, $max) : substr($s, 0, $max);
    }

    public static function submit(WP_REST_Request $req)
    {
        // Bots fill every field; people never see this one. Pretend it worked.
        if (trim((string) $req->get_param('website')) !== '') {
            return ['ok' => true];
        }

        $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
        $rate_key = 'bleusim_contact_' . md5($ip . wp_salt('nonce'));
        $count = (int) get_transient($rate_key);
        if ($count >= self::PER_HOUR) {
            return self::err('rate_limited', 'Too many messages. Please try again later or email contact@bleusim.com.', 429);
        }

        $name = self::line((string) $req->get_param('name'), 100);
        $email = sanitize_email((string) $req->get_param('email'));
        $subject = (string) $req->get_param('subject');
        $message = trim(str_replace("\r\n", "\n", (string) $req->get_param('message')));
        $lang = self::line((string) $req->get_param('lang'), 5);

        if ($name === '') return self::err('name', 'Please enter your name.');
        if ($email === '' || !is_email($email)) return self::err('email', 'Please enter a valid email address.');
        if (!in_array($subject, self::SUBJECTS, true)) return self::err('subject', 'Please choose a subject.');
        $len = function_exists('mb_strlen') ? mb_strlen($message) : strlen($message);
        if ($len < 10 || $len > 5000) return self::err('message', 'Please write a message of 10 to 5,000 characters.');

        $attachments = [];
        $files = $req->get_file_params();
        $file = $files['file'] ?? null;
        if (is_array($file) && ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            if (($file['error'] ?? 1) !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
                return self::err('file', 'The file could not be uploaded.');
            }
            if ((int) $file['size'] > self::MAX_BYTES) {
                return self::err('file', 'The file is larger than 5 MB.');
            }
            $orig = sanitize_file_name((string) $file['name']);
            $check = wp_check_filetype_and_ext($file['tmp_name'], $orig);
            $ext = strtolower((string) ($check['ext'] ?: ''));
            if ($ext === '' || !in_array($ext, self::EXT, true)) {
                return self::err('file', 'Allowed files: PDF, DOC, DOCX, JPG, PNG, WEBP.');
            }
            $dir = trailingslashit(get_temp_dir()) . 'bleusim-contact-' . wp_generate_password(12, false);
            if (!wp_mkdir_p($dir)) return self::err('file', 'The file could not be uploaded.', 500);
            $dest = $dir . '/' . ($check['proper_filename'] ?: $orig);
            if (!move_uploaded_file($file['tmp_name'], $dest)) return self::err('file', 'The file could not be uploaded.', 500);
            $attachments[] = $dest;
        }

        $to = defined('BLEUSIM_SUPPORT_EMAIL') ? BLEUSIM_SUPPORT_EMAIL : (defined('BLEUSIM_ALERT_EMAIL') ? BLEUSIM_ALERT_EMAIL : 'contact@bleusim.com');
        $topic = self::SUBJECT_LABELS[$subject];
        // The customer's address goes in the subject and text, not in a Reply-To header: the mail host silently
        // drops messages from contact@bleusim.com whose Reply-To is an outside address such as Gmail (tested 10 Dec 2026).
        // A mailto link with the subject filled in gives support a one-click reply instead.
        $mail_subject = sprintf('[BleuSIM support] %s: %s (%s)', $topic, $name, $email);
        $reply = 'mailto:' . $email . '?subject=' . rawurlencode('Re: ' . $topic . ' - BleuSIM');
        $body = implode("\n", [
            'New message from the contact form on bleusim.com/support.',
            '',
            'Name: ' . $name,
            'Email: ' . $email,
            'Subject: ' . $topic,
            'Language: ' . ($lang ?: 'en'),
            'File: ' . ($attachments ? basename($attachments[0]) : 'none'),
            '',
            $message,
            '',
            '— To answer, write to ' . $email . ' or open: ' . $reply,
        ]);
        $headers = ['From: BleuSIM Support <' . $to . '>'];
        $sender = static function ($m) use ($to) { $m->Sender = $to; };
        add_action('phpmailer_init', $sender);
        $sent = wp_mail($to, $mail_subject, $body, $headers, $attachments);
        remove_action('phpmailer_init', $sender);

        foreach ($attachments as $path) {
            @unlink($path);
            @rmdir(dirname($path));
        }

        if (!$sent) {
            return self::err('send_failed', 'Your message could not be sent. Please email contact@bleusim.com.', 502);
        }
        set_transient($rate_key, $count + 1, HOUR_IN_SECONDS);
        return ['ok' => true];
    }
}
