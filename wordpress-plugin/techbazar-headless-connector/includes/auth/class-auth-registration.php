<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Customer Registration Service
// ==========================================

final class TBHC_Auth_Registration {

    public const CLIENT_IP_HEADER =
        'X-TechBazar-Client-IP';

    public const PENDING_META =
        '_tbhc_registration_pending';

    // ======================================
    // Registration Readiness
    // ======================================

    public static function ready(): bool {

        return TBHC_Auth_Config::registration_enabled() &&
            TBHC_Auth_Config::terms_version() !== '' &&
            TBHC_Auth_Rate_Limit::ready() &&
            TBHC_Auth_Database::ready() &&
            TBHC_Auth_Recovery::verification_ready() &&
            function_exists('wc_create_new_customer');
    }

    // ======================================
    // Validate Customer Name
    // ======================================

    private static function valid_name(
        mixed $value
    ): ?string {

        if (!is_string($value)) {
            return null;
        }

        $value = trim($value);

        if (
            $value === '' ||
            strlen($value) > 400 ||
            preg_match('/[\x00-\x1F\x7F]/', $value) === 1
        ) {
            return null;
        }

        $length = self::utf16_length($value);

        if ($length === null || $length > 100) {
            return null;
        }

        $clean = sanitize_text_field($value);

        return $clean === $value
            ? $clean
            : null;
    }

    // ======================================
    // Count UTF-16 Code Units
    // ======================================

    private static function utf16_length(
        string $value
    ): ?int {

        $count = preg_match_all(
            '/./us',
            $value,
            $characters
        );

        if ($count === false) {
            return null;
        }

        $length = 0;

        foreach ($characters[0] as $character) {

            $length += strlen($character) === 4
                ? 2
                : 1;
        }

        return $length;
    }

    // ======================================
    // Validate Registration Input
    // ======================================

    private static function validate(
        array $input
    ): array|WP_Error {

        if (
            !TBHC_Auth_Security::allowed_fields(
                $input,
                [
                    'firstName',
                    'lastName',
                    'email',
                    'password',
                    'acceptTerms',
                ]
            )
        ) {
            return self::invalid_input();
        }

        $first_name = self::valid_name(
            $input['firstName'] ?? null
        );

        $last_name = self::valid_name(
            $input['lastName'] ?? null
        );

        $email = $input['email'] ?? null;

        $password = $input['password'] ?? null;

        if (
            $first_name === null ||
            $last_name === null ||
            !is_string($email) ||
            !is_string($password) ||
            ($input['acceptTerms'] ?? false) !== true
        ) {
            return self::invalid_input();
        }

        $email = strtolower(trim($email));

        if (
            strlen($email) > 254 ||
            !is_email($email) ||
            sanitize_email($email) !== $email
        ) {
            return self::invalid_input();
        }

        $password_length =
            self::utf16_length($password);

        if (
            $password_length === null ||
            $password_length <
                TBHC_Auth_Config::MINIMUM_PASSWORD_LENGTH ||
            $password_length >
                TBHC_Auth_Config::MAXIMUM_PASSWORD_LENGTH ||
            str_contains($password, "\0") ||
            trim($password) !== $password
        ) {
            return self::invalid_input();
        }

        return [
            'firstName' => $first_name,
            'lastName' => $last_name,
            'email' => $email,
            'password' => $password,
        ];
    }

    // ======================================
    // Resolve Trusted Client IP
    // ======================================

    private static function client_ip(
        WP_REST_Request $request
    ): ?string {

        $ip = $request->get_header(
            self::CLIENT_IP_HEADER
        );

        if (
            !is_string($ip) ||
            filter_var(
                $ip,
                FILTER_VALIDATE_IP
            ) === false
        ) {
            return null;
        }

        $packed = inet_pton($ip);

        if ($packed === false) {
            return null;
        }

        // Normalize IPv4-mapped IPv6 addresses.

        if (
            strlen($packed) === 16 &&
            substr($packed, 0, 12) ===
                str_repeat("\0", 10) . "\xff\xff"
        ) {
            $packed = substr($packed, 12);
        }

        $normalized = inet_ntop($packed);

        return is_string($normalized)
            ? $normalized
            : null;
    }

    // ======================================
    // Apply Registration Rate Limits
    // ======================================

    private static function rate_limit(
        string $ip,
        string $email
    ): bool|WP_Error {

        $ip_result = TBHC_Auth_Rate_Limit::consume(
            'registration_ip',
            $ip,
            TBHC_Auth_Config::REGISTRATION_IP_LIMIT,
            TBHC_Auth_Config::REGISTRATION_WINDOW_SECONDS
        );

        if (is_wp_error($ip_result)) {
            return $ip_result;
        }

        return TBHC_Auth_Rate_Limit::consume(
            'registration_email',
            $email,
            TBHC_Auth_Config::REGISTRATION_EMAIL_LIMIT,
            TBHC_Auth_Config::REGISTRATION_WINDOW_SECONDS
        );
    }

    // ======================================
    // Generic Registration Response
    // ======================================

    private static function accepted():
        WP_REST_Response {

        return TBHC_Auth_Response::json(
            [
                'accepted' => true,

                'verificationRequired' => true,
            ],
            202
        );
    }

    // ======================================
    // Register Customer
    // ======================================

    public static function register(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        if (!self::ready()) {
            return self::unavailable();
        }

        $body = TBHC_Auth_Security::read_json(
            $request
        );

        if (is_wp_error($body)) {
            return $body;
        }

        $input = self::validate($body);

        if (is_wp_error($input)) {
            return $input;
        }

        $ip = self::client_ip($request);

        if ($ip === null) {
            return self::unavailable();
        }

        $email = $input['email'];

        $rate_limit = self::rate_limit(
            $ip,
            $email
        );

        if (is_wp_error($rate_limit)) {
            return $rate_limit;
        }

        global $wpdb;

        // Serialize registration requests for
        // the same email across this service.

        $lock_name = hash_hmac(
            'sha256',
            DB_NAME . ':' .
                $wpdb->prefix . ':' .
                'registration:' . $email,
            wp_salt('auth')
        );

        $locked = $wpdb->get_var(
            $wpdb->prepare(
                'SELECT GET_LOCK(%s, %d)',
                $lock_name,
                3
            )
        );

        if ((string) $locked !== '1') {
            return self::unavailable();
        }

        try {

            // Do not change an existing account.

            if (email_exists($email)) {
                return self::accepted();
            }

            $terms_version =
                TBHC_Auth_Config::terms_version();

            $accepted_at = gmdate(
                'Y-m-d\TH:i:s\Z'
            );

            $customer_id = wc_create_new_customer(
                $email,

                '',

                $input['password'],

                [
                    'first_name' =>
                        $input['firstName'],

                    'last_name' =>
                        $input['lastName'],

                    'display_name' =>
                        $input['firstName'] .
                        ' ' .
                        $input['lastName'],

                    'role' => 'customer',

                    'meta_input' => [

                        '_tbhc_email_verified' =>
                            '0',

                        self::PENDING_META =>
                            '1',

                        '_tbhc_registration_source' =>
                            'headless-storefront',

                        '_tbhc_terms_version' =>
                            $terms_version,

                        '_tbhc_terms_accepted_at' =>
                            $accepted_at,
                    ],
                ]
            );

            if (is_wp_error($customer_id)) {

                if (email_exists($email)) {
                    return self::accepted();
                }

                return new WP_Error(
                    'REGISTRATION_FAILED',
                    'Unable to complete registration.',
                    ['status' => 400]
                );
            }

            $customer = get_user_by(
                'id',
                (int) $customer_id
            );

            if (
                !$customer instanceof WP_User ||
                !TBHC_Auth_Customer::is_customer(
                    $customer
                ) ||
                get_user_meta(
                    (int) $customer_id,
                    self::PENDING_META,
                    true
                ) !== '1'
            ) {

                // Do not issue any session if a plugin
                // or hook changed the expected account.

                return self::unavailable();
            }

            return self::accepted();

        } finally {

            $wpdb->get_var(
                $wpdb->prepare(
                    'SELECT RELEASE_LOCK(%s)',
                    $lock_name
                )
            );

            unset($input, $body);
        }
    }

    // ======================================
    // Safe Errors
    // ======================================

    private static function invalid_input():
        WP_Error {

        return new WP_Error(
            'INVALID_INPUT',
            'Please check the submitted information.',
            ['status' => 400]
        );
    }

    private static function unavailable():
        WP_Error {

        return new WP_Error(
            'AUTH_UNAVAILABLE',
            'Authentication is temporarily unavailable.',
            ['status' => 503]
        );
    }
}