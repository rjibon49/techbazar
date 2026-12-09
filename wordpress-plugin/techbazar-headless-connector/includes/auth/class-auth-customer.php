<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// WordPress Customer Authentication
// ==========================================

final class TBHC_Auth_Customer {

    // ======================================
    // Check Customer Authorization
    // ======================================

    public static function is_customer(
        WP_User $user
    ): bool {

        if (
            $user->ID <= 0 ||
            !class_exists('WooCommerce')
        ) {
            return false;
        }

        // Only dedicated customer accounts
        // may authenticate through this service.

        $roles = array_values(
            (array) $user->roles
        );

        if (
            count($roles) !== 1 ||
            !in_array(
                'customer',
                $roles,
                true
            )
        ) {
            return false;
        }

        if (is_super_admin($user->ID)) {
            return false;
        }

        $restricted_capabilities = [
            'manage_options',
            'manage_woocommerce',
            'edit_users',
            'create_users',
            'delete_users',
            'promote_users',
            'edit_posts',
            'publish_posts',
            'edit_products',
            'install_plugins',
            'activate_plugins',
            'update_plugins',
            'manage_network',
        ];

        foreach (
            $restricted_capabilities
            as $capability
        ) {

            if (
                user_can(
                    $user,
                    $capability
                )
            ) {
                return false;
            }
        }

        return true;
    }

    // ======================================
    // Validate Customer Login Input
    // ======================================

    public static function validate_login(
        array $input
    ): array|WP_Error {

        if (
            !TBHC_Auth_Security::allowed_fields(
                $input,
                [
                    'identifier',
                    'password',
                    'rememberMe',
                ]
            )
        ) {

            return new WP_Error(
                'INVALID_INPUT',
                'Invalid authentication input.',
                ['status' => 400]
            );
        }

        $identifier =
            $input['identifier'] ?? null;

        $password =
            $input['password'] ?? null;

        $remember_me =
            $input['rememberMe'] ?? false;

        if (
            !is_string($identifier) ||
            !is_string($password) ||
            !is_bool($remember_me)
        ) {

            return new WP_Error(
                'INVALID_INPUT',
                'Invalid authentication input.',
                ['status' => 400]
            );
        }

        $identifier = trim($identifier);

        if (
            $identifier === '' ||
            strlen($identifier) > 1016 ||
            preg_match(
                '/[\x00-\x1F\x7F]/',
                $identifier
            ) === 1
        ) {

            return new WP_Error(
                'INVALID_INPUT',
                'Invalid authentication input.',
                ['status' => 400]
            );
        }

        // Count UTF-16 code units to match
        // the storefront JavaScript length policy.

        $password_units = self::utf16_length(
            $password
        );

        if (
            $password_units === null ||
            $password_units < 1 ||
            $password_units >
                TBHC_Auth_Config::MAXIMUM_PASSWORD_LENGTH ||
            str_contains($password, "\0")
        ) {

            return new WP_Error(
                'INVALID_INPUT',
                'Invalid authentication input.',
                ['status' => 400]
            );
        }

        return [
            'identifier' => $identifier,
            'password' => $password,
            'rememberMe' => $remember_me,
        ];
    }

    // ======================================
    // Verify Native WordPress Credentials
    // ======================================

    public static function authenticate(
        string $identifier,
        #[\SensitiveParameter]
        string $password
    ): WP_User|WP_Error {

        if (!class_exists('WooCommerce')) {

            return new WP_Error(
                'AUTH_UNAVAILABLE',
                'Authentication is temporarily unavailable.',
                ['status' => 503]
            );
        }

        $user = wp_authenticate(
            $identifier,
            $password
        );

        // Never expose the native WordPress
        // authentication error to the storefront.

        if (is_wp_error($user)) {

        if (
            $user->get_error_code() ===
            'EMAIL_VERIFICATION_REQUIRED'
        ) {
            return new WP_Error(
                'EMAIL_VERIFICATION_REQUIRED',
                'Please verify your email address.',
                ['status' => 403]
            );
        }

        return self::invalid_credentials();
    }

    if (!$user instanceof WP_User) {
        return self::invalid_credentials();
    }

        if (!self::is_customer($user)) {

            return self::invalid_credentials();
        }

        return $user;
    }

    // ======================================
    // Explicit Email Verification Status
    // ======================================

    public static function email_verified(
        int $customer_id
    ): bool {

        return get_user_meta(
            $customer_id,
            '_tbhc_email_verified',
            true
        ) === '1';
    }

    // ======================================
    // Public Customer Profile
    // ======================================

    public static function public_profile(
        WP_User $user
    ): array {

        return [
            'id' => (int) $user->ID,

            'email' => sanitize_email(
                $user->user_email
            ),

            'firstName' => self::safe_text(
                $user->first_name,
                100
            ),

            'lastName' => self::safe_text(
                $user->last_name,
                100
            ),

            'displayName' => self::safe_text(
                $user->display_name,
                250
            ),

            'emailVerified' => self::email_verified(
                (int) $user->ID
            ),

            'role' => 'customer',
        ];
    }

    // ==========================================
    // Pending Customer Verification
    // ==========================================

    public static function registration_pending(
        int $customer_id
    ): bool {

        return get_user_meta(
            $customer_id,
            '_tbhc_registration_pending',
            true
        ) === '1';
    }

    // ==========================================
    // Restrict Native Login for Pending Customers
    // ==========================================

    public static function restrict_pending_login(
        $user,
        $username,
        #[\SensitiveParameter]
        $password
    ) {

        if (
            $user instanceof WP_User &&
            self::registration_pending(
                (int) $user->ID
            )
        ) {

            return new WP_Error(
                'EMAIL_VERIFICATION_REQUIRED',
                'Please verify your email address.',
                ['status' => 403]
            );
        }

        return $user;
    }

    // ======================================
    // Safe Credential Error
    // ======================================

    private static function invalid_credentials():
        WP_Error {

        return new WP_Error(
            'INVALID_CREDENTIALS',
            'Invalid email, username or password.',
            ['status' => 401]
        );
    }

    // ======================================
    // UTF-16 Length Helper
    // ======================================

    private static function utf16_length(
        string $value
    ): ?int {

        if (strlen($value) > 4096) {
            return null;
        }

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
    // Safe Customer Display Text
    // ======================================

    private static function safe_text(
        mixed $value,
        int $maximum
    ): string {

        $text = sanitize_text_field(
            is_string($value) ? $value : ''
        );

        $count = preg_match_all(
            '/./us',
            $text,
            $characters
        );

        if ($count === false) {
            return '';
        }

        $result = '';
        $length = 0;

        foreach ($characters[0] as $character) {

            $units =
                strlen($character) === 4
                    ? 2
                    : 1;

            if ($length + $units > $maximum) {
                break;
            }

            $result .= $character;
            $length += $units;
        }

        return $result;
    }
}