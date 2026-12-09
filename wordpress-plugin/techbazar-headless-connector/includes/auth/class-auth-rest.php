<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Authentication REST API
// ==========================================

final class TBHC_Auth_REST {

    // ======================================
    // Initialize Authentication Module
    // ======================================

    public static function init(): void {

        add_action(
            'rest_api_init',
            [
                self::class,
                'register_routes'
            ]
        );

        add_filter(
            'rest_post_dispatch',
            [
                self::class,
                'protect_auth_responses'
            ],
            100,
            3
        );
    }

    // ======================================
    // Register Private Authentication Routes
    // ======================================

    public static function register_routes(): void {

        $permission = [
            TBHC_Auth_Security::class,
            'authorize_service'
        ];

        register_rest_route(
            TBHC_Auth_Config::REST_NAMESPACE,
            '/auth/health',
            [
                'methods' =>
                    WP_REST_Server::READABLE,

                'callback' => [
                    self::class,
                    'health'
                ],

                'permission_callback' =>
                    $permission,
            ]
        );

        register_rest_route(
            TBHC_Auth_Config::REST_NAMESPACE,
            '/auth/session',
            [
                'methods' =>
                    WP_REST_Server::READABLE,

                'callback' => [
                    self::class,
                    'session'
                ],

                'permission_callback' =>
                    $permission,
            ]
        );

        register_rest_route(
            TBHC_Auth_Config::REST_NAMESPACE,
            '/auth/session/revoke',
            [
                'methods' =>
                    WP_REST_Server::CREATABLE,

                'callback' => [
                    self::class,
                    'revoke_session'
                ],

                'permission_callback' =>
                    $permission,
            ]
        );

        register_rest_route(
            TBHC_Auth_Config::REST_NAMESPACE,
            '/auth/register',
            [
                'methods' =>
                    WP_REST_Server::CREATABLE,

                'callback' => [
                    TBHC_Auth_Registration::class,
                    'register'
                ],

                'permission_callback' =>
                    $permission,
            ]
        );

        register_rest_route(
            TBHC_Auth_Config::REST_NAMESPACE,
            '/auth/login',
            [
                'methods' =>
                    WP_REST_Server::CREATABLE,

                'callback' => [
                    TBHC_Auth_Login::class,
                    'login'
                ],

                'permission_callback' =>
                    $permission,
            ]
        );

        register_rest_route(
            TBHC_Auth_Config::REST_NAMESPACE,
            '/auth/logout-all',
            [
                'methods' =>
                    WP_REST_Server::CREATABLE,

                'callback' => [
                    TBHC_Auth_Login::class,
                    'logout_all'
                ],

                'permission_callback' =>
                    $permission,
            ]
        );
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

        return TBHC_Auth_Response::json(
            [
                'status' => 'ok',

                'service' =>
                    'techbazar-customer-auth',

                'version' => TBHC_VERSION,

                'credentialVerification' => true,

                'sessions' => $database_ready,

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
                    TBHC_Auth_Registration::ready(),

                'registrationDatabase' => [
                    'ready' =>
                        TBHC_Auth_Rate_Limit::ready(),

                    'schemaVersion' =>
                        TBHC_Auth_Rate_Limit::SCHEMA_VERSION,
                ],

                'login' =>
                    TBHC_Auth_Login::ready() &&
                    $database_ready,

                'logout' => $database_ready,

                'logoutAll' => $database_ready,

                'emailVerification' => false,

                'passwordRecovery' => false,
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
    // Revoke Individual Session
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
            [
                'success' => true,
            ]
        );
    }

    // ======================================
    // Protect Authentication Responses
    // ======================================

    public static function protect_auth_responses(
        $response,
        WP_REST_Server $server,
        WP_REST_Request $request
    ) {

        $prefix = '/' .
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

        if ($response instanceof WP_REST_Response) {

            return TBHC_Auth_Response::private_headers(
                $response
            );
        }

        return $response;
    }
}