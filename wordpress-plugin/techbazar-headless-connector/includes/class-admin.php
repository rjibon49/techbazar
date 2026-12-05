<?php

if (!defined('ABSPATH')) {
    exit;
}

final class TBHC_Admin {

    public static function init(): void {

        add_action(
            'admin_menu',
            [self::class, 'register_menu'],
            5
        );

        add_action(
            'admin_init',
            [self::class, 'register_settings']
        );

        add_action(
            'admin_enqueue_scripts',
            [self::class, 'enqueue_assets']
        );

        add_action(
            'admin_menu',
            [self::class, 'sort_submenus'],
            999
        );
    }

    public static function register_menu(): void {

        add_menu_page(
            'TechBazar Headless',
            'TechBazar',
            'manage_options',
            'techbazar-headless',
            [self::class, 'render_page'],
            'dashicons-store',
            56
        );

        add_submenu_page(
            'techbazar-headless',
            'General Settings',
            'General Settings',
            'manage_options',
            'techbazar-headless',
            [self::class, 'render_page'],
            0
        );
    }

    public static function sort_submenus(): void {

        global $submenu;

        $parent = 'techbazar-headless';

        if (
            empty($submenu[$parent]) ||
            !is_array($submenu[$parent])
        ) {
            return;
        }

        $priorities = [

            'techbazar-headless' => 10,

            'techbazar-headless-menus' => 20,

            'edit.php?post_type=tbhc_banner' => 30,

            'edit.php?post_type=tbhc_home_section' => 40,

            'techbazar-headless-footer' => 50,

            'techbazar-headless-cache' => 60,
        ];

        usort(
            $submenu[$parent],

            static function ($a, $b) use ($priorities) {

                $first =
                    $priorities[$a[2] ?? '']
                    ?? 999;

                $second =
                    $priorities[$b[2] ?? '']
                    ?? 999;

                return $first <=> $second;
            }
        );
    }

    public static function register_settings(): void {

        register_setting(
            'tbhc_settings_group',
            TBHC_OPTION,
            [
                'type' => 'array',

                'sanitize_callback' => [
                    TBHC_Settings::class,
                    'sanitize'
                ],

                'default' =>
                    TBHC_Settings::defaults(),

                'show_in_rest' => false,
            ]
        );
    }

    public static function enqueue_assets(
        $hook
    ): void {

        if (
            !current_user_can('manage_options')
        ) {
            return;
        }

        $allowed_pages = [

            'techbazar-headless',

            'techbazar-headless-menus',

            'techbazar-headless-footer',

            'techbazar-headless-cache',
        ];

        $page = isset($_GET['page'])
            && is_string($_GET['page'])
            ? sanitize_key(
                wp_unslash($_GET['page'])
            )
            : '';

        $screen = get_current_screen();

        $is_banner_page =
            $screen &&
            class_exists('TBHC_Banners') &&
            $screen->post_type ===
                TBHC_Banners::POST_TYPE;

        $is_homepage_page =
            $screen &&
            class_exists('TBHC_Homepage') &&
            $screen->post_type ===
                TBHC_Homepage::POST_TYPE;

        $is_settings_page = in_array(
            $page,
            $allowed_pages,
            true
        );

        if (
            !$is_settings_page &&
            !$is_banner_page &&
            !$is_homepage_page
        ) {
            return;
        }

        wp_enqueue_style(
            'tbhc-admin-css',
            TBHC_URL . 'assets/css/admin.css',
            [],
            TBHC_VERSION
        );

        $is_banner_editor =
            $is_banner_page &&
            $screen->base === 'post';

        $needs_media =
            $page === 'techbazar-headless' ||
            $page === 'techbazar-headless-footer' ||
            $is_banner_editor;

        if ($needs_media) {

            wp_enqueue_media();

            wp_enqueue_script(
                'tbhc-admin-js',
                TBHC_URL . 'assets/js/admin.js',
                ['jquery'],
                TBHC_VERSION,
                true
            );
        }
    }

    public static function render_page(): void {

        if (
            !current_user_can('manage_options')
        ) {

            wp_die(
                esc_html(
                    'You do not have permission to access this page.'
                )
            );
        }

        $settings = TBHC_Settings::get();

        require TBHC_PATH .
            'admin/settings-page.php';
    }
}