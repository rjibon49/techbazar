<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Authentication Security
// ==========================================

final class TBHC_Auth_Security {

    // ======================================
    // Private Service Authorization
    // ======================================

    public static function authorize_service(
        WP_REST_Request $request
    ): bool|WP_Error {

        if (!TBHC_Auth_Config::configured()) {

            return new WP_Error(
                'AUTH_UNAVAILABLE',
                'Authentication is temporarily unavailable.',
                ['status' => 503]
            );
        }

        // Authentication traffic must use
        // secure HTTPS transport.

        if (!is_ssl()) {

            return new WP_Error(
                'INVALID_REQUEST',
                'Secure transport is required.',
                ['status' => 403]
            );
        }

        $provided = $request->get_header(
            TBHC_Auth_Config::SERVICE_HEADER
        );

        if (
            !is_string($provided) ||
            preg_match(
                '/\A[a-f0-9]{64}\z/D',
                $provided
            ) !== 1
        ) {

            return new WP_Error(
                'SERVICE_UNAUTHORIZED',
                'Unauthorized service request.',
                ['status' => 401]
            );
        }

        $expected =
            TBHC_Auth_Config::service_secret();

        if (
            $expected === '' ||
            !hash_equals($expected, $provided)
        ) {

            return new WP_Error(
                'SERVICE_UNAUTHORIZED',
                'Unauthorized service request.',
                ['status' => 401]
            );
        }

        return true;
    }

    // ======================================
    // Validate Authentication JSON Body
    // ======================================

    public static function read_json(
        WP_REST_Request $request
    ): array|WP_Error {

        $content_type = strtolower(
            trim(
                explode(
                    ';',
                    $request->get_header(
                        'content-type'
                    )
                )[0]
            )
        );

        if ($content_type !== 'application/json') {

            return new WP_Error(
                'UNSUPPORTED_CONTENT_TYPE',
                'Unsupported request content type.',
                ['status' => 415]
            );
        }

        $body = $request->get_body();

        if (
            strlen($body) >
            TBHC_Auth_Config::MAXIMUM_BODY_BYTES
        ) {

            return new WP_Error(
                'REQUEST_TOO_LARGE',
                'The request is too large.',
                ['status' => 413]
            );
        }

        try {

            $decoded = json_decode(
                $body,
                false,
                32,
                JSON_THROW_ON_ERROR
            );

        } catch (JsonException $error) {

            return new WP_Error(
                'INVALID_REQUEST',
                'Invalid authentication request.',
                ['status' => 400]
            );
        }

        if (!$decoded instanceof stdClass) {

            return new WP_Error(
                'INVALID_INPUT',
                'Invalid authentication input.',
                ['status' => 400]
            );
        }

        return get_object_vars($decoded);
    }

    // ======================================
    // Validate Allowed Input Fields
    // ======================================

    public static function allowed_fields(
        array $input,
        array $allowed
    ): bool {

        return count(
            array_diff(
                array_keys($input),
                $allowed
            )
        ) === 0;
    }
}