<?php

if (!defined('ABSPATH')) {
    exit;
}

final class TBHC_Menus {

    public const OPTION = 'techbazar_headless_menus';

    public const MAX_DEPTH = 5;

    public static function init(): void {

        add_action(
            'admin_menu',
            [self::class, 'register_admin_menu'],
            20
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
    // Available Menu Locations
    // ==========================================

    public static function locations(): array {

        return [

            'primary' => [
                'label' => 'Primary Navigation',
                'description' =>
                    'Main desktop navigation menu.',
            ],

            'categories' => [
                'label' => 'All Categories / Mega Menu',
                'description' =>
                    'Product categories and nested subcategories.',
            ],

            'topbar' => [
                'label' => 'Top Bar Navigation',
                'description' =>
                    'Small links above the main header.',
            ],

            'mobile' => [
                'label' => 'Mobile Navigation',
                'description' =>
                    'Dedicated navigation for mobile devices.',
            ],

            'footer_company' => [
                'label' => 'Footer - Company',
                'description' =>
                    'Company information and useful links.',
            ],

            'footer_support' => [
                'label' => 'Footer - Customer Support',
                'description' =>
                    'Customer service and policy links.',
            ],

            'footer_categories' => [
                'label' => 'Footer - Categories',
                'description' =>
                    'Popular product category links.',
            ],

        ];
    }

    public static function defaults(): array {

        return array_fill_keys(
            array_keys(self::locations()),
            0
        );
    }

    // ==========================================
    // Saved Menu Configuration
    // ==========================================

    public static function get_settings(): array {

        $saved = get_option(
            self::OPTION,
            []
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

    public static function sanitize_settings($input): array {

        if (!is_array($input)) {
            return self::get_settings();
        }

        $output = self::defaults();

        foreach ($output as $location => $value) {

            $menu_id = absint(
                $input[$location] ?? 0
            );

            if (
                $menu_id &&
                wp_get_nav_menu_object($menu_id)
            ) {
                $output[$location] = $menu_id;
            }
        }

        return $output;
    }

    // ==========================================
    // Admin Dashboard
    // ==========================================

    public static function register_admin_menu(): void {

        add_submenu_page(
            'techbazar-headless',
            'Navigation Menus',
            'Navigation Menus',
            'manage_options',
            'techbazar-headless-menus',
            [self::class, 'render_page'],
            1
        );
    }

    public static function register_settings(): void {

        register_setting(
            'tbhc_menus_group',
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

        $locations = self::locations();

        $menus = wp_get_nav_menus();

        require TBHC_PATH . 'admin/menus-page.php';
    }

    // ==========================================
    // URL Normalization
    // ==========================================

    private static function normalize_url(
        string $url
    ): string {

        $url = trim($url);

        if ($url === '') {
            return '';
        }

        // Anchor links.
        if (strpos($url, '#') === 0) {
            return sanitize_text_field($url);
        }

        // Reject protocol-relative URLs.
        if (strpos($url, '//') === 0) {
            return '';
        }

        // Relative internal links.
        if (strpos($url, '/') === 0) {

            return esc_url_raw(
                $url,
                ['http', 'https']
            );
        }

        $url = esc_url_raw(
            $url,
            ['http', 'https', 'mailto', 'tel']
        );

        if (!$url) {
            return '';
        }

        $parts = wp_parse_url($url);

        if (!is_array($parts)) {
            return '';
        }

        $scheme = strtolower(
            $parts['scheme'] ?? ''
        );

        if (
            in_array(
                $scheme,
                ['mailto', 'tel'],
                true
            )
        ) {
            return $url;
        }

        if (
            !in_array(
                $scheme,
                ['http', 'https'],
                true
            )
        ) {
            return '';
        }

        $site_host = strtolower(
            (string) wp_parse_url(
                home_url('/'),
                PHP_URL_HOST
            )
        );

        $url_host = strtolower(
            $parts['host'] ?? ''
        );

        // Support www and non-www versions.
        $site_host = preg_replace(
            '/^www\./i',
            '',
            $site_host
        );

        $url_host = preg_replace(
            '/^www\./i',
            '',
            $url_host
        );

        // Convert same-site URLs into relative URLs.
        if (
            $url_host &&
            $url_host === $site_host
        ) {

            $path = $parts['path'] ?? '/';

            if (
                strpos($path, '//') === 0 ||
                strpos($path, '\\') !== false
            ) {
                return '';
            }

            if (!empty($parts['query'])) {
                $path .= '?' . $parts['query'];
            }

            if (!empty($parts['fragment'])) {
                $path .= '#' . $parts['fragment'];
            }

            return $path;
        }

        // Keep valid external links.
        return $url;
    }

    // ==========================================
    // Public Menu Item Validation
    // ==========================================

    private static function is_public_item(
        $item
    ): bool {

        if (!empty($item->_invalid)) {
            return false;
        }

        if ($item->type === 'post_type') {

            $post = get_post(
                (int) $item->object_id
            );

            if (
                !$post ||
                $post->post_status !== 'publish' ||
                !empty($post->post_password) ||
                !is_post_type_viewable($post->post_type)
            ) {
                return false;
            }
        }

        if ($item->type === 'taxonomy') {

            $taxonomy = get_taxonomy(
                $item->object
            );

            if (
                !$taxonomy ||
                !$taxonomy->publicly_queryable
            ) {
                return false;
            }

            $term = get_term(
                (int) $item->object_id,
                $item->object
            );

            if (!$term || is_wp_error($term)) {
                return false;
            }
        }

        return true;
    }

    // ==========================================
    // Menu Item Serialization
    // ==========================================

    private static function prepare_item(
        $item
    ): array {

        $classes = [];

        foreach ((array) $item->classes as $class) {

            if (!is_string($class)) {
                continue;
            }

            $class = sanitize_html_class(
                $class
            );

            if ($class !== '') {
                $classes[] = $class;
            }
        }

        $url = self::normalize_url(
            (string) $item->url
        );

        $external = false;

        if (
            preg_match(
                '#^https?://#i',
                $url
            )
        ) {
            $external = true;
        }

        return [

            'id' => (int) $item->ID,

            'parent_id' =>
                (int) $item->menu_item_parent,

            'label' => html_entity_decode(
                wp_strip_all_tags(
                    (string) $item->title
                ),
                ENT_QUOTES | ENT_HTML5,
                'UTF-8'
            ),

            'url' => $url,

            'target' =>
                $item->target === '_blank'
                    ? '_blank'
                    : '_self',

            'external' => $external,

            'type' => sanitize_key(
                $item->type
            ),

            'object' => sanitize_key(
                $item->object
            ),

            'object_id' =>
                (int) $item->object_id,

            'description' => sanitize_textarea_field(
                $item->description ?? ''
            ),

            'classes' => array_values(
                array_unique($classes)
            ),

            'order' => (int) $item->menu_order,

            'children' => [],

        ];
    }

    // ==========================================
    // Build Nested Navigation Tree
    // ==========================================

    private static function build_tree(
        array $grouped,
        int $parent_id = 0,
        int $depth = 1,
        array $ancestors = []
    ): array {

        if ($depth > self::MAX_DEPTH) {
            return [];
        }

        $tree = [];

        $children = $grouped[$parent_id] ?? [];

        foreach ($children as $item) {

            $id = (int) $item['id'];

            // Prevent recursive parent loops.
            if (
                in_array(
                    $id,
                    $ancestors,
                    true
                )
            ) {
                continue;
            }

            $next_ancestors = $ancestors;

            $next_ancestors[] = $id;

            $item['children'] =
                self::build_tree(
                    $grouped,
                    $id,
                    $depth + 1,
                    $next_ancestors
                );

            $tree[] = $item;
        }

        return $tree;
    }

    // ==========================================
    // Fetch Menu by Configured Location
    // ==========================================

    public static function get_menu(
        string $location
    ): array {

        $settings = self::get_settings();

        $menu_id = absint(
            $settings[$location] ?? 0
        );

        if (!$menu_id) {
            return [];
        }

        $items = wp_get_nav_menu_items(
            $menu_id,
            [
                'post_status' => 'publish',

                'orderby' => 'menu_order',

                'order' => 'ASC',
            ]
        );

        if (!$items || !is_array($items)) {
            return [];
        }

        $grouped = [];

        foreach ($items as $item) {

            if (!self::is_public_item($item)) {
                continue;
            }

            $prepared = self::prepare_item(
                $item
            );

            if ($prepared['url'] === '') {
                continue;
            }

            $parent_id = $prepared['parent_id'];

            $grouped[$parent_id][] = $prepared;
        }

        return self::build_tree($grouped);
    }

    // ==========================================
    // REST API
    // ==========================================

    public static function register_routes(): void {

        register_rest_route(
            'techbazar/v1',
            '/menus',
            [
                'methods' =>
                    WP_REST_Server::READABLE,

                'callback' => [
                    self::class,
                    'get_all_menus'
                ],

                'permission_callback' =>
                    '__return_true',
            ]
        );

        register_rest_route(
            'techbazar/v1',
            '/menus/(?P<location>[a-z_]+)',
            [
                'methods' =>
                    WP_REST_Server::READABLE,

                'callback' => [
                    self::class,
                    'get_single_menu'
                ],

                'permission_callback' =>
                    '__return_true',
            ]
        );
    }

    public static function get_all_menus():
        WP_REST_Response {

        $data = [];

        foreach (
            self::locations()
            as $location => $config
        ) {

            $data[$location] =
                self::get_menu($location);
        }

        // Fall back to primary navigation on mobile.
        if (empty($data['mobile'])) {

            $data['mobile'] =
                $data['primary'];
        }

        $response = new WP_REST_Response(
            $data,
            200
        );

        $response->header(
            'Cache-Control',
            'no-store'
        );

        return $response;
    }

    public static function get_single_menu(
        WP_REST_Request $request
    ) {

        $location = sanitize_key(
            $request->get_param('location')
        );

        $locations = self::locations();

        if (!isset($locations[$location])) {

            return new WP_Error(
                'tbhc_invalid_menu_location',
                'Invalid menu location.',
                ['status' => 404]
            );
        }

        $items = self::get_menu($location);

        if (
            $location === 'mobile' &&
            empty($items)
        ) {

            $items = self::get_menu(
                'primary'
            );
        }

        $response = new WP_REST_Response(
            [
                'location' => $location,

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
}