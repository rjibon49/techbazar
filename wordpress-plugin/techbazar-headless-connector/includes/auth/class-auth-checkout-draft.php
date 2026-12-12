<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Private Customer Checkout Draft
// ==========================================

final class TBHC_Auth_Checkout_Draft {

    public const SCHEMA_VERSION = '1.0.0';

    public const VERSION_OPTION =
        'tbhc_checkout_draft_db_version';

    private const MAX_REVISION =
        9007199254740990;

    private const MAX_BODY_BYTES = 16384;

    // ======================================
    // Database Table
    // ======================================

    private static function table(): string {

        global $wpdb;

        return $wpdb->prefix .
            'tbhc_checkout_drafts';
    }

    // ======================================
    // Initialize Lifecycle
    // ======================================

    public static function init(): void {

        add_action(
            'admin_init',
            [self::class, 'maybe_install']
        );

        add_action(
            'deleted_user',
            [self::class, 'delete_customer']
        );
    }

    public static function maybe_install(): void {

        if (!current_user_can('manage_options')) {
            return;
        }

        if (!self::ready()) {
            self::install();
        }
    }

    // ======================================
    // Install Database
    // ======================================

    public static function install(): void {

        global $wpdb;

        require_once ABSPATH .
            'wp-admin/includes/upgrade.php';

        $table = self::table();

        $charset =
            $wpdb->get_charset_collate();

        $sql = "CREATE TABLE {$table} (
            user_id bigint(20) unsigned NOT NULL,
            revision bigint(20) unsigned NOT NULL DEFAULT 0,
            payload longtext NULL,
            updated_at datetime NULL,
            PRIMARY KEY  (user_id)
        ) ENGINE=InnoDB {$charset};";

        dbDelta($sql);

        if (self::verify_table()) {

            update_option(
                self::VERSION_OPTION,
                self::SCHEMA_VERSION,
                false
            );
        }
    }

    // ======================================
    // Verify Database Table
    // ======================================

    public static function verify_table(): bool {

        global $wpdb;

        $table = self::table();

        $exists = $wpdb->get_var(
            $wpdb->prepare(
                'SHOW TABLES LIKE %s',
                $wpdb->esc_like($table)
            )
        );

        if ($exists !== $table) {
            return false;
        }

        $columns = $wpdb->get_col(
            "SHOW COLUMNS FROM {$table}"
        );

        if (
            !is_array($columns) ||
            count(array_diff(
                [
                    'user_id',
                    'revision',
                    'payload',
                    'updated_at',
                ],
                $columns
            )) > 0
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

        $primary = array_values(
            array_filter(
                $indexes,
                static function ($index): bool {
                    return
                        ($index['Key_name'] ?? '') ===
                        'PRIMARY';
                }
            )
        );

        return
            count($primary) === 1 &&
            $primary[0]['Column_name'] ===
                'user_id';
    }

    public static function ready(): bool {

        return get_option(
            self::VERSION_OPTION,
            ''
        ) === self::SCHEMA_VERSION;
    }

    // ======================================
    // Feature Availability
    // ======================================

    public static function enabled(): bool {

        return
            !is_multisite() &&
            TBHC_Auth_Config::configured() &&
            defined('TBHC_AUTH_CHECKOUT_DRAFT_ENABLED') &&
            TBHC_AUTH_CHECKOUT_DRAFT_ENABLED === true &&
            self::ready();
    }

    // ======================================
    // Common Errors
    // ======================================

    private static function unavailable(): WP_Error {

        return new WP_Error(
            'AUTH_UNAVAILABLE',
            'Checkout draft service unavailable.',
            ['status' => 503]
        );
    }

    private static function invalid(): WP_Error {

        return new WP_Error(
            'INVALID_INPUT',
            'Invalid checkout draft information.',
            ['status' => 400]
        );
    }

    private static function conflict(): WP_Error {

        return new WP_Error(
            'CHECKOUT_DRAFT_CONFLICT',
            'Checkout information changed on another device. Refresh before saving.',
            ['status' => 409]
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

        $customer_id =
            (int) ($session['customer']['id'] ?? 0);

        if ($customer_id <= 0) {

            return new WP_Error(
                'AUTH_REQUIRED',
                'Please sign in.',
                ['status' => 401]
            );
        }

        $user = get_user_by(
            'id',
            $customer_id
        );

        if (
            !$user instanceof WP_User ||
            !TBHC_Auth_Customer::is_customer($user)
        ) {

            return new WP_Error(
                'ACCOUNT_UNAVAILABLE',
                'Customer account unavailable.',
                ['status' => 403]
            );
        }

        return $customer_id;
    }

    // ======================================
    // Validate Text
    // ======================================

    private static function text(
        mixed $value,
        int $maximum,
        bool $required = false
    ): bool {

        if (!is_string($value)) {
            return false;
        }

        if (
            preg_match(
                '/[\x00-\x1F\x7F]/u',
                $value
            ) !== 0
        ) {
            return false;
        }

        $length = preg_match_all(
            '/./us',
            $value
        );

        if (
            $length === false ||
            $length > $maximum
        ) {
            return false;
        }

        if (
            $required &&
            trim($value) === ''
        ) {
            return false;
        }

        return true;
    }

    // ======================================
    // Validate Address
    // ======================================

    private static function address(
        mixed $value,
        bool $billing
    ): bool {

        if (!$value instanceof stdClass) {
            return false;
        }

        $fields = get_object_vars($value);

        $limits = [

            'first_name' => 100,

            'last_name' => 100,

            'company' => 100,

            'address_1' => 200,

            'address_2' => 200,

            'city' => 100,

            'state' => 100,

            'postcode' => 20,

            'country' => 2,
        ];

        if ($billing) {

            $limits['email'] = 254;

            $limits['phone'] = 14;
        }

        if (
            count($fields) !== count($limits) ||
            !TBHC_Auth_Security::allowed_fields(
                $fields,
                array_keys($limits)
            )
        ) {
            return false;
        }

        $required = [

            'first_name',

            'last_name',

            'address_1',

            'city',

            'state',

            'country',
        ];

        foreach ($limits as $key => $maximum) {

            if (
                !array_key_exists($key, $fields) ||
                !self::text(
                    $fields[$key],
                    $maximum,
                    in_array(
                        $key,
                        $required,
                        true
                    )
                )
            ) {
                return false;
            }
        }

        if ($fields['country'] !== 'BD') {
            return false;
        }

        // Verify the district using WooCommerce's
        // authoritative country configuration.

        if (
            !function_exists('WC') ||
            !WC()->countries
        ) {
            return false;
        }

        $states =
            WC()->countries->get_states('BD');

        if (
            !is_array($states) ||
            !array_key_exists(
                $fields['state'],
                $states
            )
        ) {
            return false;
        }

        if ($billing) {

            if (!is_email($fields['email'])) {
                return false;
            }

            if (
                preg_match(
                    '/^(?:\+880|880|0)1[3-9][0-9]{8}$/D',
                    $fields['phone']
                ) !== 1
            ) {
                return false;
            }
        }

        return true;
    }

    // ======================================
    // Validate Shipping Methods
    // ======================================

    private static function shipping_methods(
        mixed $methods
    ): bool {

        if (
            !is_array($methods) ||
            count($methods) > 100
        ) {
            return false;
        }

        $packages = [];

        foreach ($methods as $method) {

            if (!$method instanceof stdClass) {
                return false;
            }

            $fields =
                get_object_vars($method);

            if (
                count($fields) !== 2 ||
                !TBHC_Auth_Security::allowed_fields(
                    $fields,
                    ['package_id', 'rate_id']
                )
            ) {
                return false;
            }

            $package =
                $fields['package_id'] ?? null;

            $rate =
                $fields['rate_id'] ?? null;

            if (
                !is_int($package) ||
                $package < 0 ||
                $package > 9007199254740991 ||
                !self::text($rate, 200, true)
            ) {
                return false;
            }

            if (isset($packages[$package])) {
                return false;
            }

            $packages[$package] = true;
        }

        return true;
    }

    // ======================================
    // Validate Complete Draft
    // ======================================

    private static function validate_draft(
        mixed $draft
    ): bool {

        if (!$draft instanceof stdClass) {
            return false;
        }

        $fields =
            get_object_vars($draft);

        $allowed = [

            'billing_address',

            'shipping_address',

            'separate_shipping',

            'shipping_methods',

            'customer_note',

            'accept_terms',
        ];

        if (
            count($fields) !== count($allowed) ||
            !TBHC_Auth_Security::allowed_fields(
                $fields,
                $allowed
            )
        ) {
            return false;
        }

        if (
            !self::address(
                $fields['billing_address'],
                true
            ) ||
            !self::address(
                $fields['shipping_address'],
                false
            )
        ) {
            return false;
        }

        if (
            !is_bool($fields['separate_shipping']) ||
            !is_bool($fields['accept_terms'])
        ) {
            return false;
        }

        if (
            !self::shipping_methods(
                $fields['shipping_methods']
            )
        ) {
            return false;
        }

        $note = $fields['customer_note'];

        if (!is_string($note)) {
            return false;
        }

        $length = preg_match_all(
            '/./us',
            $note
        );

        if (
            $length === false ||
            $length > 1000 ||
            preg_match(
                '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u',
                $note
            ) !== 0
        ) {
            return false;
        }

        return true;
    }

    // ======================================
    // Read Customer Draft
    // ======================================

    private static function read(
        int $customer_id
    ): array|WP_Error {

        global $wpdb;

        $table = self::table();

        $row = $wpdb->get_row(
            $wpdb->prepare(
                "SELECT revision, payload, updated_at
                FROM {$table}
                WHERE user_id = %d
                LIMIT 1",
                $customer_id
            ),
            ARRAY_A
        );

        if ($wpdb->last_error !== '') {
            return self::unavailable();
        }

        if (!$row) {

            return [

                'ownerId' => $customer_id,

                'revision' => 0,

                'draft' => null,

                'updatedAt' => null,
            ];
        }

        $draft = null;

        if ($row['payload'] !== null) {

            try {

                $draft = json_decode(
                    $row['payload'],
                    false,
                    32,
                    JSON_THROW_ON_ERROR
                );

            } catch (JsonException $error) {

                return self::unavailable();
            }

            if (!$draft instanceof stdClass) {
                return self::unavailable();
            }

            // Restoring a draft must not be treated
            // as fresh terms acceptance or shipping
            // confirmation.

            $draft->accept_terms = false;

            $draft->shipping_methods = [];
        }

        return [

            'ownerId' => $customer_id,

            'revision' =>
                (int) $row['revision'],

            'draft' => $draft,

            'updatedAt' =>
                $row['updated_at'] !== null
                    ? str_replace(
                        ' ',
                        'T',
                        $row['updated_at']
                    ) . 'Z'
                    : null,
        ];
    }

    // ======================================
    // Save Customer Draft
    // ======================================

    private static function save(
        int $customer_id,
        int $revision,
        stdClass $draft
    ): array|WP_Error {

        global $wpdb;

        $table = self::table();

        if (
            $revision < 0 ||
            $revision >= self::MAX_REVISION
        ) {
            return self::invalid();
        }

        // Draft storage is not final checkout
        // authorization. Terms and shipping must
        // be confirmed again before order creation.

        $draft->accept_terms = false;

        $draft->shipping_methods = [];

        if (!$draft->separate_shipping) {

            $shipping = clone
                $draft->billing_address;

            unset(
                $shipping->email,
                $shipping->phone
            );

            $draft->shipping_address =
                $shipping;
        }

        $payload = wp_json_encode($draft);

        if (
            !is_string($payload) ||
            strlen($payload) >
                self::MAX_BODY_BYTES
        ) {
            return self::invalid();
        }

        // Initialize the customer record without
        // overwriting any existing revision.

        $initialized = $wpdb->query(
            $wpdb->prepare(
                "INSERT INTO {$table}
                    (user_id, revision, payload, updated_at)
                VALUES (%d, 0, NULL, NULL)
                ON DUPLICATE KEY UPDATE
                    user_id = user_id",
                $customer_id
            )
        );

        if ($initialized === false) {
            return self::unavailable();
        }

        $updated_at = gmdate(
            'Y-m-d H:i:s'
        );

        // Atomic compare-and-swap update.

        $updated = $wpdb->query(
            $wpdb->prepare(
                "UPDATE {$table}
                SET
                    payload = %s,
                    revision = revision + 1,
                    updated_at = %s
                WHERE
                    user_id = %d
                    AND revision = %d",
                $payload,
                $updated_at,
                $customer_id,
                $revision
            )
        );

        if ($updated === false) {
            return self::unavailable();
        }

        if ($updated !== 1) {
            return self::conflict();
        }

        return [

            'ownerId' => $customer_id,

            'revision' => $revision + 1,

            'draft' => $draft,

            'updatedAt' =>
                str_replace(
                    ' ',
                    'T',
                    $updated_at
                ) . 'Z',
        ];
    }

    // ======================================
    // REST Endpoint
    // ======================================

    public static function handle(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        $customer_id =
            self::customer_id($request);

        if (is_wp_error($customer_id)) {
            return $customer_id;
        }

        if ($request->get_method() === 'GET') {

            $result =
                self::read($customer_id);

        } elseif (
            $request->get_method() === 'POST'
        ) {

            $input =
                TBHC_Auth_Security::read_json(
                    $request
                );

            if (is_wp_error($input)) {
                return $input;
            }

            if (
                count($input) !== 2 ||
                !TBHC_Auth_Security::allowed_fields(
                    $input,
                    ['revision', 'draft']
                ) ||
                !isset($input['revision']) ||
                !is_int($input['revision']) ||
                !self::validate_draft(
                    $input['draft'] ?? null
                )
            ) {
                return self::invalid();
            }

            // Revalidate authentication immediately
            // before persisting private data.

            $current_customer =
                self::customer_id($request);

            if (is_wp_error($current_customer)) {
                return $current_customer;
            }

            if (
                $current_customer !==
                $customer_id
            ) {
                return self::conflict();
            }

            $result = self::save(
                $customer_id,
                $input['revision'],
                $input['draft']
            );

        } else {

            return new WP_Error(
                'METHOD_NOT_ALLOWED',
                'Unsupported request method.',
                ['status' => 405]
            );
        }

        if (is_wp_error($result)) {
            return $result;
        }

        return TBHC_Auth_Response::json(
            $result
        );
    }

    // ======================================
    // Delete Draft with Customer Account
    // ======================================

    public static function delete_customer(
        int $customer_id
    ): void {

        global $wpdb;

        if (!self::ready()) {
            return;
        }

        $wpdb->delete(
            self::table(),
            ['user_id' => $customer_id],
            ['%d']
        );
    }
}