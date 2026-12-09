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

                'permission_callback' => [
                    TBHC_Auth_Security::class,
                    'authorize_service'
                ],
            ]
        );
    }

    // ======================================
    // Authentication Health Check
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

        return TBHC_Auth_Response::json(
            [
                'status' => 'ok',

                'service' =>
                    'techbazar-customer-auth',

                'version' => TBHC_VERSION,

                'credentialVerification' => true,

                'sessions' => false,

                'registration' => false,

                'emailVerification' => false,

                'passwordRecovery' => false,
            ],
            200
        );
    }

    // ======================================
    // Protect All Authentication Responses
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