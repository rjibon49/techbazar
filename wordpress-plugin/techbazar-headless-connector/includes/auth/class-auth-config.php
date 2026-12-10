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
    public const REGISTRATION_IP_LIMIT = 5;
    public const REGISTRATION_EMAIL_LIMIT = 3;
    public const REGISTRATION_WINDOW_SECONDS = 3600;
    public const LOGIN_IP_LIMIT = 30;
    public const LOGIN_ACCOUNT_LIMIT = 5;
    public const VERIFICATION_MAXIMUM_ATTEMPTS = 5;
    public const VERIFICATION_RESEND_COOLDOWN = 60;
    public const VERIFICATION_EMAIL_LIMIT = 5;
    public const VERIFICATION_IP_LIMIT = 20;
    public const RECOVERY_EMAIL_LIMIT = 3;
    public const RECOVERY_IP_LIMIT = 15;
    public const RECOVERY_WINDOW_SECONDS = 3600;
    public const RECOVERY_TOKEN_BYTES = 32;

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

    // ==========================================
    // Registration Feature Configuration
    // ==========================================

    public static function registration_enabled(): bool {

        return self::configured() &&
            defined('TBHC_AUTH_REGISTRATION_ENABLED') &&
            constant('TBHC_AUTH_REGISTRATION_ENABLED') === true;
    }

    // ==========================================
    // Terms and Conditions Version
    // ==========================================

    public static function terms_version(): string {

        if (!defined('TBHC_AUTH_TERMS_VERSION')) {
            return '';
        }

        $version = constant('TBHC_AUTH_TERMS_VERSION');

        if (
            !is_string($version) ||
            preg_match('/\A[a-zA-Z0-9._-]{1,64}\z/D', $version) !== 1
        ) {
            return '';
        }

        return $version;
    }
    
    // ==========================================
    // Customer Login Feature Configuration
    // ==========================================

    public static function login_enabled(): bool {

        return self::configured() &&
            defined('TBHC_AUTH_LOGIN_ENABLED') &&
            constant('TBHC_AUTH_LOGIN_ENABLED') === true;
    }

    // ==========================================
    // Email Verification Feature Gate
    // ==========================================

    public static function verification_enabled(): bool {

        return self::configured() &&
            defined('TBHC_AUTH_VERIFICATION_ENABLED') &&
            constant('TBHC_AUTH_VERIFICATION_ENABLED') === true;
    }

    // ==========================================
    // Password Recovery Feature Gate
    // ==========================================

    public static function recovery_enabled(): bool {

        return self::configured() &&
            defined('TBHC_AUTH_RECOVERY_ENABLED') &&
            constant('TBHC_AUTH_RECOVERY_ENABLED') === true;
    }
}