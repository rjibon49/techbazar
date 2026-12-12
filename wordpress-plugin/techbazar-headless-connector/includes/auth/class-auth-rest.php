<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Authentication REST API
// ==========================================

final class TBHC_Auth_REST {

    public static function init(): void {

        add_action(
            'rest_api_init',
            [self::class, 'register_routes']
        );

        add_filter(
            'rest_post_dispatch',
            [self::class, 'protect_auth_responses'],
            100,
            3
        );
    }

    // ======================================
    // Register Private Routes
    // ======================================

    public static function register_routes(): void {

        $permission = [
            TBHC_Auth_Security::class,
            'authorize_service'
        ];

        $routes = [

            '/auth/health' => [
                WP_REST_Server::READABLE,
                [self::class, 'health'],
            ],

            '/auth/session' => [
                WP_REST_Server::READABLE,
                [self::class, 'session'],
            ],

            '/auth/session/revoke' => [
                WP_REST_Server::CREATABLE,
                [self::class, 'revoke_session'],
            ],

            '/auth/register' => [
                WP_REST_Server::CREATABLE,
                [
                    TBHC_Auth_Pending_Registration::class,
                    'register',
                ],
            ],

            '/auth/login' => [
                WP_REST_Server::CREATABLE,
                [
                    TBHC_Auth_Login::class,
                    'login',
                ],
            ],

            '/auth/logout-all' => [
                WP_REST_Server::CREATABLE,
                [
                    TBHC_Auth_Login::class,
                    'logout_all',
                ],
            ],

            '/auth/verify-email' => [
                WP_REST_Server::CREATABLE,
                [
                    TBHC_Auth_Pending_Registration::class,
                    'verify_email',
                ],
            ],

            '/auth/resend-verification' => [
                WP_REST_Server::CREATABLE,
                [
                    TBHC_Auth_Pending_Registration::class,
                    'resend_verification',
                ],
            ],

            '/auth/forgot-password' => [
                WP_REST_Server::CREATABLE,
                [
                    TBHC_Auth_Recovery::class,
                    'forgot_password',
                ],
            ],

            '/auth/reset-password' => [
                WP_REST_Server::CREATABLE,
                [
                    TBHC_Auth_Recovery::class,
                    'reset_customer_password',
                ],
            ],

            '/auth/account/cart' => [
                ['GET', 'POST'],
                [
                    TBHC_Auth_Account_Data::class,
                    'cart',
                ],
            ],

            '/auth/account/wishlist' => [
                ['GET', 'POST'],
                [
                    TBHC_Auth_Account_Data::class,
                    'wishlist',
                ],
            ],

            '/auth/account/cart/migration-identity' => [
                WP_REST_Server::CREATABLE,
                [
                    TBHC_Auth_Cart_Migration::class,
                    'resolve_identity',
                ],
            ],

            '/auth/account/cart/migration-status' => [
                WP_REST_Server::CREATABLE,
                [
                    TBHC_Auth_Account_Data::class,
                    'cart_migration_status',
                ],
            ],

            '/auth/account/cart/migrate' => [
                WP_REST_Server::CREATABLE,
                [
                    TBHC_Auth_Account_Data::class,
                    'commit_cart_migration',
                ],
            ],

            // Permanent WooCommerce addresses.

            '/auth/account/addresses' => [
                ['GET', 'POST'],
                [
                    TBHC_Auth_Addresses::class,
                    'handle',
                ],
            ],

            // Private checkout draft.

            '/auth/account/checkout-draft' => [
                ['GET', 'POST'],
                [
                    TBHC_Auth_Checkout_Draft::class,
                    'handle',
                ],
            ],
        ];

        foreach ($routes as $route => $definition) {

            register_rest_route(
                TBHC_Auth_Config::REST_NAMESPACE,
                $route,
                [
                    'methods' =>
                        $definition[0],

                    'callback' =>
                        $definition[1],

                    'permission_callback' =>
                        $permission,
                ]
            );
        }
    }

    // ======================================
    // Authentication Health
    // ======================================

    public static function health(
        WP_REST_Request $request
    ): WP_REST_Response {

        if (!class_exists('WooCommerce')) {

            return TBHC_Auth_Response::json(
                [
                    'error' =>
                        'Authentication is temporarily unavailable.',

                    'code' =>
                        'AUTH_UNAVAILABLE',
                ],
                503
            );
        }

        $database_ready =
            TBHC_Auth_Database::ready() &&
            TBHC_Auth_Database::verify_table();

        $challenge_ready =
            TBHC_Auth_Challenge::ready() &&
            TBHC_Auth_Challenge::verify_table();

        $account_data_ready =
            TBHC_Auth_Account_Data::ready() &&
            TBHC_Auth_Account_Data::verify_table();

        $cart_migration_ready =
            TBHC_Auth_Cart_Migration::ready() &&
            TBHC_Auth_Cart_Migration::verify_table();

        $checkout_draft_ready =
            TBHC_Auth_Checkout_Draft::ready() &&
            TBHC_Auth_Checkout_Draft::verify_table();

        return TBHC_Auth_Response::json(
            [

                'status' => 'ok',

                'service' =>
                    'techbazar-customer-auth',

                'version' =>
                    TBHC_VERSION,

                'credentialVerification' =>
                    true,

                'sessions' =>
                    $database_ready,

                'sessionDatabase' => [

                    'ready' =>
                        $database_ready,

                    'schemaVersion' =>
                        TBHC_Auth_Database::SCHEMA_VERSION,

                    'cleanupScheduled' =>
                        wp_next_scheduled(
                            TBHC_Auth_Database::CLEANUP_HOOK
                        ) !== false,
                ],

                'registration' =>
                    TBHC_Auth_Pending_Registration::ready(),

                'registrationDatabase' => [

                    'ready' =>
                        TBHC_Auth_Rate_Limit::ready(),

                    'schemaVersion' =>
                        TBHC_Auth_Rate_Limit::SCHEMA_VERSION,
                ],

                'login' =>
                    TBHC_Auth_Login::ready() &&
                    $database_ready,

                'logout' =>
                    $database_ready,

                'logoutAll' =>
                    $database_ready,

                'emailVerification' =>
                    TBHC_Auth_Pending_Registration::ready(),

                'passwordRecovery' =>
                    TBHC_Auth_Recovery::recovery_ready() &&
                    $challenge_ready,

                'challengeDatabase' => [

                    'ready' =>
                        $challenge_ready,

                    'schemaVersion' =>
                        TBHC_Auth_Challenge::SCHEMA_VERSION,
                ],

                'accountData' =>
                    TBHC_Auth_Account_Data::enabled() &&
                    $account_data_ready &&
                    $database_ready,

                'accountDataDatabase' => [

                    'ready' =>
                        $account_data_ready,

                    'schemaVersion' =>
                        TBHC_Auth_Account_Data::SCHEMA_VERSION,
                ],

                'cartMigration' =>
                    TBHC_Auth_Cart_Migration::enabled() &&
                    $cart_migration_ready &&
                    $account_data_ready,

                'cartMigrationDatabase' => [

                    'ready' =>
                        $cart_migration_ready,

                    'schemaVersion' =>
                        TBHC_Auth_Cart_Migration::SCHEMA_VERSION,
                ],

                'customerAddresses' =>
                    TBHC_Auth_Addresses::enabled() &&
                    $database_ready,

                'checkoutDraft' =>
                    TBHC_Auth_Checkout_Draft::enabled() &&
                    $checkout_draft_ready &&
                    $database_ready,

                'checkoutDraftDatabase' => [

                    'ready' =>
                        $checkout_draft_ready,

                    'schemaVersion' =>
                        TBHC_Auth_Checkout_Draft::SCHEMA_VERSION,
                ],
            ],
            200
        );
    }

    // ======================================
    // Retrieve Customer Session
    // ======================================

    public static function session(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        $token =
            TBHC_Auth_Session::from_request(
                $request
            );

        if (is_wp_error($token)) {

            return $token;
        }

        $result =
            TBHC_Auth_Session::validate(
                $token
            );

        if (is_wp_error($result)) {

            return $result;
        }

        return TBHC_Auth_Response::json(
            $result
        );
    }

    // ======================================
    // Revoke Customer Session
    // ======================================

    public static function revoke_session(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        $token =
            TBHC_Auth_Session::from_request(
                $request
            );

        if (is_wp_error($token)) {

            return $token;
        }

        $result =
            TBHC_Auth_Session::revoke(
                $token
            );

        if (is_wp_error($result)) {

            return $result;
        }

        return TBHC_Auth_Response::json(
            ['success' => true]
        );
    }

    // ======================================
    // Protect Private Responses
    // ======================================

    public static function protect_auth_responses(
        $response,
        WP_REST_Server $server,
        WP_REST_Request $request
    ) {

        $prefix =
            '/' .
            TBHC_Auth_Config::REST_NAMESPACE .
            '/auth/';

        if (
            !str_starts_with(
                $request->get_route(),
                $prefix
            )
        ) {

            return $response;
        }

        if (
            $response instanceof WP_REST_Response
        ) {

            return TBHC_Auth_Response::private_headers(
                $response
            );
        }

        return $response;
    }
}