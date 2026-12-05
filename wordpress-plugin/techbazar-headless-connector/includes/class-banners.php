<?php

if (!defined('ABSPATH')) {
    exit;
}

final class TBHC_Banners {

    public const POST_TYPE = 'tbhc_banner';

    public const META_KEY = '_tbhc_banner_settings';

    // ==========================================
    // Initialize Module
    // ==========================================

    public static function init(): void {

        add_action(
            'init',
            [self::class, 'register_post_type']
        );

        add_action(
            'add_meta_boxes_' . self::POST_TYPE,
            [self::class, 'register_meta_boxes']
        );

        add_action(
            'save_post_' . self::POST_TYPE,
            [self::class, 'save_banner'],
            10,
            2
        );

        add_action(
            'rest_api_init',
            [self::class, 'register_routes']
        );

        add_filter(
            'manage_' . self::POST_TYPE . '_posts_columns',
            [self::class, 'admin_columns']
        );

        add_action(
            'manage_' . self::POST_TYPE . '_posts_custom_column',
            [self::class, 'render_admin_column'],
            10,
            2
        );
    }

    // ==========================================
    // Available Banner Positions
    // ==========================================

    public static function positions(): array {

        return [
            'hero' => 'Homepage Hero Slider',

            'promo_left' => 'Homepage Promo Left',

            'promo_center' => 'Homepage Promo Center',

            'promo_right' => 'Homepage Promo Right',

            'homepage_mid' => 'Homepage Middle Banner',

            'homepage_bottom' => 'Homepage Bottom Banner',

            'shop_top' => 'Shop Page Top Banner',

            'category_top' => 'Category Page Banner',

            'sidebar' => 'Sidebar Banner',
        ];
    }

    // ==========================================
    // Default Banner Settings
    // ==========================================

    public static function defaults(): array {

        return [
            'enabled' => false,

            'position' => 'hero',

            'desktop_image_id' => 0,

            'mobile_image_id' => 0,

            'heading' => '',

            'subtitle' => '',

            'button_text' => '',

            'link' => '',

            'target' => '_self',

            'sort_order' => 10,

            'category_id' => 0,

            'start_at' => '',

            'end_at' => '',
        ];
    }

    public static function get_settings(
        int $post_id
    ): array {

        $saved = get_post_meta(
            $post_id,
            self::META_KEY,
            true
        );

        if (!is_array($saved)) {
            $saved = [];
        }

        return wp_parse_args(
            array_intersect_key(
                $saved,
                self::defaults()
            ),
            self::defaults()
        );
    }

    // ==========================================
    // Register Custom Post Type
    // ==========================================

    public static function register_post_type(): void {

        register_post_type(
            self::POST_TYPE,
            [
                'labels' => [
                    'name' => 'Banners & Sliders',

                    'singular_name' => 'Banner',

                    'menu_name' => 'Banners & Sliders',

                    'add_new' => 'Add Banner',

                    'add_new_item' => 'Add New Banner',

                    'edit_item' => 'Edit Banner',

                    'new_item' => 'New Banner',

                    'all_items' => 'Banners & Sliders',

                    'search_items' => 'Search Banners',

                    'not_found' => 'No banners found',

                    'not_found_in_trash' =>
                        'No banners found in Trash',
                ],

                'public' => false,

                'publicly_queryable' => false,

                'show_ui' => true,

                'show_in_menu' => 'techbazar-headless',

                'show_in_rest' => false,

                'exclude_from_search' => true,

                'show_in_nav_menus' => false,

                'has_archive' => false,

                'rewrite' => false,

                'query_var' => false,

                'supports' => ['title'],

                'map_meta_cap' => false,

                'capabilities' => [
                    'edit_post' => 'manage_options',

                    'read_post' => 'manage_options',

                    'delete_post' => 'manage_options',

                    'edit_posts' => 'manage_options',

                    'edit_others_posts' => 'manage_options',

                    'publish_posts' => 'manage_options',

                    'read_private_posts' => 'manage_options',

                    'delete_posts' => 'manage_options',

                    'delete_private_posts' => 'manage_options',

                    'delete_published_posts' => 'manage_options',

                    'delete_others_posts' => 'manage_options',

                    'edit_private_posts' => 'manage_options',

                    'edit_published_posts' => 'manage_options',

                    'create_posts' => 'manage_options',
                ],
            ]
        );
    }

    // ==========================================
    // Banner Meta Box
    // ==========================================

    public static function register_meta_boxes(
        $post
    ): void {

        add_meta_box(
            'tbhc_banner_fields',

            'Banner Configuration',

            [self::class, 'render_fields'],

            self::POST_TYPE,

            'normal',

            'high'
        );
    }

    public static function render_fields(
        WP_Post $post
    ): void {

        $settings = self::get_settings(
            $post->ID
        );

        $positions = self::positions();

        wp_nonce_field(
            'tbhc_save_banner',
            'tbhc_banner_nonce'
        );

        require TBHC_PATH .
            'admin/banner-fields.php';
    }

    // ==========================================
    // Input Validation Helpers
    // ==========================================

    private static function string_value(
        $value
    ): string {

        return is_string($value)
            ? $value
            : '';
    }

    private static function sanitize_image(
        $value
    ): int {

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

    private static function sanitize_category(
        $value
    ): int {

        if (!is_scalar($value)) {
            return 0;
        }

        $id = absint($value);

        if (!$id) {
            return 0;
        }

        $term = get_term(
            $id,
            'product_cat'
        );

        if (!$term || is_wp_error($term)) {
            return 0;
        }

        return $id;
    }

    private static function sanitize_link(
        $value
    ): string {

        $url = trim(
            self::string_value($value)
        );

        if ($url === '') {
            return '';
        }

        if (
            strpos($url, '//') === 0 ||
            strpos($url, '\\') !== false ||
            preg_match('/[\x00-\x20\x7f]/', $url)
        ) {
            return '';
        }

        // Allow safe internal storefront URLs.
        if (strpos($url, '/') === 0) {

            return esc_url_raw(
                $url,
                ['https']
            );
        }

        $url = esc_url_raw(
            $url,
            ['https']
        );

        $parts = wp_parse_url($url);

        if (
            !is_array($parts) ||
            empty($parts['host']) ||
            ($parts['scheme'] ?? '') !== 'https' ||
            isset($parts['user']) ||
            isset($parts['pass'])
        ) {
            return '';
        }

        return $url;
    }

    private static function sanitize_datetime(
        $value
    ): string {

        $value = self::string_value(
            $value
        );

        if ($value === '') {
            return '';
        }

        $date = DateTimeImmutable::createFromFormat(
            '!Y-m-d\TH:i',
            $value,
            wp_timezone()
        );

        if (
            !$date ||
            $date->format('Y-m-d\TH:i') !== $value
        ) {
            return '';
        }

        return $value;
    }

    // ==========================================
    // Save Banner Settings
    // ==========================================

    public static function save_banner(
        int $post_id,
        WP_Post $post
    ): void {

        if ($post->post_type !== self::POST_TYPE) {
            return;
        }

        if (
            defined('DOING_AUTOSAVE') &&
            DOING_AUTOSAVE
        ) {
            return;
        }

        if (
            wp_is_post_revision($post_id) ||
            wp_is_post_autosave($post_id)
        ) {
            return;
        }

        $nonce = $_POST['tbhc_banner_nonce'] ?? '';

        if (
            !is_string($nonce) ||
            !wp_verify_nonce(
                sanitize_text_field(
                    wp_unslash($nonce)
                ),
                'tbhc_save_banner'
            )
        ) {
            return;
        }

        if (
            !current_user_can('manage_options') ||
            !current_user_can('edit_post', $post_id)
        ) {
            return;
        }

        if (
            !isset($_POST['tbhc_banner']) ||
            !is_array($_POST['tbhc_banner'])
        ) {
            return;
        }

        $input = wp_unslash(
            $_POST['tbhc_banner']
        );

        $positions = self::positions();

        $position = sanitize_key(
            self::string_value(
                $input['position'] ?? 'hero'
            )
        );

        if (!isset($positions[$position])) {
            $position = 'hero';
        }

        $start_raw = self::string_value(
            $input['start_at'] ?? ''
        );

        $end_raw = self::string_value(
            $input['end_at'] ?? ''
        );

        $start_at = self::sanitize_datetime(
            $start_raw
        );

        $end_at = self::sanitize_datetime(
            $end_raw
        );

        $invalid_schedule =
            ($start_raw !== '' && $start_at === '') ||
            ($end_raw !== '' && $end_at === '') ||
            (
                $start_at !== '' &&
                $end_at !== '' &&
                $end_at <= $start_at
            );

        $desktop_image_id = self::sanitize_image(
            $input['desktop_image_id'] ?? 0
        );

        $category_id = self::sanitize_category(
            $input['category_id'] ?? 0
        );

        $sort_order = $input['sort_order'] ?? 10;

        $sort_order = is_scalar($sort_order)
            ? absint($sort_order)
            : 10;

        $enabled =
            !empty($input['enabled']) &&
            $desktop_image_id > 0 &&
            !$invalid_schedule;

        if (
            $position === 'category_top' &&
            !$category_id
        ) {
            $enabled = false;
        }

        $output = [
            'enabled' => $enabled,

            'position' => $position,

            'desktop_image_id' => $desktop_image_id,

            'mobile_image_id' => self::sanitize_image(
                $input['mobile_image_id'] ?? 0
            ),

            'heading' => sanitize_text_field(
                self::string_value(
                    $input['heading'] ?? ''
                )
            ),

            'subtitle' => sanitize_textarea_field(
                self::string_value(
                    $input['subtitle'] ?? ''
                )
            ),

            'button_text' => sanitize_text_field(
                self::string_value(
                    $input['button_text'] ?? ''
                )
            ),

            'link' => self::sanitize_link(
                $input['link'] ?? ''
            ),

            'target' =>
                ($input['target'] ?? '') === '_blank'
                    ? '_blank'
                    : '_self',

            'sort_order' => min(
                $sort_order,
                9999
            ),

            'category_id' => $category_id,

            'start_at' => $start_at,

            'end_at' => $end_at,
        ];

        update_post_meta(
            $post_id,
            self::META_KEY,
            $output
        );
    }

    // ==========================================
    // Determine Banner Status
    // ==========================================

    private static function banner_status(
        array $settings
    ): string {

        if (empty($settings['enabled'])) {
            return 'disabled';
        }

        if (
            empty($settings['desktop_image_id']) ||
            !wp_attachment_is_image(
                (int) $settings['desktop_image_id']
            )
        ) {
            return 'missing_image';
        }

        $now = current_datetime()->format(
            'Y-m-d\TH:i'
        );

        if (
            !empty($settings['start_at']) &&
            $now < $settings['start_at']
        ) {
            return 'scheduled';
        }

        if (
            !empty($settings['end_at']) &&
            $now >= $settings['end_at']
        ) {
            return 'expired';
        }

        return 'active';
    }

    // ==========================================
    // Prepare Image Data
    // ==========================================

    private static function prepare_image(
        int $id
    ): ?array {

        if (
            !$id ||
            !wp_attachment_is_image($id)
        ) {
            return null;
        }

        $image = wp_get_attachment_image_src(
            $id,
            'full'
        );

        if (!$image) {
            return null;
        }

        return [
            'id' => $id,

            'url' => esc_url_raw(
                $image[0],
                ['https']
            ),

            'width' => (int) $image[1],

            'height' => (int) $image[2],

            'alt' => sanitize_text_field(
                get_post_meta(
                    $id,
                    '_wp_attachment_image_alt',
                    true
                )
            ),
        ];
    }

    // ==========================================
    // Public Banner Data
    // ==========================================

    private static function prepare_banner(
        WP_Post $post,
        array $settings
    ): ?array {

        $desktop = self::prepare_image(
            (int) $settings['desktop_image_id']
        );

        if (
            !$desktop ||
            empty($desktop['url'])
        ) {
            return null;
        }

        $mobile = self::prepare_image(
            (int) $settings['mobile_image_id']
        );

        if (
            !$mobile ||
            empty($mobile['url'])
        ) {
            $mobile = $desktop;
        }

        return [
            'id' => $post->ID,

            'position' => $settings['position'],

            'heading' => $settings['heading'],

            'subtitle' => $settings['subtitle'],

            'button_text' => $settings['button_text'],

            'link' => $settings['link'],

            'target' => $settings['target'],

            'sort_order' =>
                (int) $settings['sort_order'],

            'category_id' =>
                (int) $settings['category_id'],

            'desktop_image' => $desktop,

            'mobile_image' => $mobile,
        ];
    }

    // ==========================================
    // Retrieve Active Banners
    // ==========================================

    public static function get_banners(
        string $position = '',
        int $category_id = 0
    ): array {

        $posts = get_posts([
            'post_type' => self::POST_TYPE,

            'post_status' => 'publish',

            'posts_per_page' => -1,

            'orderby' => 'ID',

            'order' => 'ASC',

            'no_found_rows' => true,

            'update_post_term_cache' => false,
        ]);

        $banners = [];

        foreach ($posts as $post) {

            if (!empty($post->post_password)) {
                continue;
            }

            $settings = self::get_settings(
                $post->ID
            );

            if (
                self::banner_status($settings)
                !== 'active'
            ) {
                continue;
            }

            if (
                $position !== '' &&
                $settings['position'] !== $position
            ) {
                continue;
            }

            if (
                $category_id > 0 &&
                (int) $settings['category_id']
                    !== $category_id
            ) {
                continue;
            }

            $banner = self::prepare_banner(
                $post,
                $settings
            );

            if ($banner !== null) {
                $banners[] = $banner;
            }
        }

        usort(
            $banners,
            static function ($a, $b) {

                return (
                    $a['sort_order'] <=>
                    $b['sort_order']
                ) ?: (
                    $a['id'] <=> $b['id']
                );
            }
        );

        return $banners;
    }

    // ==========================================
    // REST API
    // ==========================================

    public static function register_routes(): void {

        register_rest_route(
            'techbazar/v1',
            '/banners',
            [
                'methods' => WP_REST_Server::READABLE,

                'callback' => [
                    self::class,
                    'rest_banners'
                ],

                'permission_callback' =>
                    '__return_true',

                'args' => [
                    'position' => [
                        'type' => 'string',

                        'required' => false,

                        'enum' => array_keys(
                            self::positions()
                        ),
                    ],

                    'category_id' => [
                        'type' => 'integer',

                        'required' => false,

                        'minimum' => 1,
                    ],
                ],
            ]
        );
    }

    public static function rest_banners(
        WP_REST_Request $request
    ): WP_REST_Response {

        $position = sanitize_key(
            $request->get_param('position') ?? ''
        );

        $category_id = absint(
            $request->get_param('category_id') ?? 0
        );

        $items = self::get_banners(
            $position,
            $category_id
        );

        $response = new WP_REST_Response(
            [
                'count' => count($items),

                'items' => $items,
            ],
            200
        );

        $response->header(
            'Cache-Control',
            'no-store'
        );

        return $response;
    }

    // ==========================================
    // Admin List Columns
    // ==========================================

    public static function admin_columns(
        array $columns
    ): array {

        return [
            'cb' => $columns['cb'] ?? '',

            'tbhc_preview' => 'Preview',

            'title' => 'Banner Name',

            'tbhc_position' => 'Position',

            'tbhc_status' => 'Status',

            'tbhc_order' => 'Order',

            'date' => 'Date',
        ];
    }

    public static function render_admin_column(
        string $column,
        int $post_id
    ): void {

        $settings = self::get_settings(
            $post_id
        );

        switch ($column) {

            case 'tbhc_preview':

                $image = wp_get_attachment_image(
                    (int) $settings['desktop_image_id'],
                    [120, 70],
                    false,
                    ['class' => 'tbhc-list-preview']
                );

                echo $image
                    ? wp_kses_post($image)
                    : 'No image';

                break;

            case 'tbhc_position':

                $positions = self::positions();

                echo esc_html(
                    $positions[$settings['position']]
                    ?? 'Unknown'
                );

                break;

            case 'tbhc_status':

                $status = get_post_status($post_id)
                    === 'publish'
                    ? self::banner_status($settings)
                    : get_post_status($post_id);

                printf(
                    '<span class="tbhc-banner-status tbhc-banner-status-%s">%s</span>',
                    esc_attr($status),
                    esc_html(
                        ucfirst(
                            str_replace('_', ' ', $status)
                        )
                    )
                );

                break;

            case 'tbhc_order':

                echo esc_html(
                    (string) $settings['sort_order']
                );

                break;
        }
    }
}