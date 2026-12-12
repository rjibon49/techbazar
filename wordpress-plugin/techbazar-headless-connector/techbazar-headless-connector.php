<?php
/**
 * Plugin Name: TechBazar Headless Connector
 * Plugin URI: https://dakpion.com/
 * Description: Modular headless WooCommerce connector with storefront configuration, secure cache synchronization, customer authentication, email verification, and customer account data.
 * Version: 1.13.8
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

define('TBHC_VERSION', '1.13.8');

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
    'includes/auth/class-auth-pending-registration.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-login.php';

// ==========================================
// Customer Account Data
// ==========================================

require_once TBHC_PATH .
    'includes/auth/class-auth-account-data.php';

// ==========================================
// Customer Cart Migration
// ==========================================

require_once TBHC_PATH .
    'includes/auth/class-auth-cart-migration.php';

// ==========================================
// Customer Addresses and Checkout Draft
// ==========================================

require_once TBHC_PATH .
    'includes/auth/class-auth-addresses.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-checkout-draft.php';

// ==========================================
// Guest Cart Context Verification
// ==========================================

require_once TBHC_PATH .
    'includes/auth/class-auth-guest-cart-context.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-native-cart-context.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-native-cart-preflight.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-native-cart-import.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-headless-native-import.php';

require_once TBHC_PATH .
    'includes/auth/class-auth-native-cart-operations.php';

require_once __DIR__ . '/includes/auth/class-auth-unified-native-cart.php';

// ==========================================
// Authentication REST API
// ==========================================

require_once TBHC_PATH .
    'includes/auth/class-auth-rest.php';

// ==========================================
// Initialize Plugin
// ==========================================

function tbhc_initialize(): void {

    // Storefront modules.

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

    // Pending customer registration lifecycle.

    TBHC_Auth_Pending_Registration::init();

    // Customer account data lifecycle.

    TBHC_Auth_Account_Data::init();

    // Customer cart migration lifecycle.

    TBHC_Auth_Cart_Migration::init();

    // Customer checkout draft lifecycle.

    TBHC_Auth_Checkout_Draft::init();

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

    // Initialize authentication REST API.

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

    // ======================================
    // Authentication Session Database
    // ======================================

    if (!TBHC_Auth_Database::ready()) {

        TBHC_Auth_Database::install();

    } else {

        TBHC_Auth_Database::schedule_cleanup();
    }

    // ======================================
    // Authentication Rate Limit Database
    // ======================================

    if (!TBHC_Auth_Rate_Limit::ready()) {

        TBHC_Auth_Rate_Limit::install();
    }

    // ======================================
    // Verification and Recovery Database
    // ======================================

    if (!TBHC_Auth_Challenge::ready()) {

        TBHC_Auth_Challenge::install();
    }

    // ======================================
    // Pending Customer Registration Database
    // ======================================

    TBHC_Auth_Pending_Registration::install();

    // ======================================
    // Customer Account Data Database
    // ======================================

    if (!TBHC_Auth_Account_Data::ready()) {

        TBHC_Auth_Account_Data::install();
    }

    // ======================================
    // Customer Cart Migration Database
    // ======================================

    if (!TBHC_Auth_Cart_Migration::ready()) {

        TBHC_Auth_Cart_Migration::install();
    }

    // Customer checkout draft database.

    if (!TBHC_Auth_Checkout_Draft::ready()) {
        TBHC_Auth_Checkout_Draft::install();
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

    // Stop authentication session cleanup.

    TBHC_Auth_Database::deactivate();

    // Stop pending registration cleanup.

    TBHC_Auth_Pending_Registration::deactivate();
}

register_deactivation_hook(
    __FILE__,
    'tbhc_deactivate'
);
