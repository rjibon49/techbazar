<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Customer Account Data Repository
// ==========================================

final class TBHC_Auth_Account_Data {

    public const VERSION_OPTION =
        'tbhc_customer_data_db_version';

    public const SCHEMA_VERSION = '1.0.0';

    public const MAX_ITEMS = 100;

    private const MAX_REVISION = 9007199254740990;

    // ======================================
    // Database Configuration
    // ======================================

    public static function table(): string {

        global $wpdb;

        return $wpdb->prefix .
            'tbhc_customer_data';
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

    public static function ready(): bool {

        return get_option(
            self::VERSION_OPTION,
            ''
        ) === self::SCHEMA_VERSION;
    }

    public static function enabled(): bool {

        return TBHC_Auth_Config::configured() &&
            self::ready() &&
            defined('TBHC_AUTH_ACCOUNT_DATA_ENABLED') &&
            constant('TBHC_AUTH_ACCOUNT_DATA_ENABLED') === true;
    }

    // ======================================
    // Install Customer Data Table
    // ======================================

    public static function install(): bool {

        global $wpdb;

        require_once ABSPATH .
            'wp-admin/includes/upgrade.php';

        $table = self::table();

        $charset =
            $wpdb->get_charset_collate();

        $sql = "CREATE TABLE {$table} (
            user_id bigint(20) unsigned NOT NULL,
            resource varchar(16) NOT NULL,
            payload longtext NOT NULL,
            revision bigint(20) unsigned NOT NULL DEFAULT 0,
            updated_at bigint(20) unsigned NOT NULL,
            PRIMARY KEY  (user_id,resource)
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
            'user_id',
            'resource',
            'payload',
            'revision',
            'updated_at',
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

        $primary = [];

        foreach ((array) $indexes as $index) {

            if (
                $index['Key_name'] === 'PRIMARY' &&
                (int) $index['Non_unique'] === 0
            ) {

                $primary[
                    (int) $index['Seq_in_index']
                ] = $index['Column_name'];
            }
        }

        ksort($primary);

        return array_values($primary) === [
            'user_id',
            'resource',
        ];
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
    // Delete Data for Deleted Customers
    // ======================================

    public static function delete_user_data(
        int $user_id
    ): void {

        global $wpdb;

        if (self::ready()) {

            $wpdb->delete(
                self::table(),
                ['user_id' => $user_id],
                ['%d']
            );
        }
    }

    // ======================================
    // Safe Account Data Errors
    // ======================================

    private static function error(
        string $code,
        string $message,
        int $status
    ): WP_Error {

        return new WP_Error(
            $code,
            $message,
            ['status' => $status]
        );
    }

    private static function unavailable():
        WP_Error {

        return self::error(
            'AUTH_UNAVAILABLE',
            'Account storage is temporarily unavailable.',
            503
        );
    }

    private static function invalid():
        WP_Error {

        return self::error(
            'INVALID_INPUT',
            'Invalid account data.',
            400
        );
    }

    private static function conflict():
        WP_Error {

        return self::error(
            'ACCOUNT_DATA_CONFLICT',
            'Account data has changed. Refresh before retrying.',
            409
        );
    }

    // ======================================
    // Resolve Authenticated Customer
    // ======================================

    private static function customer_id(
        WP_REST_Request $request
    ): int|WP_Error {

        if (
            !self::enabled() ||
            !class_exists('WooCommerce')
        ) {

            return self::unavailable();
        }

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

        return (int) $session['customer']['id'];
    }

    // ======================================
    // Common Input Validation
    // ======================================

    private static function product_id(
        mixed $id
    ): bool {

        return is_int($id) &&
            $id > 0 &&
            $id <= 9007199254740991;
    }

    private static function text(
        mixed $value,
        int $max
    ): bool {

        return is_string($value) &&
            $value !== '' &&
            strlen($value) <= $max &&
            trim($value) === $value &&
            preg_match(
                '/[\x00-\x1F\x7F]/',
                $value
            ) === 0;
    }

    // ======================================
    // Default Resource Payload
    // ======================================

    private static function empty_payload(
        string $resource
    ): array {

        return $resource === 'cart'
            ? [
                'items' => [],
                'coupons' => [],
            ]
            : [
                'items' => [],
            ];
    }

    // ======================================
    // Read Customer Account Data
    // ======================================

    private static function read(
        int $id,
        string $resource
    ): array|WP_Error {

        global $wpdb;

        $table = self::table();

        $row = $wpdb->get_row(
            $wpdb->prepare(
                "SELECT
                    payload,
                    revision,
                    updated_at
                 FROM {$table}
                 WHERE user_id = %d
                 AND resource = %s",
                $id,
                $resource
            ),
            ARRAY_A
        );

        if ($wpdb->last_error !== '') {
            return self::unavailable();
        }

        // A new customer does not require
        // an existing database record.

        if ($row === null) {

            return [
                'revision' => 0,

                'updatedAt' => null,

                ...self::empty_payload($resource),
            ];
        }

        $payload = json_decode(
            $row['payload'],
            true
        );

        if (
            !is_array($payload) ||
            !isset($payload['items']) ||
            !is_array($payload['items']) ||
            (
                $resource === 'cart' &&
                (
                    !isset($payload['coupons']) ||
                    !is_array($payload['coupons'])
                )
            )
        ) {

            return self::unavailable();
        }

        return [
            ...$payload,

            'revision' =>
                (int) $row['revision'],

            'updatedAt' =>
                gmdate(
                    'Y-m-d\TH:i:s\Z',
                    (int) $row['updated_at']
                ),
        ];
    }

    // ======================================
    // Atomic Revision-Based Write
    // ======================================

    private static function write(
        int $id,
        string $resource,
        int $revision,
        array $payload
    ): array|WP_Error {

        global $wpdb;

        $table = self::table();

        $json = wp_json_encode(
            $payload
        );

        if (
            !is_string($json) ||
            strlen($json) >
                TBHC_Auth_Config::MAXIMUM_BODY_BYTES
        ) {

            return self::invalid();
        }

        $now = time();

        // Initialize an empty row without
        // replacing existing customer data.

        $initialized = $wpdb->query(
            $wpdb->prepare(
                "INSERT INTO {$table}
                (
                    user_id,
                    resource,
                    payload,
                    revision,
                    updated_at
                )
                VALUES (%d, %s, %s, 0, %d)
                ON DUPLICATE KEY UPDATE
                    revision = revision",
                $id,
                $resource,
                wp_json_encode(
                    self::empty_payload($resource)
                ),
                $now
            )
        );

        if ($initialized === false) {
            return self::unavailable();
        }

        // Compare-and-swap update:
        // only the expected revision may
        // modify the stored resource.

        $result = $wpdb->query(
            $wpdb->prepare(
                "UPDATE {$table}
                 SET payload = %s,
                     revision = revision + 1,
                     updated_at = %d
                 WHERE user_id = %d
                 AND resource = %s
                 AND revision = %d",
                $json,
                $now,
                $id,
                $resource,
                $revision
            )
        );

        if ($result === false) {
            return self::unavailable();
        }

        if ($result !== 1) {
            return self::conflict();
        }

        return [
            ...$payload,

            'revision' => $revision + 1,

            'updatedAt' =>
                gmdate(
                    'Y-m-d\TH:i:s\Z',
                    $now
                ),
        ];
    }

    // ======================================
    // Validate Cart Snapshot
    // ======================================

    private static function cart_payload(
        array $body
    ): array|WP_Error {

        if (
            !TBHC_Auth_Security::allowed_fields(
                $body,
                [
                    'revision',
                    'items',
                    'coupons',
                ]
            ) ||
            !is_array($body['items'] ?? null) ||
            count($body['items']) > self::MAX_ITEMS ||
            !is_array($body['coupons'] ?? null) ||
            count($body['coupons']) > 20
        ) {

            return self::invalid();
        }

        $items = [];

        $seen = [];

        foreach ($body['items'] as $item) {

            if (!$item instanceof stdClass) {
                return self::invalid();
            }

            $item = get_object_vars($item);

            if (
                !TBHC_Auth_Security::allowed_fields(
                    $item,
                    [
                        'id',
                        'quantity',
                        'variation',
                    ]
                ) ||
                !self::product_id(
                    $item['id'] ?? null
                ) ||
                !is_int(
                    $item['quantity'] ?? null
                ) ||
                $item['quantity'] < 1 ||
                $item['quantity'] > 9999
            ) {

                return self::invalid();
            }

            $variation = array_key_exists(
                'variation',
                $item
            )
                ? $item['variation']
                : [];

            if (
                !is_array($variation) ||
                count($variation) > 30
            ) {

                return self::invalid();
            }

            $attributes = [];

            foreach ($variation as $attribute) {

                if (
                    !$attribute instanceof stdClass ||
                    !TBHC_Auth_Security::allowed_fields(
                        get_object_vars($attribute),
                        ['attribute', 'value']
                    ) ||
                    !self::text(
                        $attribute->attribute ?? null,
                        800
                    ) ||
                    !self::text(
                        $attribute->value ?? null,
                        2000
                    ) ||
                    array_key_exists(
                        $attribute->attribute,
                        $attributes
                    )
                ) {

                    return self::invalid();
                }

                $attributes[
                    $attribute->attribute
                ] = $attribute->value;
            }

            // Normalize attribute ordering so
            // identical variations share a key.

            ksort(
                $attributes,
                SORT_STRING
            );

            $normalized = [];

            foreach (
                $attributes as $name => $value
            ) {

                $normalized[] = [

                    'attribute' =>
                        (string) $name,

                    'value' => $value,
                ];
            }

            $key = hash(
                'sha256',
                wp_json_encode([
                    $item['id'],
                    $normalized,
                ])
            );

            // Incoming snapshots must not
            // contain duplicate cart lines.

            if (isset($seen[$key])) {
                return self::invalid();
            }

            $seen[$key] = true;

            $items[] = [

                'id' => $item['id'],

                'quantity' =>
                    $item['quantity'],

                'variation' =>
                    $normalized,
            ];
        }

        // ==================================
        // Validate Coupon Codes
        // ==================================

        $coupons = [];

        foreach ($body['coupons'] as $code) {

            if (!self::text($code, 800)) {
                return self::invalid();
            }

            $coupons[] = $code;
        }

        return [
            'items' => $items,

            'coupons' =>
                array_values(
                    array_unique($coupons)
                ),
        ];
    }

    // ======================================
    // Validate Wishlist Snapshot
    // ======================================

    private static function wishlist_payload(
        array $body,
        array $current
    ): array|WP_Error {

        if (
            !TBHC_Auth_Security::allowed_fields(
                $body,
                [
                    'revision',
                    'productIds',
                ]
            ) ||
            !is_array(
                $body['productIds'] ?? null
            ) ||
            count($body['productIds']) >
                self::MAX_ITEMS
        ) {

            return self::invalid();
        }

        // Preserve existing added timestamps.

        $existing = [];

        foreach ($current['items'] as $item) {

            $existing[
                $item['id']
            ] = $item['addedAt'];
        }

        $items = [];

        $now = gmdate(
            'Y-m-d\TH:i:s\Z'
        );

        foreach ($body['productIds'] as $id) {

            if (!self::product_id($id)) {
                return self::invalid();
            }

            // Product ID is the deduplication key.

            $items[$id] = [

                'id' => $id,

                'addedAt' =>
                    $existing[$id] ?? $now,
            ];
        }

        return [
            'items' =>
                array_values($items),
        ];
    }

    // ======================================
    // Shared Account Data Handler
    // ======================================

    private static function handle(
        WP_REST_Request $request,
        string $resource
    ): WP_REST_Response|WP_Error {

        $id = self::customer_id(
            $request
        );

        if (is_wp_error($id)) {
            return $id;
        }

        $current = self::read(
            $id,
            $resource
        );

        if (is_wp_error($current)) {
            return $current;
        }

        // Read-only resource request.

        if (
            $request->get_method() === 'GET'
        ) {

            return TBHC_Auth_Response::json(
                $current
            );
        }

        // Validate resource mutation.

        $body =
            TBHC_Auth_Security::read_json(
                $request
            );

        if (is_wp_error($body)) {
            return $body;
        }

        $revision =
            $body['revision'] ?? null;

        if (
            !is_int($revision) ||
            $revision < 0 ||
            $revision > self::MAX_REVISION
        ) {

            return self::invalid();
        }

        if (
            $current['revision'] !== $revision
        ) {

            return self::conflict();
        }

        $payload = $resource === 'cart'

            ? self::cart_payload($body)

            : self::wishlist_payload(
                $body,
                $current
            );

        if (is_wp_error($payload)) {
            return $payload;
        }

        $saved = self::write(
            $id,
            $resource,
            $revision,
            $payload
        );

        return is_wp_error($saved)

            ? $saved

            : TBHC_Auth_Response::json($saved);
    }

    // ======================================
    // Customer Cart Endpoint
    // ======================================

    public static function cart(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        return self::handle(
            $request,
            'cart'
        );
    }

    // ======================================
    // Customer Wishlist Endpoint
    // ======================================

    public static function wishlist(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        return self::handle(
            $request,
            'wishlist'
        );
    }
}