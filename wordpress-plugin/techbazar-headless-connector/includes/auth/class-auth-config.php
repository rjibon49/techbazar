<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Authentication Configuration
// ==========================================

final class TBHC_Auth_Config {

    public const REST_NAMESPACE = 'techbazar/v1';

    public const SERVICE_HEADER = 'X-TechBazar-Auth-Key';

    public const TOKEN_BYTES = 32;

    public const NORMAL_SESSION_TTL = 86400;

    public const REMEMBER_SESSION_TTL = 604800;

    public const NORMAL_IDLE_TIMEOUT = 7200;

    public const REMEMBER_IDLE_TIMEOUT = 86400;

    public const MINIMUM_PASSWORD_LENGTH = 15;

    public const MAXIMUM_PASSWORD_LENGTH = 128;

    public const MAXIMUM_BODY_BYTES = 16384;

    public const LOGIN_MAXIMUM_ATTEMPTS = 5;

    public const LOGIN_WINDOW_SECONDS = 900;

    public const VERIFICATION_CODE_LENGTH = 6;

    public const VERIFICATION_TTL = 900;

    public const PASSWORD_RESET_TTL = 1800;

    // ======================================
    // Resolve Private Service Secret
    // ======================================

    public static function service_secret(): string {

        if (!defined('TBHC_AUTH_SERVICE_SECRET')) {
            return '';
        }

        $secret = constant(
            'TBHC_AUTH_SERVICE_SECRET'
        );

        if (
            !is_string($secret) ||
            preg_match(
                '/\A[a-f0-9]{64}\z/D',
                $secret
            ) !== 1
        ) {
            return '';
        }

        return $secret;
    }

    // ======================================
    // Authentication Feature Status
    // ======================================

    public static function enabled(): bool {

        return (
            defined('TBHC_AUTH_ENABLED') &&
            constant('TBHC_AUTH_ENABLED') === true
        );
    }

    // ======================================
    // Authentication Configuration Status
    // ======================================

    public static function configured(): bool {

        return (
            self::enabled() &&
            self::service_secret() !== ''
        );
    }
}