<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Customer Address Management
// ==========================================

final class TBHC_Auth_Addresses {

    private const ADDRESS_FIELDS = [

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

    // ======================================
    // Feature Availability
    // ======================================

    public static function enabled(): bool {

        return
            TBHC_Auth_Config::configured() &&
            defined('TBHC_AUTH_ADDRESSES_ENABLED') &&
            TBHC_AUTH_ADDRESSES_ENABLED === true &&
            class_exists('WC_Customer');
    }

    // ======================================
    // Common Errors
    // ======================================

    private static function unavailable(): WP_Error {

        return new WP_Error(
            'AUTH_UNAVAILABLE',
            'Customer address service unavailable.',
            ['status' => 503]
        );
    }

    private static function invalid(): WP_Error {

        return new WP_Error(
            'INVALID_INPUT',
            'Invalid customer address information.',
            ['status' => 400]
        );
    }

    // ======================================
    // Resolve Authenticated Customer
    // ======================================

    private static function customer_id(
        WP_REST_Request $request
    ): int|WP_Error {

        if (!self::enabled()) {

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

        if (
            ($session['authenticated'] ?? false) !== true ||
            empty($session['customer']['id'])
        ) {

            return new WP_Error(
                'AUTH_REQUIRED',
                'Please sign in.',
                ['status' => 401]
            );
        }

        $customer_id =
            (int) $session['customer']['id'];

        $user = get_user_by(
            'id',
            $customer_id
        );

        if (
            !$user instanceof WP_User ||
            !TBHC_Auth_Customer::is_customer(
                $user
            )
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
    // Validate Address Text
    // ======================================

    private static function valid_text(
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
    // Validate and Normalize Address
    // ======================================

    private static function normalize_address(
        mixed $address,
        bool $billing
    ): array|WP_Error {

        if (!$address instanceof stdClass) {

            return self::invalid();
        }

        $input =
            get_object_vars($address);

        $limits =
            self::ADDRESS_FIELDS;

        if ($billing) {

            $limits['email'] = 254;

            $limits['phone'] = 14;
        }

        if (
            count($input) !== count($limits) ||
            !TBHC_Auth_Security::allowed_fields(
                $input,
                array_keys($limits)
            )
        ) {

            return self::invalid();
        }

        $required = [

            'first_name',
            'last_name',
            'address_1',
            'city',
            'state',
            'country',
        ];

        $normalized = [];

        foreach (
            $limits as $key => $maximum
        ) {

            if (
                !array_key_exists(
                    $key,
                    $input
                ) ||
                !self::valid_text(
                    $input[$key],
                    $maximum,
                    in_array(
                        $key,
                        $required,
                        true
                    )
                )
            ) {

                return self::invalid();
            }

            $value = sanitize_text_field(
                trim($input[$key])
            );

            if (
                in_array(
                    $key,
                    $required,
                    true
                ) &&
                $value === ''
            ) {

                return self::invalid();
            }

            $normalized[$key] = $value;
        }

        // Bangladesh-only checkout.

        if (
            $normalized['country'] !== 'BD'
        ) {

            return self::invalid();
        }

        // Validate authoritative WooCommerce
        // district configuration.

        if (
            !function_exists('WC') ||
            !WC()->countries
        ) {

            return self::unavailable();
        }

        $states =
            WC()->countries->get_states('BD');

        if (
            !is_array($states) ||
            !array_key_exists(
                $normalized['state'],
                $states
            )
        ) {

            return self::invalid();
        }

        if ($billing) {

            $email = trim(
                $input['email']
            );

            if (!is_email($email)) {

                return self::invalid();
            }

            $normalized['email'] =
                sanitize_email($email);

            $phone = trim(
                $input['phone']
            );

            if (
                preg_match(
                    '/^(?:\+880|880|0)1[3-9][0-9]{8}$/D',
                    $phone
                ) !== 1
            ) {

                return self::invalid();
            }

            $normalized['phone'] = $phone;
        }

        return $normalized;
    }

    // ======================================
    // Serialize WooCommerce Address
    // ======================================

    private static function serialize_address(
        WC_Customer $customer,
        string $type
    ): array {

        $fields =
            self::ADDRESS_FIELDS;

        if ($type === 'billing') {

            $fields['email'] = 254;

            $fields['phone'] = 100;
        }

        $address = [];

        foreach (
            array_keys($fields) as $field
        ) {

            $getter =
                'get_' . $type . '_' . $field;

            $address[$field] =
                (string) $customer->{$getter}(
                    'edit'
                );
        }

        return $address;
    }

    // ======================================
    // Address Response
    // ======================================

    private static function response(
        WC_Customer $customer
    ): WP_REST_Response {

        return TBHC_Auth_Response::json([

            'ownerId' =>
                (int) $customer->get_id(),

            'billing_address' =>
                self::serialize_address(
                    $customer,
                    'billing'
                ),

            'shipping_address' =>
                self::serialize_address(
                    $customer,
                    'shipping'
                ),
        ]);
    }

    // ======================================
    // GET — Retrieve Saved Addresses
    // ======================================

    public static function get_addresses(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        $customer_id =
            self::customer_id($request);

        if (is_wp_error($customer_id)) {

            return $customer_id;
        }

        try {

            $customer = new WC_Customer(
                $customer_id
            );

            if (
                (int) $customer->get_id() !==
                $customer_id
            ) {

                return self::unavailable();
            }

            return self::response(
                $customer
            );

        } catch (Throwable $error) {

            return self::unavailable();
        }
    }

    // ======================================
    // POST — Save Permanent Addresses
    // ======================================

    public static function save_addresses(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        $customer_id =
            self::customer_id($request);

        if (is_wp_error($customer_id)) {

            return $customer_id;
        }

        $input =
            TBHC_Auth_Security::read_json(
                $request
            );

        if (is_wp_error($input)) {

            return $input;
        }

        if (
            count($input) !== 3 ||
            !TBHC_Auth_Security::allowed_fields(
                $input,
                [
                    'billing_address',
                    'shipping_address',
                    'save_to_account',
                ]
            ) ||
            ($input['save_to_account'] ?? false) !== true
        ) {

            return self::invalid();
        }

        $billing =
            self::normalize_address(
                $input['billing_address'] ?? null,
                true
            );

        if (is_wp_error($billing)) {

            return $billing;
        }

        $shipping =
            self::normalize_address(
                $input['shipping_address'] ?? null,
                false
            );

        if (is_wp_error($shipping)) {

            return $shipping;
        }

        // Revalidate the session immediately
        // before modifying customer data.

        $current_customer =
            self::customer_id($request);

        if (is_wp_error($current_customer)) {

            return $current_customer;
        }

        if (
            $current_customer !==
            $customer_id
        ) {

            return new WP_Error(
                'SESSION_EXPIRED',
                'Your customer session has changed.',
                ['status' => 401]
            );
        }

        try {

            $customer = new WC_Customer(
                $customer_id
            );

            if (
                (int) $customer->get_id() !==
                $customer_id
            ) {

                return self::unavailable();
            }

            // Update billing address only.

            foreach (
                $billing as $key => $value
            ) {

                $setter =
                    'set_billing_' . $key;

                $customer->{$setter}(
                    $value
                );
            }

            // Update shipping address only.

            foreach (
                $shipping as $key => $value
            ) {

                $setter =
                    'set_shipping_' . $key;

                $customer->{$setter}(
                    $value
                );
            }

            // Persist using WooCommerce CRUD.

            $saved_id =
                $customer->save();

            if (
                (int) $saved_id !==
                $customer_id
            ) {

                return self::unavailable();
            }

            // Re-read the persisted customer.

            $saved_customer =
                new WC_Customer(
                    $customer_id
                );

            $saved_billing =
                self::serialize_address(
                    $saved_customer,
                    'billing'
                );

            $saved_shipping =
                self::serialize_address(
                    $saved_customer,
                    'shipping'
                );

            if (
                $saved_billing !== $billing ||
                $saved_shipping !== $shipping
            ) {

                return self::unavailable();
            }

            return self::response(
                $saved_customer
            );

        } catch (Throwable $error) {

            return self::unavailable();
        }
    }

    // ======================================
    // Unified Address Endpoint
    // ======================================

    public static function handle(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        switch ($request->get_method()) {

            case 'GET':

                return self::get_addresses(
                    $request
                );

            case 'POST':

                return self::save_addresses(
                    $request
                );

            default:

                return new WP_Error(
                    'METHOD_NOT_ALLOWED',
                    'Unsupported request method.',
                    ['status' => 405]
                );
        }
    }
}