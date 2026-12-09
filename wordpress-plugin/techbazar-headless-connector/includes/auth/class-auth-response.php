<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Private Authentication Responses
// ==========================================

final class TBHC_Auth_Response {

    // ======================================
    // Create JSON Response
    // ======================================

    public static function json(
        array $data,
        int $status = 200
    ): WP_REST_Response {

        $response = new WP_REST_Response(
            $data,
            $status
        );

        return self::private_headers(
            $response
        );
    }

    // ======================================
    // Apply Non-cacheable Response Headers
    // ======================================

    public static function private_headers(
        WP_REST_Response $response
    ): WP_REST_Response {

        $response->header(
            'Cache-Control',
            'private, no-store, max-age=0'
        );

        $response->header(
            'Pragma',
            'no-cache'
        );

        $response->header(
            'Expires',
            '0'
        );

        $response->header(
            'Vary',
            'X-TechBazar-Auth-Key, Authorization, Cookie'
        );

        $response->header(
            'X-Robots-Tag',
            'noindex, nofollow'
        );

        $response->header(
            'X-Content-Type-Options',
            'nosniff'
        );

        return $response;
    }
}