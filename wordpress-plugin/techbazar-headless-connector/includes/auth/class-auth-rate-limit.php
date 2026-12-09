<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Database-backed Authentication Rate Limiter
// ==========================================

final class TBHC_Auth_Rate_Limit {

    public const SCHEMA_VERSION = '1.0.0';

    public const VERSION_OPTION =
        'tbhc_auth_rate_limit_db_version';

    // ======================================
    // Database Table
    // ======================================

    public static function table(): string {

        global $wpdb;

        return $wpdb->prefix .
            'tbhc_auth_rate_limits';
    }

    // ======================================
    // Initialize Lifecycle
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
    // Check Database Readiness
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

        $charset = $wpdb->get_charset_collate();

        $sql = "CREATE TABLE {$table} (
            bucket_key char(64) NOT NULL,
            attempts int(10) unsigned NOT NULL DEFAULT 0,
            expires_at bigint(20) unsigned NOT NULL,
            PRIMARY KEY  (bucket_key),
            KEY expires_at (expires_at)
        ) {$charset};";

        dbDelta($sql);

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

        if (
            !is_array($columns) ||
            array_diff(
                ['bucket_key', 'attempts', 'expires_at'],
                $columns
            )
        ) {
            return false;
        }

        $indexes = $wpdb->get_results(
            "SHOW INDEX FROM {$table}",
            ARRAY_A
        );

        $primary_key_ready = false;

        foreach ((array) $indexes as $index) {

            if (
                $index['Key_name'] === 'PRIMARY' &&
                $index['Column_name'] === 'bucket_key'
            ) {
                $primary_key_ready = true;
            }
        }

        if (!$primary_key_ready) {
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
    // Upgrade Database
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
    // Consume Rate Limit Quota
    // ======================================

    public static function consume(
        string $scope,
        string $identifier,
        int $limit,
        int $window_seconds
    ): bool|WP_Error {

        if (
            !self::ready() ||
            $identifier === '' ||
            $limit < 1 ||
            $window_seconds < 1
        ) {
            return self::unavailable();
        }

        global $wpdb;

        $table = self::table();

        $now = time();

        $window_start =
            intdiv($now, $window_seconds) *
            $window_seconds;

        $expires_at =
            $window_start + $window_seconds;

        // Store no raw IP addresses or emails.

        $bucket_key = hash_hmac(
            'sha256',
            $scope . ':' .
                $identifier . ':' .
                $window_start,
            wp_salt('auth')
        );

        // Ensure an atomic, unique quota record.

        $initialized = $wpdb->query(
            $wpdb->prepare(
                "INSERT INTO {$table}
                    (bucket_key, attempts, expires_at)
                 VALUES (%s, 0, %d)
                 ON DUPLICATE KEY UPDATE
                    bucket_key = bucket_key",
                $bucket_key,
                $expires_at
            )
        );

        if ($initialized === false) {
            return self::unavailable();
        }

        // The conditional UPDATE prevents concurrent
        // requests from exceeding the configured limit.

        $updated = $wpdb->query(
            $wpdb->prepare(
                "UPDATE {$table}
                 SET attempts = attempts + 1
                 WHERE bucket_key = %s
                 AND attempts < %d",
                $bucket_key,
                $limit
            )
        );

        if ($updated === false) {
            return self::unavailable();
        }

        if ($updated !== 1) {

            return new WP_Error(
                'RATE_LIMITED',
                'Too many requests. Please try again later.',
                ['status' => 429]
            );
        }

        return true;
    }

    // ======================================
    // Cleanup Expired Counters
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

            if ($deleted === false || $deleted < 1000) {
                break;
            }
        }
    }

    // ======================================
    // Safe Database Error
    // ======================================

    private static function unavailable(): WP_Error {

        return new WP_Error(
            'AUTH_UNAVAILABLE',
            'Authentication is temporarily unavailable.',
            ['status' => 503]
        );
    }
}