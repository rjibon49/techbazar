<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Authentication Challenge Repository
// ==========================================

final class TBHC_Auth_Challenge {

    public const SCHEMA_VERSION = '1.0.0';

    public const VERSION_OPTION =
        'tbhc_auth_challenge_db_version';

    public const EMAIL_VERIFICATION =
        'email_verification';

    public const PASSWORD_RESET =
        'password_reset';

    // ======================================
    // Database Table
    // ======================================

    public static function table(): string {

        global $wpdb;

        return $wpdb->prefix .
            'tbhc_auth_challenges';
    }

    // ======================================
    // Initialize Database Lifecycle
    // ======================================

    public static function init(): void {

        add_action(
            'admin_init',
            [self::class, 'maybe_upgrade']
        );

        add_action(
            TBHC_Auth_Database::CLEANUP_HOOK,
            [self::class, 'cleanup']
        );
    }

    // ======================================
    // Database Readiness
    // ======================================

    public static function ready(): bool {

        return get_option(
            self::VERSION_OPTION,
            ''
        ) === self::SCHEMA_VERSION;
    }

    // ======================================
    // Install Database
    // ======================================

    public static function install(): bool {

        global $wpdb;

        require_once ABSPATH .
            'wp-admin/includes/upgrade.php';

        $table = self::table();

        $charset =
            $wpdb->get_charset_collate();

        $sql = "CREATE TABLE {$table} (
            id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            user_id bigint(20) unsigned NOT NULL,
            purpose varchar(32) NOT NULL,
            selector char(32) NOT NULL,
            secret_hash char(64) NOT NULL,
            identity_hash char(64) NOT NULL,
            attempts int(10) unsigned NOT NULL DEFAULT 0,
            created_at bigint(20) unsigned NOT NULL,
            expires_at bigint(20) unsigned NOT NULL,
            consumed_at bigint(20) unsigned DEFAULT NULL,
            PRIMARY KEY  (id),
            UNIQUE KEY selector (selector),
            UNIQUE KEY user_purpose (user_id,purpose),
            KEY expires_at (expires_at)
        ) {$charset};";

        dbDelta($sql);

        if (!self::verify_table()) {
            return false;
        }

        update_option(
            self::VERSION_OPTION,
            self::SCHEMA_VERSION,
            false
        );

        return true;
    }

    // ======================================
    // Verify Database Structure
    // ======================================

    public static function verify_table(): bool {

        global $wpdb;

        $table = self::table();

        $found = $wpdb->get_var(
            $wpdb->prepare(
                'SHOW TABLES LIKE %s',
                $wpdb->esc_like($table)
            )
        );

        if ($found !== $table) {
            return false;
        }

        $columns = $wpdb->get_col(
            "SHOW COLUMNS FROM {$table}"
        );

        $required = [
            'id',
            'user_id',
            'purpose',
            'selector',
            'secret_hash',
            'identity_hash',
            'attempts',
            'created_at',
            'expires_at',
            'consumed_at',
        ];

        if (
            !is_array($columns) ||
            array_diff($required, $columns)
        ) {
            return false;
        }

        $indexes = $wpdb->get_results(
            "SHOW INDEX FROM {$table}",
            ARRAY_A
        );

        if (!is_array($indexes)) {
            return false;
        }

        $unique = [];

        foreach ($indexes as $index) {

            if ((int) $index['Non_unique'] === 0) {

                $unique[
                    $index['Key_name']
                ][
                    (int) $index['Seq_in_index']
                ] = $index['Column_name'];
            }
        }

        foreach ($unique as &$columns) {
            ksort($columns);
            $columns = array_values($columns);
        }

        unset($columns);

        return (
            ($unique['selector'] ?? []) ===
                ['selector'] &&

            ($unique['user_purpose'] ?? []) ===
                ['user_id', 'purpose']
        );
    }

    // ======================================
    // Database Upgrade
    // ======================================

    public static function maybe_upgrade(): void {

        if (
            current_user_can('manage_options') &&
            !self::ready()
        ) {

            self::install();
        }
    }

    // ======================================
    // Validate Challenge Purpose
    // ======================================

    private static function valid_purpose(
        string $purpose
    ): bool {

        return in_array(
            $purpose,
            [
                self::EMAIL_VERIFICATION,
                self::PASSWORD_RESET,
            ],
            true
        );
    }

    // ======================================
    // Generate Customer Identity Fingerprint
    // ======================================

    public static function identity_hash(
        WP_User $user
    ): string {

        return hash_hmac(
            'sha256',
            wp_json_encode([
                (int) $user->ID,

                strtolower($user->user_email),

                $user->user_pass,
            ]),
            wp_salt('auth')
        );
    }

    // ======================================
    // Hash Challenge Secret
    // ======================================

    private static function secret_hash(
        string $selector,

        string $purpose,

        #[\SensitiveParameter]
        string $secret
    ): string {

        return hash_hmac(
            'sha256',
            $selector . ':' .
                $purpose . ':' .
                $secret,
            wp_salt('secure_auth')
        );
    }

    // ======================================
    // Safe Service Error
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
    // Invalid Challenge Error
    // ======================================

    private static function invalid(
        string $purpose
    ): WP_Error {

        if (
            $purpose === self::EMAIL_VERIFICATION
        ) {

            return new WP_Error(
                'INVALID_VERIFICATION_CODE',
                'The verification code is invalid or has expired.',
                ['status' => 400]
            );
        }

        return new WP_Error(
            'INVALID_RESET_TOKEN',
            'The password reset token is invalid or has expired.',
            ['status' => 400]
        );
    }

    // ======================================
    // Retrieve Customer Challenge
    // ======================================

    public static function find(
        int $user_id,

        string $purpose
    ): array|null|WP_Error {

        if (
            !self::ready() ||
            !self::valid_purpose($purpose)
        ) {
            return self::unavailable();
        }

        global $wpdb;

        $table = self::table();

        $row = $wpdb->get_row(
            $wpdb->prepare(
                "SELECT *
                 FROM {$table}
                 WHERE user_id = %d
                 AND purpose = %s
                 LIMIT 1",
                $user_id,
                $purpose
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
    // Create or Replace Challenge
    // ======================================

    public static function issue(
        WP_User $user,

        string $purpose,

        #[\SensitiveParameter]
        string $secret,

        int $ttl
    ): array|WP_Error {

        if (
            !self::ready() ||
            !self::valid_purpose($purpose) ||
            $user->ID <= 0 ||
            $secret === '' ||
            $ttl <= 0
        ) {
            return self::unavailable();
        }

        global $wpdb;

        $table = self::table();

        $now = time();

        try {

            $selector = bin2hex(
                random_bytes(16)
            );

        } catch (Throwable $error) {

            return self::unavailable();
        }

        $hash = self::secret_hash(
            $selector,
            $purpose,
            $secret
        );

        $identity = self::identity_hash(
            $user
        );

        // Atomic replacement invalidates
        // the previous challenge.

        $result = $wpdb->query(
            $wpdb->prepare(
                "INSERT INTO {$table}
                (
                    user_id,
                    purpose,
                    selector,
                    secret_hash,
                    identity_hash,
                    attempts,
                    created_at,
                    expires_at,
                    consumed_at
                )
                VALUES (
                    %d, %s, %s, %s, %s,
                    0, %d, %d, NULL
                )
                ON DUPLICATE KEY UPDATE
                    selector = VALUES(selector),
                    secret_hash = VALUES(secret_hash),
                    identity_hash = VALUES(identity_hash),
                    attempts = 0,
                    created_at = VALUES(created_at),
                    expires_at = VALUES(expires_at),
                    consumed_at = NULL",
                (int) $user->ID,
                $purpose,
                $selector,
                $hash,
                $identity,
                $now,
                $now + $ttl
            )
        );

        if ($result === false) {
            return self::unavailable();
        }

        return [
            'selector' => $selector,

            'expiresAt' => $now + $ttl,
        ];
    }

    // ======================================
    // Find Challenge by Selector
    // ======================================

    public static function find_selector(
        string $selector,

        string $purpose
    ): array|null|WP_Error {

        if (
            !self::ready() ||
            !self::valid_purpose($purpose)
        ) {
            return self::unavailable();
        }

        if (
            preg_match(
                '/\A[a-f0-9]{32}\z/D',
                $selector
            ) !== 1
        ) {
            return null;
        }

        global $wpdb;

        $table = self::table();

        $row = $wpdb->get_row(
            $wpdb->prepare(
                "SELECT *
                 FROM {$table}
                 WHERE selector = %s
                 AND purpose = %s
                 LIMIT 1",
                $selector,
                $purpose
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
    // Verify and Consume Challenge
    // ======================================

    public static function consume(
        WP_User $user,

        array $row,

        string $purpose,

        #[\SensitiveParameter]
        string $secret,

        int $maximum_attempts
    ): bool|WP_Error {

        if (
            !self::ready() ||
            !self::valid_purpose($purpose) ||
            $maximum_attempts < 1
        ) {
            return self::unavailable();
        }

        $now = time();

        if (
            (int) $row['user_id'] !==
                (int) $user->ID ||

            $row['purpose'] !== $purpose ||

            $row['consumed_at'] !== null ||

            (int) $row['expires_at'] <= $now ||

            (int) $row['attempts'] >=
                $maximum_attempts ||

            !hash_equals(
                (string) $row['identity_hash'],
                self::identity_hash($user)
            )
        ) {
            return self::invalid($purpose);
        }

        global $wpdb;

        $table = self::table();

        // Reserve one attempt atomically.

        $updated = $wpdb->query(
            $wpdb->prepare(
                "UPDATE {$table}
                 SET attempts = attempts + 1
                 WHERE id = %d
                 AND selector = %s
                 AND consumed_at IS NULL
                 AND expires_at > %d
                 AND attempts < %d",
                (int) $row['id'],
                $row['selector'],
                $now,
                $maximum_attempts
            )
        );

        if ($updated === false) {
            return self::unavailable();
        }

        if ($updated !== 1) {
            return self::invalid($purpose);
        }

        $expected = self::secret_hash(
            $row['selector'],
            $purpose,
            $secret
        );

        if (
            !hash_equals(
                (string) $row['secret_hash'],
                $expected
            )
        ) {
            return self::invalid($purpose);
        }

        // Only one concurrent request
        // can consume the challenge.

        $consumed = $wpdb->query(
            $wpdb->prepare(
                "UPDATE {$table}
                 SET consumed_at = %d
                 WHERE id = %d
                 AND selector = %s
                 AND consumed_at IS NULL
                 AND expires_at > %d",
                time(),
                (int) $row['id'],
                $row['selector'],
                time()
            )
        );

        if ($consumed === false) {
            return self::unavailable();
        }

        return $consumed === 1
            ? true
            : self::invalid($purpose);
    }

    // ======================================
    // Invalidate Customer Challenges
    // ======================================

    public static function invalidate_all(
        int $user_id
    ): bool|WP_Error {

        if (!self::ready()) {
            return self::unavailable();
        }

        global $wpdb;

        $table = self::table();

        $updated = $wpdb->query(
            $wpdb->prepare(
                "UPDATE {$table}
                 SET consumed_at = %d
                 WHERE user_id = %d
                 AND consumed_at IS NULL",
                time(),
                $user_id
            )
        );

        return $updated === false
            ? self::unavailable()
            : true;
    }

    // ======================================
    // Cleanup Expired Challenges
    // ======================================

    public static function cleanup(): void {

        if (!self::ready()) {
            return;
        }

        global $wpdb;

        $table = self::table();

        $cutoff = time() - DAY_IN_SECONDS;

        for ($batch = 0; $batch < 10; $batch++) {

            $deleted = $wpdb->query(
                $wpdb->prepare(
                    "DELETE FROM {$table}
                     WHERE expires_at <= %d
                     LIMIT 1000",
                    $cutoff
                )
            );

            if (
                $deleted === false ||
                $deleted < 1000
            ) {
                break;
            }
        }
    }
}