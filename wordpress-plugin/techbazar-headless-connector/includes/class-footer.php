<?php

if (!defined('ABSPATH')) {
    exit;
}

final class TBHC_Footer {

    public const OPTION = 'techbazar_headless_footer';

    // ==========================================
    // Initialize Module
    // ==========================================

    public static function init(): void {

        add_action(
            'admin_menu',
            [self::class, 'register_admin_menu'],
            25
        );

        add_action(
            'admin_init',
            [self::class, 'register_settings']
        );

        add_action(
            'rest_api_init',
            [self::class, 'register_routes']
        );
    }

    // ==========================================
    // Default Settings
    // ==========================================

    public static function defaults(): array {

        return [
            'enabled' => true,

            'logo_id' => 0,

            'description' => '',

            'background_color' => '#111827',

            'text_color' => '#d1d5db',

            'heading_color' => '#ffffff',

            'show_contact' => true,

            'show_social' => true,

            'show_company_menu' => true,

            'company_heading' => 'Company',

            'show_support_menu' => true,

            'support_heading' => 'Customer Support',

            'show_categories_menu' => true,

            'categories_heading' => 'Popular Categories',

            'copyright_text' =>
                '© {year} TechBazar. All rights reserved.',

            'show_payment_methods' => false,

            'payment_image_id' => 0,

            'newsletter_enabled' => false,

            'newsletter_heading' =>
                'Subscribe to Our Newsletter',

            'newsletter_description' =>
                'Get the latest updates and special offers.',

            'newsletter_button' => 'Subscribe',

            'newsletter_placeholder' =>
                'Enter your email address',

            'trust_enabled' => false,

            'trust_badges' => self::default_badges(),
        ];
    }

    public static function default_badges(): array {

        return [
            [
                'enabled' => false,
                'icon' => 'truck',
                'title' => 'Fast Delivery',
                'description' => '',
            ],
            [
                'enabled' => false,
                'icon' => 'shield-check',
                'title' => 'Secure Payment',
                'description' => '',
            ],
            [
                'enabled' => false,
                'icon' => 'badge-check',
                'title' => 'Quality Products',
                'description' => '',
            ],
            [
                'enabled' => false,
                'icon' => 'headphones',
                'title' => 'Customer Support',
                'description' => '',
            ],
        ];
    }

    public static function available_icons(): array {

        return [
            'truck' => 'Delivery',
            'shield-check' => 'Secure Payment',
            'badge-check' => 'Quality Assurance',
            'headphones' => 'Customer Support',
            'package' => 'Package',
            'refresh-cw' => 'Returns',
            'credit-card' => 'Payment',
            'clock' => 'Service Hours',
            'check-circle' => 'Verified',
            'gift' => 'Gift',
        ];
    }

    // ==========================================
    // Retrieve Saved Settings
    // ==========================================

    public static function get_settings(): array {

        $saved = get_option(
            self::OPTION,
            []
        );

        if (!is_array($saved)) {
            $saved = [];
        }

        $defaults = self::defaults();

        $settings = wp_parse_args(
            array_intersect_key(
                $saved,
                $defaults
            ),
            $defaults
        );

        $badges = [];

        foreach (
            self::default_badges() as $index => $badge
        ) {

            $saved_badge =
                $settings['trust_badges'][$index] ?? [];

            $badges[] = wp_parse_args(
                is_array($saved_badge)
                    ? $saved_badge
                    : [],
                $badge
            );
        }

        $settings['trust_badges'] = $badges;

        return $settings;
    }

    // ==========================================
    // Input Sanitization
    // ==========================================

    private static function text($value): string {

        return is_string($value)
            ? sanitize_text_field($value)
            : '';
    }

    private static function textarea($value): string {

        return is_string($value)
            ? sanitize_textarea_field($value)
            : '';
    }

    private static function image_id($value): int {

        if (!is_scalar($value)) {
            return 0;
        }

        $id = absint($value);

        if (
            !$id ||
            !wp_attachment_is_image($id)
        ) {
            return 0;
        }

        return $id;
    }

    public static function sanitize_settings(
        $input
    ): array {

        if (!is_array($input)) {
            return self::get_settings();
        }

        $defaults = self::defaults();

        $output = $defaults;

        // Boolean fields.
        $boolean_fields = [
            'enabled',
            'show_contact',
            'show_social',
            'show_company_menu',
            'show_support_menu',
            'show_categories_menu',
            'show_payment_methods',
            'newsletter_enabled',
            'trust_enabled',
        ];

        foreach ($boolean_fields as $field) {

            $output[$field] =
                ($input[$field] ?? '') === '1';
        }

        // Text fields.
        $text_fields = [
            'company_heading',
            'support_heading',
            'categories_heading',
            'copyright_text',
            'newsletter_heading',
            'newsletter_button',
            'newsletter_placeholder',
        ];

        foreach ($text_fields as $field) {

            $output[$field] = self::text(
                $input[$field] ?? $defaults[$field]
            );
        }

        // Multiline text.
        $output['description'] = self::textarea(
            $input['description'] ?? ''
        );

        $output['newsletter_description'] =
            self::textarea(
                $input['newsletter_description'] ?? ''
            );

        // Image fields.
        $output['logo_id'] = self::image_id(
            $input['logo_id'] ?? 0
        );

        $output['payment_image_id'] = self::image_id(
            $input['payment_image_id'] ?? 0
        );

        // Color fields.
        $colors = [
            'background_color',
            'text_color',
            'heading_color',
        ];

        foreach ($colors as $field) {

            $color = self::text(
                $input[$field] ?? ''
            );

            // Enforce six-digit hexadecimal colors.
            $output[$field] =
                preg_match('/^#[0-9a-fA-F]{6}$/', $color)
                    ? strtolower($color)
                    : $defaults[$field];
        }

        // Trust badges.
        $output['trust_badges'] = [];

        $icons = self::available_icons();

        foreach (
            self::default_badges() as $index => $default
        ) {

            $badge = $input['trust_badges'][$index]
                ?? [];

            if (!is_array($badge)) {
                $badge = [];
            }

            $icon = self::text(
                $badge['icon'] ?? $default['icon']
            );

            if (!isset($icons[$icon])) {
                $icon = $default['icon'];
            }

            $title = self::text(
                $badge['title'] ?? ''
            );

            $output['trust_badges'][] = [

                'enabled' =>
                    ($badge['enabled'] ?? '') === '1'
                    && $title !== '',

                'icon' => $icon,

                'title' => $title,

                'description' => self::text(
                    $badge['description'] ?? ''
                ),
            ];
        }

        if (!$output['payment_image_id']) {

            $output['show_payment_methods'] = false;
        }

        return $output;
    }

    // ==========================================
    // Admin Menu Registration
    // ==========================================

    public static function register_admin_menu(): void {

        add_submenu_page(
            'techbazar-headless',
            'Footer Manager',
            'Footer Manager',
            'manage_options',
            'techbazar-headless-footer',
            [self::class, 'render_page']
        );
    }

    public static function register_settings(): void {

        register_setting(
            'tbhc_footer_group',
            self::OPTION,
            [
                'type' => 'array',

                'default' => self::defaults(),

                'sanitize_callback' => [
                    self::class,
                    'sanitize_settings'
                ],

                'show_in_rest' => false,
            ]
        );
    }

    public static function render_page(): void {

        if (!current_user_can('manage_options')) {

            wp_die(
                esc_html(
                    'You do not have permission to access this page.'
                )
            );
        }

        $settings = self::get_settings();

        $icons = self::available_icons();

        require TBHC_PATH . 'admin/footer-page.php';
    }

    // ==========================================
    // Prepare Public Footer Data
    // ==========================================

    public static function public_data(): array {

        $settings = self::get_settings();

        $general = TBHC_Settings::get();

        // Fall back to the global website logo.
        $logo_id = (int) $settings['logo_id'];

        $logo_url = TBHC_Settings::image_url(
            $logo_id
        );

        if (!$logo_url) {

            $logo_url = TBHC_Settings::image_url(
                (int) $general['logo_id']
            );
        }

        $payment_image = '';

        if ($settings['show_payment_methods']) {

            $payment_image = TBHC_Settings::image_url(
                (int) $settings['payment_image_id']
            );
        }

        // Automatically insert the current year.
        $copyright = str_replace(
            '{year}',
            wp_date('Y'),
            $settings['copyright_text']
        );

        $badges = [];

        if ($settings['trust_enabled']) {

            foreach (
                $settings['trust_badges'] as $badge
            ) {

                if (empty($badge['enabled'])) {
                    continue;
                }

                $badges[] = [
                    'icon' => $badge['icon'],
                    'title' => $badge['title'],
                    'description' =>
                        $badge['description'],
                ];
            }
        }

        $columns = [];

        $menu_columns = [
            [
                'enabled' =>
                    $settings['show_company_menu'],

                'location' => 'footer_company',

                'heading' =>
                    $settings['company_heading'],
            ],
            [
                'enabled' =>
                    $settings['show_support_menu'],

                'location' => 'footer_support',

                'heading' =>
                    $settings['support_heading'],
            ],
            [
                'enabled' =>
                    $settings['show_categories_menu'],

                'location' => 'footer_categories',

                'heading' =>
                    $settings['categories_heading'],
            ],
        ];

        foreach ($menu_columns as $column) {

            if (!$column['enabled']) {
                continue;
            }

            $items = TBHC_Menus::get_menu(
                $column['location']
            );

            if (empty($items)) {
                continue;
            }

            $columns[] = [
                'location' => $column['location'],
                'heading' => $column['heading'],
                'items' => $items,
            ];
        }

        return [
            'schema_version' => 1,

            'enabled' => (bool) $settings['enabled'],

            'branding' => [
                'site_name' => $general['site_name'],

                'logo' => $logo_url,

                'description' =>
                    $settings['description'],
            ],

            'appearance' => [
                'background_color' =>
                    $settings['background_color'],

                'text_color' =>
                    $settings['text_color'],

                'heading_color' =>
                    $settings['heading_color'],
            ],

            'columns' => $columns,

            'contact' => [
                'enabled' =>
                    (bool) $settings['show_contact'],

                'email' => $general['support_email'],

                'phone' => $general['support_phone'],

                'whatsapp' => $general['whatsapp'],

                'address' => $general['address'],

                'business_hours' =>
                    $general['business_hours'],
            ],

            'social' => [
                'enabled' =>
                    (bool) $settings['show_social'],

                'facebook' => $general['facebook'],

                'instagram' => $general['instagram'],

                'youtube' => $general['youtube'],

                'linkedin' => $general['linkedin'],
            ],

            'newsletter' => [
                'enabled' =>
                    (bool) $settings['newsletter_enabled'],

                'heading' =>
                    $settings['newsletter_heading'],

                'description' =>
                    $settings['newsletter_description'],

                'button_text' =>
                    $settings['newsletter_button'],

                'placeholder' =>
                    $settings['newsletter_placeholder'],
            ],

            'trust_badges' => $badges,

            'payment_methods' => [
                'enabled' =>
                    (bool) $settings['show_payment_methods']
                    && $payment_image !== '',

                'image' => $payment_image,
            ],

            'copyright' => $copyright,
        ];
    }

    // ==========================================
    // REST API
    // ==========================================

    public static function register_routes(): void {

        register_rest_route(
            'techbazar/v1',
            '/footer',
            [
                'methods' =>
                    WP_REST_Server::READABLE,

                'callback' => [
                    self::class,
                    'rest_footer'
                ],

                'permission_callback' =>
                    '__return_true',
            ]
        );
    }

    public static function rest_footer():
        WP_REST_Response {

        $response = new WP_REST_Response(
            self::public_data(),
            200
        );

        $response->header(
            'Cache-Control',
            'no-store'
        );

        return $response;
    }
}