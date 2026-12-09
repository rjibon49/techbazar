<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Customer Session Manager
// ==========================================

final class TBHC_Auth_Session {

    public const SESSION_HEADER =
        'X-TechBazar-Session';

    // ======================================
    // Validate Session Token Format
    // ======================================

    public static function valid_token(
        string $token
    ): bool {

        return preg_match(
            '/\A[A-Za-z0-9_-]{43}\z/D',
            $token
        ) === 1;
    }

    // ======================================
    // Generate Secure Random Token
    // ======================================

    private static function generate_token(): string {

        return rtrim(
            strtr(
                base64_encode(
                    random_bytes(
                        TBHC_Auth_Config::TOKEN_BYTES
                    )
                ),
                '+/',
                '-_'
            ),
            '='
        );
    }

    // ======================================
    // Hash Session Token
    // ======================================

    private static function token_hash(
        string $token
    ): string {

        return hash(
            'sha256',
            $token
        );
    }

    // ======================================
    // Customer Credential Fingerprint
    // ======================================

    private static function credential_hash(
        WP_User $user
    ): string {

        return hash_hmac(
            'sha256',
            (string) $user->ID .
                ':' .
                $user->user_pass,
            wp_salt('auth')
        );
    }

    // ======================================
    // Authentication Service Error
    // ======================================

    private static function unavailable():
        WP_Error {

        return new WP_Error(
            'AUTH_UNAVAILABLE',
            'Authentication is temporarily unavailable.',
            ['status' => 503]
        );
    }

    // ======================================
    // Invalid Session Error
    // ======================================

    private static function invalid_session():
        WP_Error {

        return new WP_Error(
            'SESSION_EXPIRED',
            'Your session has expired. Please sign in again.',
            ['status' => 401]
        );
    }

    // ======================================
    // Create Customer Session
    // ======================================

    public static function create(
        WP_User $user,
        bool $remember_me = false
    ): array|WP_Error {

        if (
            !TBHC_Auth_Config::configured() ||
            !TBHC_Auth_Database::ready()
        ) {
            return self::unavailable();
        }

        // Re-read the current customer record.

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

            return new WP_Error(
                'ACCOUNT_UNAVAILABLE',
                'This account cannot sign in through the storefront.',
                ['status' => 403]
            );
        }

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

        global $wpdb;

        $now = time();

        $ttl = $remember_me
            ? TBHC_Auth_Config::REMEMBER_SESSION_TTL
            : TBHC_Auth_Config::NORMAL_SESSION_TTL;

        $expires_at = $now + $ttl;

        try {

            $token = self::generate_token();

        } catch (Throwable $error) {

            return self::unavailable();
        }

        $inserted = $wpdb->insert(
            TBHC_Auth_Database::table(),

            [
                'user_id' =>
                    (int) $customer->ID,

                'token_hash' =>
                    self::token_hash($token),

                'credential_hash' =>
                    self::credential_hash($customer),

                'remember_me' =>
                    $remember_me ? 1 : 0,

                'created_at' => $now,

                'last_seen_at' => $now,

                'expires_at' => $expires_at,
            ],

            [
                '%d',
                '%s',
                '%s',
                '%d',
                '%d',
                '%d',
                '%d',
            ]
        );

        if ($inserted !== 1) {
            return self::unavailable();
        }

        // Raw token is returned only to
        // the trusted server-side caller.

        return [
            'token' => $token,

            'rememberMe' => $remember_me,

            'expiresAt' =>
                gmdate(
                    'Y-m-d\TH:i:s\Z',
                    $expires_at
                ),

            'customer' =>
                TBHC_Auth_Customer::public_profile(
                    $customer
                ),
        ];
    }

    // ======================================
    // Retrieve Session Record
    // ======================================

    private static function find(
        string $token
    ): array|null|WP_Error {

        global $wpdb;

        $table =
            TBHC_Auth_Database::table();

        $row = $wpdb->get_row(
            $wpdb->prepare(
                "SELECT *
                FROM {$table}
                WHERE token_hash = %s
                LIMIT 1",
                self::token_hash($token)
            ),
            ARRAY_A
        );

        if ($wpdb->last_error !== '') {
            return self::unavailable();
        }

        return is_array($row)
            ? $row
            : null;
    }

    // ======================================
    // Validate Session Record
    // ======================================

    private static function active(
        array $row,
        int $now
    ): bool {

        if ($row['revoked_at'] !== null) {
            return false;
        }

        if ((int) $row['expires_at'] <= $now) {
            return false;
        }

        $idle_timeout =
            (int) $row['remember_me'] === 1
                ? TBHC_Auth_Config::REMEMBER_IDLE_TIMEOUT
                : TBHC_Auth_Config::NORMAL_IDLE_TIMEOUT;

        return (
            (int) $row['last_seen_at'] +
            $idle_timeout
        ) > $now;
    }

    // ======================================
    // Validate Customer Session
    // ======================================

    public static function validate(
        #[\SensitiveParameter]
        string $token
    ): array|WP_Error {

        if (
            !TBHC_Auth_Config::configured() ||
            !TBHC_Auth_Database::ready()
        ) {
            return self::unavailable();
        }

        if (!self::valid_token($token)) {
            return self::invalid_session();
        }

        $row = self::find($token);

        if (is_wp_error($row)) {
            return $row;
        }

        $now = time();

        if (
            $row === null ||
            !self::active($row, $now)
        ) {
            return self::invalid_session();
        }

        $customer = get_user_by(
            'id',
            (int) $row['user_id']
        );

        // Revalidate authorization on
        // every authenticated request.

        if (
            !$customer instanceof WP_User ||
            !TBHC_Auth_Customer::is_customer(
                $customer
            )
        ) {

            self::revoke($token);

            return self::invalid_session();
        }

        // Reject sessions belonging to pending customers.

        if (
            TBHC_Auth_Customer::registration_pending(
                (int) $customer->ID
            )
        ) {

            self::revoke($token);

            return self::invalid_session();
        }

        // Detect password changes and
        // authentication salt rotation.

        if (
            !hash_equals(
                (string) $row['credential_hash'],
                self::credential_hash($customer)
            )
        ) {

            self::revoke($token);

            return self::invalid_session();
        }

        // ==================================
        // Update Session Activity
        // ==================================

        global $wpdb;

        $table =
            TBHC_Auth_Database::table();

        $idle_timeout =
            (int) $row['remember_me'] === 1
                ? TBHC_Auth_Config::REMEMBER_IDLE_TIMEOUT
                : TBHC_Auth_Config::NORMAL_IDLE_TIMEOUT;

        $updated = $wpdb->query(
            $wpdb->prepare(
                "UPDATE {$table}
                SET last_seen_at =
                    GREATEST(last_seen_at, %d)
                WHERE id = %d
                AND revoked_at IS NULL
                AND expires_at > %d
                AND last_seen_at > %d
                AND credential_hash = %s",
                $now,
                (int) $row['id'],
                $now,
                $now - $idle_timeout,
                self::credential_hash($customer)
            )
        );

        if ($updated === false) {
            return self::unavailable();
        }

        // A zero affected-row result may
        // represent two requests in the
        // same second or a revoked session.

        if ($updated === 0) {

            $latest = self::find($token);

            if (is_wp_error($latest)) {
                return $latest;
            }

            if (
                $latest === null ||
                !self::active($latest, time()) ||
                !hash_equals(
                    (string) $latest['credential_hash'],
                    self::credential_hash($customer)
                )
            ) {
                return self::invalid_session();
            }
        }

        return [
            'authenticated' => true,

            'customer' =>
                TBHC_Auth_Customer::public_profile(
                    $customer
                ),

            'expiresAt' =>
                gmdate(
                    'Y-m-d\TH:i:s\Z',
                    (int) $row['expires_at']
                ),
        ];
    }

    // ======================================
    // Revoke Individual Session
    // ======================================

    public static function revoke(
        #[\SensitiveParameter]
        string $token
    ): bool|WP_Error {

        if (!TBHC_Auth_Database::ready()) {
            return self::unavailable();
        }

        if (!self::valid_token($token)) {
            return true;
        }

        global $wpdb;

        $table =
            TBHC_Auth_Database::table();

        $result = $wpdb->query(
            $wpdb->prepare(
                "UPDATE {$table}
                SET revoked_at = %d
                WHERE token_hash = %s
                AND revoked_at IS NULL",
                time(),
                self::token_hash($token)
            )
        );

        return $result === false
            ? self::unavailable()
            : true;
    }

    // ======================================
    // Revoke All Customer Sessions
    // ======================================

    public static function revoke_all(
        int $customer_id
    ): bool|WP_Error {

        if (
            $customer_id <= 0 ||
            !TBHC_Auth_Database::ready()
        ) {
            return self::unavailable();
        }

        global $wpdb;

        $table =
            TBHC_Auth_Database::table();

        $result = $wpdb->query(
            $wpdb->prepare(
                "UPDATE {$table}
                SET revoked_at = %d
                WHERE user_id = %d
                AND revoked_at IS NULL",
                time(),
                $customer_id
            )
        );

        return $result === false
            ? self::unavailable()
            : true;
    }

    // ======================================
    // Resolve Incoming Session Token
    // ======================================

    public static function from_request(
        WP_REST_Request $request
    ): string|WP_Error {

        $token = $request->get_header(
            self::SESSION_HEADER
        );

        if (
            !is_string($token) ||
            !self::valid_token($token)
        ) {
            return self::invalid_session();
        }

        return $token;
    }
}