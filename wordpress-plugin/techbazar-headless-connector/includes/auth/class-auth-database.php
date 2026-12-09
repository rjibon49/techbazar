<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Authentication Database
// ==========================================

final class TBHC_Auth_Database {

    public const SCHEMA_VERSION = '1.0.0';

    public const VERSION_OPTION =
        'tbhc_auth_db_version';

    public const CLEANUP_HOOK =
        'tbhc_auth_cleanup_sessions';

    // ======================================
    // Session Table Name
    // ======================================

    public static function table(): string {

        global $wpdb;

        return $wpdb->prefix .
            'tbhc_auth_sessions';
    }

    // ======================================
    // Initialize Database Lifecycle
    // ======================================

    public static function init(): void {

        add_action(
            'admin_init',
            [
                self::class,
                'maybe_upgrade'
            ]
        );

        add_action(
            self::CLEANUP_HOOK,
            [
                self::class,
                'cleanup'
            ]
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
    // Verify Session Table Structure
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

        if (!is_array($columns)) {
            return false;
        }

        $required = [
            'id',
            'user_id',
            'token_hash',
            'credential_hash',
            'remember_me',
            'created_at',
            'last_seen_at',
            'expires_at',
            'revoked_at',
        ];

        if (array_diff($required, $columns)) {
            return false;
        }

        $indexes = $wpdb->get_results(
            "SHOW INDEX FROM {$table}",
            ARRAY_A
        );

        if (!is_array($indexes)) {
            return false;
        }

        foreach ($indexes as $index) {

            if (
                $index['Key_name'] === 'token_hash' &&
                $index['Column_name'] === 'token_hash' &&
                (int) $index['Non_unique'] === 0
            ) {
                return true;
            }
        }

        return false;
    }

    // ======================================
    // Install or Upgrade Database
    // ======================================

    public static function install(): bool {

        global $wpdb;

        require_once ABSPATH .
            'wp-admin/includes/upgrade.php';

        $table = self::table();

        $charset_collate =
            $wpdb->get_charset_collate();

        $sql = "CREATE TABLE {$table} (
            id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            user_id bigint(20) unsigned NOT NULL,
            token_hash char(64) NOT NULL,
            credential_hash char(64) NOT NULL,
            remember_me tinyint(1) unsigned NOT NULL DEFAULT 0,
            created_at bigint(20) unsigned NOT NULL,
            last_seen_at bigint(20) unsigned NOT NULL,
            expires_at bigint(20) unsigned NOT NULL,
            revoked_at bigint(20) unsigned DEFAULT NULL,
            PRIMARY KEY  (id),
            UNIQUE KEY token_hash (token_hash),
            KEY user_id (user_id),
            KEY expires_at (expires_at),
            KEY revoked_at (revoked_at),
            KEY activity (remember_me,last_seen_at)
        ) {$charset_collate};";

        dbDelta($sql);

        if (!self::verify_table()) {

            error_log(
                '[TBHC Auth] Session database installation failed.'
            );

            return false;
        }

        update_option(
            self::VERSION_OPTION,
            self::SCHEMA_VERSION,
            false
        );

        self::schedule_cleanup();

        return true;
    }

    // ======================================
    // Check Database Migration
    // ======================================

    public static function maybe_upgrade(): void {

        if (!current_user_can('manage_options')) {
            return;
        }

        if (!self::ready()) {

            self::install();

            return;
        }

        self::schedule_cleanup();
    }

    // ======================================
    // Schedule Session Cleanup
    // ======================================

    public static function schedule_cleanup(): void {

        if (
            !wp_next_scheduled(
                self::CLEANUP_HOOK
            )
        ) {

            wp_schedule_event(
                time() + 300,
                'hourly',
                self::CLEANUP_HOOK
            );
        }
    }

    // ======================================
    // Remove Expired and Revoked Sessions
    // ======================================

    public static function cleanup(): void {

        if (!self::ready()) {
            return;
        }

        global $wpdb;

        $table = self::table();

        $now = time();

        $normal_cutoff = $now -
            TBHC_Auth_Config::NORMAL_IDLE_TIMEOUT;

        $remember_cutoff = $now -
            TBHC_Auth_Config::REMEMBER_IDLE_TIMEOUT;

        // Keep recently revoked records
        // for a limited operational period.

        $revoked_cutoff = $now -
            (7 * DAY_IN_SECONDS);

        // Limit database work per cron run.

        for ($batch = 0; $batch < 10; $batch++) {

            $deleted = $wpdb->query(
                $wpdb->prepare(
                    "DELETE FROM {$table}
                    WHERE expires_at <= %d
                    OR (
                        remember_me = 0
                        AND last_seen_at <= %d
                    )
                    OR (
                        remember_me = 1
                        AND last_seen_at <= %d
                    )
                    OR (
                        revoked_at IS NOT NULL
                        AND revoked_at <= %d
                    )
                    LIMIT 1000",
                    $now,
                    $normal_cutoff,
                    $remember_cutoff,
                    $revoked_cutoff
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

    // ======================================
    // Plugin Deactivation
    // ======================================

    public static function deactivate(): void {

        wp_clear_scheduled_hook(
            self::CLEANUP_HOOK
        );
    }
}