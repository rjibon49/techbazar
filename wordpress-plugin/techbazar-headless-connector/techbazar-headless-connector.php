<?php
/**
 * Plugin Name: TechBazar Headless Connector
 * Plugin URI: https://dakpion.com/
 * Description: Modular headless WooCommerce connector with storefront configuration, navigation, banners, homepage, footer, secure cache synchronization, and customer authentication infrastructure.
 * Version: 1.6.0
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

define('TBHC_VERSION', '1.6.0');

define('TBHC_FILE', __FILE__);

define(
    'TBHC_PATH',
    plugin_dir_path(__FILE__)
);

define(
    'TBHC_URL',
    plugin_dir_url(__FILE__)
);

define(
    'TBHC_OPTION',
    'techbazar_headless_settings'
);

// ==========================================
// Existing Plugin Modules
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
// Customer Authentication Modules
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

        if (
            false === get_option(
                $name,
                false
            )
        ) {

            add_option(
                $name,
                $defaults,
                '',
                false
            );
        }
    }
}

register_activation_hook(
    __FILE__,
    'tbhc_activate'
);