<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Email Verification & Password Recovery
// ==========================================

final class TBHC_Auth_Recovery {

    // ======================================
    // Email Verification Readiness
    // ======================================

    public static function verification_ready(): bool {

        return TBHC_Auth_Config::verification_enabled() &&
            TBHC_Auth_Challenge::ready() &&
            TBHC_Auth_Rate_Limit::ready() &&
            TBHC_Auth_Database::ready() &&
            class_exists('WooCommerce');
    }

    // ======================================
    // Password Recovery Readiness
    // ======================================

    public static function recovery_ready(): bool {

        return TBHC_Auth_Config::recovery_enabled() &&
            TBHC_Auth_Challenge::ready() &&
            TBHC_Auth_Rate_Limit::ready() &&
            TBHC_Auth_Database::ready() &&
            class_exists('WooCommerce');
    }

    // ======================================
    // Normalize Email
    // ======================================

    private static function email(
        mixed $value
    ): ?string {

        if (!is_string($value)) {
            return null;
        }

        $value = strtolower(
            trim($value)
        );

        if (
            strlen($value) > 254 ||
            !is_email($value) ||
            sanitize_email($value) !== $value
        ) {
            return null;
        }

        return $value;
    }

    // ======================================
    // Validate New Password
    // ======================================

    private static function valid_password(
        mixed $password
    ): bool {

        if (
            !is_string($password) ||
            strlen($password) > 512 ||
            str_contains($password, "\0") ||
            trim($password) !== $password
        ) {
            return false;
        }

        $count = preg_match_all(
            '/./us',
            $password,
            $characters
        );

        if ($count === false) {
            return false;
        }

        $length = 0;

        foreach ($characters[0] as $character) {

            $length += strlen($character) === 4
                ? 2
                : 1;
        }

        return
            $length >=
                TBHC_Auth_Config::MINIMUM_PASSWORD_LENGTH &&

            $length <=
                TBHC_Auth_Config::MAXIMUM_PASSWORD_LENGTH;
    }

    // ======================================
    // Resolve Trusted Client IP
    // ======================================

    private static function client_ip(
        WP_REST_Request $request
    ): ?string {

        $ip = $request->get_header(
            'X-TechBazar-Client-IP'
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
    // Generic Accepted Response
    // ======================================

    private static function accepted():
        WP_REST_Response {

        return TBHC_Auth_Response::json(
            ['accepted' => true],

            202
        );
    }

    // ======================================
    // Generic Success Response
    // ======================================

    private static function success():
        WP_REST_Response {

        return TBHC_Auth_Response::json(
            ['success' => true],

            200
        );
    }

    // ======================================
    // Safe Errors
    // ======================================

    private static function unavailable():
        WP_Error {

        return new WP_Error(
            'AUTH_UNAVAILABLE',
            'Authentication is temporarily unavailable.',
            ['status' => 503]
        );
    }

    private static function invalid_input():
        WP_Error {

        return new WP_Error(
            'INVALID_INPUT',
            'Please check the submitted information.',
            ['status' => 400]
        );
    }

    private static function invalid_code():
        WP_Error {

        return new WP_Error(
            'INVALID_VERIFICATION_CODE',
            'The verification code is invalid or has expired.',
            ['status' => 400]
        );
    }

    private static function invalid_token():
        WP_Error {

        return new WP_Error(
            'INVALID_RESET_TOKEN',
            'The password reset token is invalid or has expired.',
            ['status' => 400]
        );
    }

    // ======================================
    // Resolve Customer
    // ======================================

    private static function customer(
        string $email
    ): ?WP_User {

        $user = get_user_by(
            'email',
            $email
        );

        return (
            $user instanceof WP_User &&
            TBHC_Auth_Customer::is_customer($user)
        ) ? $user : null;
    }

    // ======================================
    // Serialize Customer Recovery Operations
    // ======================================

    private static function with_customer_lock(
        int $user_id,

        callable $operation
    ): mixed {

        global $wpdb;

        $name = hash_hmac(
            'sha256',
            DB_NAME . ':' .
                $wpdb->prefix .
                ':auth-recovery:' .
                $user_id,
            wp_salt('auth')
        );

        $locked = $wpdb->get_var(
            $wpdb->prepare(
                'SELECT GET_LOCK(%s, %d)',
                $name,
                3
            )
        );

        if ((string) $locked !== '1') {
            return self::unavailable();
        }

        try {

            return $operation();

        } finally {

            $wpdb->get_var(
                $wpdb->prepare(
                    'SELECT RELEASE_LOCK(%s)',
                    $name
                )
            );
        }
    }

    // ======================================
    // Request Email Verification Code
    // ======================================

    public static function resend_verification(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        if (!self::verification_ready()) {
            return self::unavailable();
        }

        $body = TBHC_Auth_Security::read_json(
            $request
        );

        if (is_wp_error($body)) {
            return $body;
        }

        if (
            !TBHC_Auth_Security::allowed_fields(
                $body,
                ['email']
            )
        ) {
            return self::invalid_input();
        }

        $email = self::email(
            $body['email'] ?? null
        );

        $ip = self::client_ip($request);

        if ($email === null) {
            return self::invalid_input();
        }

        if ($ip === null) {
            return self::unavailable();
        }

        $quota = TBHC_Auth_Rate_Limit::consume(
            'verification_send_ip',
            $ip,
            TBHC_Auth_Config::VERIFICATION_IP_LIMIT,
            3600
        );

        if (is_wp_error($quota)) {
            return $quota;
        }

        $quota = TBHC_Auth_Rate_Limit::consume(
            'verification_send_email',
            $email,
            TBHC_Auth_Config::VERIFICATION_EMAIL_LIMIT,
            3600
        );

        if (is_wp_error($quota)) {
            return $quota;
        }

        $user = self::customer($email);

        if (
            $user === null ||
            !TBHC_Auth_Customer::registration_pending(
                (int) $user->ID
            )
        ) {
            return self::accepted();
        }

        return self::with_customer_lock(
            (int) $user->ID,

            static function () use ($user, $email) {

                $current = self::customer($email);

                if (
                    $current === null ||
                    (int) $current->ID !==
                        (int) $user->ID ||
                    !TBHC_Auth_Customer::registration_pending(
                        (int) $current->ID
                    )
                ) {
                    return self::accepted();
                }

                $existing = TBHC_Auth_Challenge::find(
                    (int) $current->ID,
                    TBHC_Auth_Challenge::EMAIL_VERIFICATION
                );

                if (is_wp_error($existing)) {
                    return $existing;
                }

                if (
                    $existing !== null &&
                    (int) $existing['created_at'] +
                        TBHC_Auth_Config::VERIFICATION_RESEND_COOLDOWN
                        > time()
                ) {
                    return self::accepted();
                }

                try {

                    $code = str_pad(
                        (string) random_int(0, 999999),
                        6,
                        '0',
                        STR_PAD_LEFT
                    );

                } catch (Throwable $error) {

                    return self::unavailable();
                }

                $challenge = TBHC_Auth_Challenge::issue(
                    $current,

                    TBHC_Auth_Challenge::EMAIL_VERIFICATION,

                    $code,

                    TBHC_Auth_Config::VERIFICATION_TTL
                );

                if (is_wp_error($challenge)) {
                    return $challenge;
                }

                TBHC_Auth_Mail::verification_code(
                    $current,
                    $code
                );

                unset($code);

                return self::accepted();
            }
        );
    }

    // ======================================
    // Verify Email and Activate Customer
    // ======================================

    public static function verify_email(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        if (!self::verification_ready()) {
            return self::unavailable();
        }

        $body = TBHC_Auth_Security::read_json(
            $request
        );

        if (is_wp_error($body)) {
            return $body;
        }

        if (
            !TBHC_Auth_Security::allowed_fields(
                $body,
                [
                    'email',
                    'code',
                    'password',
                ]
            )
        ) {
            return self::invalid_input();
        }

        $email = self::email(
            $body['email'] ?? null
        );

        $code = $body['code'] ?? null;

        $password = $body['password'] ?? null;

        if (
            $email === null ||
            !is_string($code) ||
            preg_match(
                '/\A[0-9]{6}\z/D',
                $code
            ) !== 1 ||
            !self::valid_password($password)
        ) {
            return self::invalid_input();
        }

        $ip = self::client_ip($request);

        if ($ip === null) {
            return self::unavailable();
        }

        $quota = TBHC_Auth_Rate_Limit::consume(
            'verification_check_ip',
            $ip,
            30,
            900
        );

        if (is_wp_error($quota)) {
            return $quota;
        }

        $quota = TBHC_Auth_Rate_Limit::consume(
            'verification_check_email',
            $email,
            10,
            900
        );

        if (is_wp_error($quota)) {
            return $quota;
        }

        $user = self::customer($email);

        if ($user === null) {
            return self::invalid_code();
        }

        return self::with_customer_lock(
            (int) $user->ID,

            static function () use (
                $user,
                $email,
                $code,
                $password
            ) {

                $current = self::customer($email);

                if (
                    $current === null ||
                    (int) $current->ID !==
                        (int) $user->ID ||
                    !TBHC_Auth_Customer::registration_pending(
                        (int) $current->ID
                    )
                ) {
                    return self::invalid_code();
                }

                $challenge = TBHC_Auth_Challenge::find(
                    (int) $current->ID,

                    TBHC_Auth_Challenge::EMAIL_VERIFICATION
                );

                if (is_wp_error($challenge)) {
                    return $challenge;
                }

                if ($challenge === null) {
                    return self::invalid_code();
                }

                $verified = TBHC_Auth_Challenge::consume(
                    $current,

                    $challenge,

                    TBHC_Auth_Challenge::EMAIL_VERIFICATION,

                    $code,

                    TBHC_Auth_Config::VERIFICATION_MAXIMUM_ATTEMPTS
                );

                if (is_wp_error($verified)) {
                    return $verified;
                }

                // Revoke existing storefront sessions
                // before activating the pending account.

                $revoked = TBHC_Auth_Session::revoke_all(
                    (int) $current->ID
                );

                if (is_wp_error($revoked)) {
                    return $revoked;
                }

                // Require a password chosen by
                // the verified email owner.

                reset_password(
                    $current,
                    $password
                );

                $updated = get_user_by(
                    'id',
                    $current->ID
                );

                if (
                    !$updated instanceof WP_User ||
                    !wp_check_password(
                        $password,
                        $updated->user_pass,
                        $updated->ID
                    ) ||
                    strtolower($updated->user_email) !==
                        $email
                ) {
                    return self::unavailable();
                }

                // Invalidate outstanding challenges.

                $invalidated =
                    TBHC_Auth_Challenge::invalidate_all(
                        (int) $current->ID
                    );

                if (is_wp_error($invalidated)) {
                    return $invalidated;
                }

                update_user_meta(
                    $current->ID,

                    '_tbhc_email_verified',

                    '1'
                );

                if (
                    !TBHC_Auth_Customer::email_verified(
                        (int) $current->ID
                    )
                ) {
                    return self::unavailable();
                }

                update_user_meta(
                    $current->ID,

                    '_tbhc_email_verified_at',

                    gmdate('Y-m-d\TH:i:s\Z')
                );

                // Remove pending status last.

                delete_user_meta(
                    $current->ID,

                    '_tbhc_registration_pending'
                );

                if (
                    TBHC_Auth_Customer::registration_pending(
                        (int) $current->ID
                    )
                ) {
                    return self::unavailable();
                }

                return self::success();
            }
        );
    }

    // ======================================
    // Forgot Password
    // ======================================

    public static function forgot_password(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        if (!self::recovery_ready()) {
            return self::unavailable();
        }

        $body = TBHC_Auth_Security::read_json(
            $request
        );

        if (is_wp_error($body)) {
            return $body;
        }

        if (
            !TBHC_Auth_Security::allowed_fields(
                $body,
                ['email']
            )
        ) {
            return self::invalid_input();
        }

        $email = self::email(
            $body['email'] ?? null
        );

        $ip = self::client_ip($request);

        if ($email === null) {
            return self::invalid_input();
        }

        if ($ip === null) {
            return self::unavailable();
        }

        $quota = TBHC_Auth_Rate_Limit::consume(
            'password_recovery_ip',
            $ip,
            TBHC_Auth_Config::RECOVERY_IP_LIMIT,
            TBHC_Auth_Config::RECOVERY_WINDOW_SECONDS
        );

        if (is_wp_error($quota)) {
            return $quota;
        }

        $quota = TBHC_Auth_Rate_Limit::consume(
            'password_recovery_email',
            $email,
            TBHC_Auth_Config::RECOVERY_EMAIL_LIMIT,
            TBHC_Auth_Config::RECOVERY_WINDOW_SECONDS
        );

        if (is_wp_error($quota)) {
            return $quota;
        }

        $user = self::customer($email);

        if (
            $user === null ||
            TBHC_Auth_Customer::registration_pending(
                (int) $user->ID
            )
        ) {
            return self::accepted();
        }

        return self::with_customer_lock(
            (int) $user->ID,

            static function () use ($user, $email) {

                $current = self::customer($email);

                if (
                    $current === null ||
                    (int) $current->ID !==
                        (int) $user->ID ||
                    TBHC_Auth_Customer::registration_pending(
                        (int) $current->ID
                    )
                ) {
                    return self::accepted();
                }

                try {

                    $secret = rtrim(
                        strtr(
                            base64_encode(
                                random_bytes(
                                    TBHC_Auth_Config::RECOVERY_TOKEN_BYTES
                                )
                            ),
                            '+/',
                            '-_'
                        ),
                        '='
                    );

                } catch (Throwable $error) {

                    return self::unavailable();
                }

                $challenge = TBHC_Auth_Challenge::issue(
                    $current,

                    TBHC_Auth_Challenge::PASSWORD_RESET,

                    $secret,

                    TBHC_Auth_Config::PASSWORD_RESET_TTL
                );

                if (is_wp_error($challenge)) {
                    return $challenge;
                }

                $token =
                    $challenge['selector'] .
                    '_' .
                    $secret;

                TBHC_Auth_Mail::password_reset(
                    $current,
                    $token
                );

                unset($secret, $token);

                return self::accepted();
            }
        );
    }

    // ======================================
    // Reset Customer Password
    // ======================================

    public static function reset_customer_password(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        if (!self::recovery_ready()) {
            return self::unavailable();
        }

        $body = TBHC_Auth_Security::read_json(
            $request
        );

        if (is_wp_error($body)) {
            return $body;
        }

        if (
            !TBHC_Auth_Security::allowed_fields(
                $body,
                ['token', 'password']
            )
        ) {
            return self::invalid_input();
        }

        $token = $body['token'] ?? null;

        $password = $body['password'] ?? null;

        if (
            !is_string($token) ||
            !self::valid_password($password) ||
            preg_match(
                '/\A([a-f0-9]{32})_([A-Za-z0-9_-]{43})\z/D',
                $token,
                $parts
            ) !== 1
        ) {
            return self::invalid_input();
        }

        $ip = self::client_ip($request);

        if ($ip === null) {
            return self::unavailable();
        }

        $quota = TBHC_Auth_Rate_Limit::consume(
            'password_reset_ip',
            $ip,
            30,
            900
        );

        if (is_wp_error($quota)) {
            return $quota;
        }

        $selector = $parts[1];

        $secret = $parts[2];

        $row = TBHC_Auth_Challenge::find_selector(
            $selector,

            TBHC_Auth_Challenge::PASSWORD_RESET
        );

        if (is_wp_error($row)) {
            return $row;
        }

        if ($row === null) {
            return self::invalid_token();
        }

        $user_id = (int) $row['user_id'];

        return self::with_customer_lock(
            $user_id,

            static function () use (
                $user_id,
                $selector,
                $secret,
                $password
            ) {

                $user = get_user_by(
                    'id',
                    $user_id
                );

                if (
                    !$user instanceof WP_User ||
                    !TBHC_Auth_Customer::is_customer($user) ||
                    TBHC_Auth_Customer::registration_pending(
                        $user_id
                    )
                ) {
                    return self::invalid_token();
                }

                $current =
                    TBHC_Auth_Challenge::find_selector(
                        $selector,

                        TBHC_Auth_Challenge::PASSWORD_RESET
                    );

                if (is_wp_error($current)) {
                    return $current;
                }

                if ($current === null) {
                    return self::invalid_token();
                }

                $verified = TBHC_Auth_Challenge::consume(
                    $user,

                    $current,

                    TBHC_Auth_Challenge::PASSWORD_RESET,

                    $secret,

                    5
                );

                if (is_wp_error($verified)) {
                    return $verified;
                }

                // Revoke sessions before changing
                // the native WordPress password.

                $revoked = TBHC_Auth_Session::revoke_all(
                    $user_id
                );

                if (is_wp_error($revoked)) {
                    return $revoked;
                }

                reset_password(
                    $user,
                    $password
                );

                $updated = get_user_by(
                    'id',
                    $user_id
                );

                if (
                    !$updated instanceof WP_User ||
                    !wp_check_password(
                        $password,
                        $updated->user_pass,
                        $user_id
                    )
                ) {
                    return self::unavailable();
                }

                // Invalidate remaining storefront sessions.
                // The password fingerprint also invalidates
                // sessions using the previous password.

                $revoked = TBHC_Auth_Session::revoke_all(
                    $user_id
                );

                if (is_wp_error($revoked)) {
                    return $revoked;
                }

                $invalidated =
                    TBHC_Auth_Challenge::invalidate_all(
                        $user_id
                    );

                if (is_wp_error($invalidated)) {
                    return $invalidated;
                }

                TBHC_Auth_Mail::password_changed(
                    $updated
                );

                return self::success();
            }
        );
    }
}