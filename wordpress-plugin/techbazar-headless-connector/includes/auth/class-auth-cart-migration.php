<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Customer Cart Migration Repository
// ==========================================

final class TBHC_Auth_Cart_Migration {

    public const SCHEMA_VERSION = '1.0.0';

    public const VERSION_OPTION =
        'tbhc_cart_migration_db_version';

    // ======================================
    // Database Configuration
    // ======================================

    public static function table(): string {

        global $wpdb;

        return $wpdb->prefix .
            'tbhc_cart_migrations';
    }

    public static function ready(): bool {

        return get_option(
            self::VERSION_OPTION,
            ''
        ) === self::SCHEMA_VERSION;
    }

    public static function init(): void {

        add_action(
            'admin_init',
            [self::class, 'maybe_upgrade']
        );

        add_action(
            'deleted_user',
            [self::class, 'delete_user_data']
        );
    }

    public static function enabled(): bool {

        return self::ready() &&
            TBHC_Auth_Account_Data::enabled() &&
            defined('TBHC_AUTH_CART_MIGRATION_ENABLED') &&
            constant(
                'TBHC_AUTH_CART_MIGRATION_ENABLED'
            ) === true;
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
            migration_key char(64) NOT NULL,
            user_id bigint(20) unsigned NOT NULL,
            source_hash char(64) NOT NULL,
            committed_revision bigint(20) unsigned NOT NULL,
            created_at bigint(20) unsigned NOT NULL,
            PRIMARY KEY  (migration_key),
            UNIQUE KEY source_hash (source_hash),
            KEY user_id (user_id),
            KEY created_at (created_at)
        ) ENGINE=InnoDB {$charset};";

        dbDelta($sql);

        if (!self::verify_table()) {
            return false;
        }

        update_option(
            self::VERSION_OPTION,
            self::SCHEMA_VERSION,
            false
        );

        return self::ready();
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
            'migration_key',
            'user_id',
            'source_hash',
            'committed_revision',
            'created_at',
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

        $unique = [];

        foreach ((array) $indexes as $index) {

            if ((int) $index['Non_unique'] === 0) {

                $unique[$index['Key_name']][
                    (int) $index['Seq_in_index']
                ] = $index['Column_name'];
            }
        }

        foreach ($unique as &$index_columns) {

            ksort($index_columns);

            $index_columns =
                array_values($index_columns);
        }

        unset($index_columns);

        $engine = $wpdb->get_var(
            $wpdb->prepare(
                "SELECT ENGINE
                 FROM information_schema.TABLES
                 WHERE TABLE_SCHEMA = DATABASE()
                 AND TABLE_NAME = %s",
                $table
            )
        );

        return
            strtolower((string) $engine) === 'innodb' &&
            ($unique['PRIMARY'] ?? []) ===
                ['migration_key'] &&
            ($unique['source_hash'] ?? []) ===
                ['source_hash'];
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
    // Validate Migration Identifier
    // ======================================

    public static function valid_key(
        string $value
    ): bool {

        return preg_match(
            '/\A[a-f0-9]{64}\z/D',
            $value
        ) === 1;
    }

    // ======================================
    // Retrieve Migration Receipt
    // ======================================

    public static function find(
        string $source_hash
    ): array|null|WP_Error {

        if (
            !self::enabled() ||
            !self::valid_key($source_hash)
        ) {
            return new WP_Error(
                'AUTH_UNAVAILABLE',
                'Cart migration is unavailable.',
                ['status' => 503]
            );
        }

        global $wpdb;

        $table = self::table();

        $row = $wpdb->get_row(
            $wpdb->prepare(
                "SELECT
                    migration_key,
                    user_id,
                    source_hash,
                    committed_revision,
                    created_at
                 FROM {$table}
                 WHERE source_hash = %s
                 LIMIT 1",
                $source_hash
            ),
            ARRAY_A
        );

        if ($wpdb->last_error !== '') {

            return new WP_Error(
                'AUTH_UNAVAILABLE',
                'Cart migration is unavailable.',
                ['status' => 503]
            );
        }

        return is_array($row)
            ? $row
            : null;
    }

    // ======================================
    // Record Committed Migration
    // ======================================

    // This method must only be called inside
    // the same database transaction that
    // commits the customer cart snapshot.

    public static function insert_receipt(
        int $user_id,
        string $migration_key,
        string $source_hash,
        int $committed_revision
    ): bool|WP_Error {

        if (
            !self::enabled() ||
            $user_id <= 0 ||
            $committed_revision <= 0 ||
            !self::valid_key($migration_key) ||
            !self::valid_key($source_hash)
        ) {

            return new WP_Error(
                'INVALID_INPUT',
                'Invalid migration receipt.',
                ['status' => 400]
            );
        }

        global $wpdb;

        $result = $wpdb->insert(
            self::table(),
            [
                'migration_key' =>
                    $migration_key,

                'user_id' =>
                    $user_id,

                'source_hash' =>
                    $source_hash,

                'committed_revision' =>
                    $committed_revision,

                'created_at' =>
                    time(),
            ],
            [
                '%s',
                '%d',
                '%s',
                '%d',
                '%d',
            ]
        );

        if ($result !== 1) {

            return new WP_Error(
                'ACCOUNT_DATA_CONFLICT',
                'Cart migration could not be committed.',
                ['status' => 409]
            );
        }

        return true;
    }

    // ======================================
    // Customer Deletion
    // ======================================

    public static function delete_user_data(
        int $user_id
    ): void {

        if (!self::ready()) {
            return;
        }

        global $wpdb;

        $wpdb->delete(
            self::table(),
            ['user_id' => $user_id],
            ['%d']
        );
    }

    // ==========================================
    // Resolve Authoritative Guest Cart Identity
    // ==========================================

    public static function resolve_identity(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        $unavailable = static function (): WP_Error {

            return new WP_Error(
                'AUTH_UNAVAILABLE',
                'Cart migration is temporarily unavailable.',
                ['status' => 503]
            );
        };

        $invalid = static function (): WP_Error {

            return new WP_Error(
                'INVALID_INPUT',
                'Invalid or expired guest cart.',
                ['status' => 400]
            );
        };

        if (!self::enabled()) {
            return $unavailable();
        }

        // Authenticate the customer session.

        $auth_token =
            TBHC_Auth_Session::from_request(
                $request
            );

        if (is_wp_error($auth_token)) {
            return $auth_token;
        }

        $session =
            TBHC_Auth_Session::validate(
                $auth_token
            );

        if (is_wp_error($session)) {
            return $session;
        }

        $customer_id =
            (int) $session['customer']['id'];

        if ($customer_id <= 0) {
            return $unavailable();
        }

        // Read and validate the request.

        $body =
            TBHC_Auth_Security::read_json(
                $request
            );

        if (is_wp_error($body)) {
            return $body;
        }

        if (
            !TBHC_Auth_Security::allowed_fields(
                $body,
                ['cartToken']
            )
        ) {
            return $invalid();
        }

        $cart_token =
            $body['cartToken'] ?? null;

        if (
            !is_string($cart_token) ||
            strlen($cart_token) > 3500 ||
            preg_match(
                '/\A[A-Za-z0-9._~-]+\z/D',
                $cart_token
            ) !== 1
        ) {
            return $invalid();
        }

        // Verify WooCommerce compatibility.

        $utility =
            \Automattic\WooCommerce\StoreApi\Utilities\CartTokenUtils::class;

        if (
            !is_callable([
                $utility,
                'validate_cart_token'
            ]) ||
            !is_callable([
                $utility,
                'get_cart_token_payload'
            ])
        ) {
            return $unavailable();
        }

        try {

            if (
                !$utility::validate_cart_token(
                    $cart_token
                )
            ) {
                return $invalid();
            }

            $payload =
                $utility::get_cart_token_payload(
                    $cart_token
                );

            $guest_id =
                $payload['user_id'] ?? null;

            $expires_at =
                $payload['exp'] ?? 0;

            $issuer =
                $payload['iss'] ?? null;

            // Accept only guest Store API sessions.
            // Never migrate a native customer session.

            if (
                !is_string($guest_id) ||
                preg_match(
                    '/\At_[A-Za-z0-9_-]{16,64}\z/D',
                    $guest_id
                ) !== 1 ||
                $issuer !== 'store-api' ||
                !is_numeric($expires_at) ||
                (int) $expires_at <= time()
            ) {
                return $invalid();
            }

            $secret =
                defined('TBHC_CART_MIGRATION_SECRET')
                    ? constant(
                        'TBHC_CART_MIGRATION_SECRET'
                    )
                    : '';

            if (
                !is_string($secret) ||
                preg_match(
                    '/\A[a-f0-9]{64}\z/D',
                    $secret
                ) !== 1
            ) {
                return $unavailable();
            }

            $key = hex2bin($secret);

            if ($key === false) {
                return $unavailable();
            }

            // Stable across WooCommerce token rotation.

            $source_hash = hash_hmac(
                'sha256',
                'techbazar:wc-guest:v1:' .
                    get_current_blog_id() . ':' .
                    $guest_id,
                $key
            );

            $migration_key = hash_hmac(
                'sha256',
                'techbazar:wc-migration:v1:' .
                    $customer_id . ':' .
                    $source_hash,
                $key
            );

            return TBHC_Auth_Response::json([
                'sourceHash' => $source_hash,

                'migrationKey' => $migration_key,
            ]);

        } catch (Throwable $error) {

            return $unavailable();
        }
    }
}