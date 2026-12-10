<?php
/**
 * Plugin Name: TechBazar Headless Connector
 * Plugin URI: https://dakpion.com/
 * Description: Modular headless WooCommerce connector with storefront configuration, secure cache synchronization, customer authentication, email verification, and customer account data.
 * Version: 1.11.0
 * Author: Dakpion
 * Author URI: https://dakpion.com/
 * Requires at least: 6.5
 * Requires PHP: 8.1
 * Text Domain: techbazar-headless
 */

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// Plugin Constants
// ==========================================

define('TBHC_VERSION', '1.11.0');

define('TBHC_FILE', __FILE__);

define('TBHC_PATH', plugin_dir_path(__FILE__));

define('TBHC_URL', plugin_dir_url(__FILE__));

define('TBHC_OPTION', 'techbazar_headless_settings');

// ==========================================
// Existing Storefront Modules
// ==========================================

require_once TBHC_PATH .
    'includes/class-settings.php';

require_once TBHC_PATH .
    'includes/class-admin.php';

require_once TBHC_PATH .
    'includes/class-rest-api.php';

require_once TBHC_PATH .
    'includes/class-menus.php';

require_once TBHC_PATH .
    'includes/class-banners.php';

require_once TBHC_PATH .
    'includes/class-homepage.php';

require_once TBHC_PATH .
    'includes/class-footer.php';

require_once TBHC_PATH .
    'includes/class-webhooks.php';

// ==========================================
// Authentication Foundation
// ==========================================

require_once TBHC_PATH .
    'includes/auth/class-auth-config.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-security.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-customer.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-response.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-database.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-session.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-rate-limit.php';

// ==========================================
// Verification and Password Recovery
// ==========================================

require_once TBHC_PATH .
    'includes/auth/class-auth-challenge.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-mail.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-recovery.php';

// ==========================================
// Customer Authentication Services
// ==========================================

require_once TBHC_PATH .
    'includes/auth/class-auth-registration.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-login.php';

// ==========================================
// Customer Account Data
// ==========================================

require_once TBHC_PATH .
    'includes/auth/class-auth-account-data.php';

// ==========================================
// Authentication REST API
// ==========================================

require_once TBHC_PATH .
    'includes/auth/class-auth-rest.php';

// ==========================================
// Initialize Plugin
// ==========================================

function tbhc_initialize(): void {

    TBHC_Admin::init();

    TBHC_REST_API::init();

    TBHC_Menus::init();

    TBHC_Banners::init();

    TBHC_Homepage::init();

    TBHC_Footer::init();

    TBHC_Webhooks::init();

    // Authentication database lifecycle.

    TBHC_Auth_Database::init();

    TBHC_Auth_Rate_Limit::init();

    TBHC_Auth_Challenge::init();

    // Customer account data lifecycle.

    TBHC_Auth_Account_Data::init();

    // Prevent pending customer login.

    add_filter(
        'authenticate',
        [
            TBHC_Auth_Customer::class,
            'restrict_pending_login'
        ],
        PHP_INT_MAX,
        3
    );

    TBHC_Auth_REST::init();
}

add_action(
    'plugins_loaded',
    'tbhc_initialize'
);

// ==========================================
// Plugin Activation
// ==========================================

function tbhc_activate(): void {

    $options = [

        TBHC_OPTION =>
            TBHC_Settings::defaults(),

        TBHC_Menus::OPTION =>
            TBHC_Menus::defaults(),

        TBHC_Footer::OPTION =>
            TBHC_Footer::defaults(),
    ];

    foreach ($options as $name => $defaults) {

        if (false === get_option($name, false)) {

            add_option(
                $name,
                $defaults,
                '',
                false
            );
        }
    }

    // Session database.

    if (!TBHC_Auth_Database::ready()) {

        TBHC_Auth_Database::install();

    } else {

        TBHC_Auth_Database::schedule_cleanup();
    }

    // Authentication rate limit database.

    if (!TBHC_Auth_Rate_Limit::ready()) {

        TBHC_Auth_Rate_Limit::install();
    }

    // Verification and recovery database.

    if (!TBHC_Auth_Challenge::ready()) {

        TBHC_Auth_Challenge::install();
    }

    // Customer account data database.

    if (!TBHC_Auth_Account_Data::ready()) {

        TBHC_Auth_Account_Data::install();
    }
}

register_activation_hook(
    __FILE__,
    'tbhc_activate'
);

// ==========================================
// Plugin Deactivation
// ==========================================

function tbhc_deactivate(): void {

    TBHC_Auth_Database::deactivate();
}

register_deactivation_hook(
    __FILE__,
    'tbhc_deactivate'
);