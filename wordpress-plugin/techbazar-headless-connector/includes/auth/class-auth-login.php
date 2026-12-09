<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Customer Login Service
// ==========================================

final class TBHC_Auth_Login {

    public const CLIENT_IP_HEADER =
        'X-TechBazar-Client-IP';

    // ======================================
    // Login Service Readiness
    // ======================================

    public static function ready(): bool {

        return TBHC_Auth_Config::login_enabled() &&
            TBHC_Auth_Database::ready() &&
            TBHC_Auth_Rate_Limit::ready() &&
            class_exists('WooCommerce');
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
    // Resolve Account Rate Limit Identifier
    // ======================================

    private static function account_identifier(
        string $identifier
    ): string {

        $identifier = sanitize_user(
            trim($identifier)
        );

        $user = get_user_by(
            'login',
            $identifier
        );

        if (
            !$user instanceof WP_User &&
            is_email($identifier)
        ) {

            $user = get_user_by(
                'email',
                $identifier
            );
        }

        // Email and username belonging
        // to the same account share a quota.

        if ($user instanceof WP_User) {

            return 'customer:' .
                (string) $user->ID;
        }

        return 'identifier:' .
            strtolower($identifier);
    }

    // ======================================
    // Apply Login Rate Limits
    // ======================================

    private static function rate_limit(
        string $ip,
        string $identifier
    ): bool|WP_Error {

        $ip_result =
            TBHC_Auth_Rate_Limit::consume(
                'login_ip',

                $ip,

                TBHC_Auth_Config::LOGIN_IP_LIMIT,

                TBHC_Auth_Config::LOGIN_WINDOW_SECONDS
            );

        if (is_wp_error($ip_result)) {
            return $ip_result;
        }

        return TBHC_Auth_Rate_Limit::consume(
            'login_account',

            self::account_identifier(
                $identifier
            ),

            TBHC_Auth_Config::LOGIN_ACCOUNT_LIMIT,

            TBHC_Auth_Config::LOGIN_WINDOW_SECONDS
        );
    }

    // ======================================
    // Customer Login
    // ======================================

    public static function login(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        if (!self::ready()) {
            return self::unavailable();
        }

        $body =
            TBHC_Auth_Security::read_json(
                $request
            );

        if (is_wp_error($body)) {
            return $body;
        }

        $input =
            TBHC_Auth_Customer::validate_login(
                $body
            );

        if (is_wp_error($input)) {
            return $input;
        }

        $ip = self::client_ip($request);

        if ($ip === null) {
            return self::unavailable();
        }

        $rate_limit = self::rate_limit(
            $ip,
            $input['identifier']
        );

        if (is_wp_error($rate_limit)) {
            return $rate_limit;
        }

        try {

            // Verify native WordPress credentials.

            $user =
                TBHC_Auth_Customer::authenticate(
                    $input['identifier'],
                    $input['password']
                );

            if (is_wp_error($user)) {
                return $user;
            }

            // Reload the latest customer record.
            // Native authentication may update
            // the stored password hash.

            $customer = get_user_by(
                'id',
                $user->ID
            );

            if (
                !$customer instanceof WP_User ||
                !TBHC_Auth_Customer::is_customer(
                    $customer
                )
            ) {
                return self::invalid_credentials();
            }

            // Require the actual account password.
            // Do not accept Application Passwords
            // as storefront customer credentials.

            if (
                !wp_check_password(
                    trim($input['password']),
                    $customer->user_pass,
                    $customer->ID
                )
            ) {
                return self::invalid_credentials();
            }

            // Prevent unverified newly registered
            // customers from creating sessions.

            if (
                TBHC_Auth_Customer::registration_pending(
                    (int) $customer->ID
                )
            ) {

                return new WP_Error(
                    'EMAIL_VERIFICATION_REQUIRED',

                    'Please verify your email address.',

                    ['status' => 403]
                );
            }

            // Generate a completely new session.

            $session =
                TBHC_Auth_Session::create(
                    $customer,

                    $input['rememberMe']
                );

            if (is_wp_error($session)) {
                return $session;
            }

            // If this browser already has a
            // storefront session, revoke it.

            $previous_token =
                $request->get_header(
                    TBHC_Auth_Session::SESSION_HEADER
                );

            if (
                is_string($previous_token) &&
                TBHC_Auth_Session::valid_token(
                    $previous_token
                )
            ) {

                $revoked =
                    TBHC_Auth_Session::revoke(
                        $previous_token
                    );

                if (is_wp_error($revoked)) {

                    TBHC_Auth_Session::revoke(
                        $session['token']
                    );

                    return self::unavailable();
                }
            }

            // This response is private and must
            // only reach the trusted Next.js server.

            return TBHC_Auth_Response::json(
                $session,
                200
            );

        } finally {

            unset($input, $body);
        }
    }

    // ======================================
    // Logout All Storefront Sessions
    // ======================================

    public static function logout_all(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        $token =
            TBHC_Auth_Session::from_request(
                $request
            );

        if (is_wp_error($token)) {
            return $token;
        }

        $session =
            TBHC_Auth_Session::validate(
                $token
            );

        if (is_wp_error($session)) {
            return $session;
        }

        // Customer ID is derived from the
        // authenticated session, never the body.

        $customer_id =
            (int) $session['customer']['id'];

        $result =
            TBHC_Auth_Session::revoke_all(
                $customer_id
            );

        if (is_wp_error($result)) {
            return $result;
        }

        return TBHC_Auth_Response::json(
            [
                'success' => true,
            ]
        );
    }

    // ======================================
    // Safe Authentication Errors
    // ======================================

    private static function invalid_credentials():
        WP_Error {

        return new WP_Error(
            'INVALID_CREDENTIALS',

            'Invalid email, username or password.',

            ['status' => 401]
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