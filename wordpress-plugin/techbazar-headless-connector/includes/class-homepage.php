<?php

if (!defined('ABSPATH')) {
    exit;
}

final class TBHC_Homepage {

    public const POST_TYPE = 'tbhc_home_section';

    public const META_KEY = '_tbhc_home_section_settings';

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
            [self::class, 'save_section'],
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
    // Available Section Types
    // ==========================================

    public static function section_types(): array {

        return [

            'hero' => 'Hero Slider',

            'latest_products' => 'Latest Products',

            'featured_products' => 'Featured Products',

            'best_selling' => 'Best Selling Products',

            'top_rated' => 'Top Rated Products',

            'sale_products' => 'Sale Products',

            'category_products' => 'Category-wise Products',

            'selected_products' => 'Manually Selected Products',

            'categories' => 'Product Category Grid',

            'brands' => 'Product Brands',

            'banners' => 'Promotional Banners',
        ];
    }

    // ==========================================
    // Default Settings
    // ==========================================

    public static function defaults(): array {

        return [

            'enabled' => false,

            'type' => 'latest_products',

            'heading' => '',

            'subtitle' => '',

            'layout' => 'grid',

            'sort_order' => 10,

            'item_limit' => 12,

            'desktop_columns' => 6,

            'tablet_columns' => 3,

            'mobile_columns' => 2,

            'category_id' => 0,

            'product_ids' => [],

            'category_ids' => [],

            'banner_position' => 'homepage_mid',

            'show_view_all' => false,

            'view_all_text' => 'View All',

            'view_all_url' => '',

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

        $capabilities = array_fill_keys(
            [
                'edit_post',
                'read_post',
                'delete_post',
                'edit_posts',
                'edit_others_posts',
                'publish_posts',
                'read_private_posts',
                'delete_posts',
                'delete_private_posts',
                'delete_published_posts',
                'delete_others_posts',
                'edit_private_posts',
                'edit_published_posts',
                'create_posts',
            ],
            'manage_options'
        );

        register_post_type(
            self::POST_TYPE,
            [
                'labels' => [
                    'name' => 'Homepage Builder',

                    'singular_name' => 'Homepage Section',

                    'menu_name' => 'Homepage Builder',

                    'all_items' => 'Homepage Builder',

                    'add_new' => 'Add Section',

                    'add_new_item' => 'Add Homepage Section',

                    'edit_item' => 'Edit Homepage Section',

                    'new_item' => 'New Homepage Section',

                    'search_items' => 'Search Sections',

                    'not_found' => 'No sections found',

                    'not_found_in_trash' =>
                        'No sections found in Trash',
                ],

                'public' => false,

                'publicly_queryable' => false,

                'show_ui' => true,

                'show_in_menu' => 'techbazar-headless',

                'show_in_rest' => false,

                'show_in_admin_bar' => false,

                'show_in_nav_menus' => false,

                'exclude_from_search' => true,

                'has_archive' => false,

                'rewrite' => false,

                'query_var' => false,

                'supports' => ['title'],

                'map_meta_cap' => false,

                'capabilities' => $capabilities,
            ]
        );
    }

    // ==========================================
    // Register Admin Meta Box
    // ==========================================

    public static function register_meta_boxes(
        $post
    ): void {

        add_meta_box(
            'tbhc_homepage_fields',

            'Homepage Section Configuration',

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

        $types = self::section_types();

        $banner_positions = class_exists('TBHC_Banners')
            ? TBHC_Banners::positions()
            : [];

        wp_nonce_field(
            'tbhc_save_home_section',
            'tbhc_home_section_nonce'
        );

        require TBHC_PATH .
            'admin/homepage-fields.php';
    }

    // ==========================================
    // Input Sanitization Helpers
    // ==========================================

    private static function text(
        $value
    ): string {

        return is_string($value)
            ? sanitize_text_field($value)
            : '';
    }

    private static function number(
        $value,
        int $default,
        int $minimum,
        int $maximum
    ): int {

        if (
            !is_scalar($value) ||
            !is_numeric($value)
        ) {
            return $default;
        }

        return max(
            $minimum,
            min(
                (int) $value,
                $maximum
            )
        );
    }

    private static function parse_ids(
        $value
    ): array {

        if (is_string($value)) {

            $value = preg_split(
                '/[\s,]+/',
                $value,
                -1,
                PREG_SPLIT_NO_EMPTY
            );
        }

        if (!is_array($value)) {
            return [];
        }

        $ids = [];

        foreach ($value as $item) {

            if (
                !is_scalar($item) ||
                !ctype_digit((string) $item)
            ) {
                continue;
            }

            $id = (int) $item;

            if ($id > 0) {
                $ids[] = $id;
            }
        }

        return array_slice(
            array_values(
                array_unique($ids)
            ),
            0,
            100
        );
    }

    private static function validate_category(
        int $id
    ): int {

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

    private static function validate_categories(
        array $ids
    ): array {

        $valid = [];

        foreach ($ids as $id) {

            $id = self::validate_category(
                (int) $id
            );

            if ($id) {
                $valid[] = $id;
            }
        }

        return $valid;
    }

    private static function validate_products(
        array $ids
    ): array {

        if (!function_exists('wc_get_product')) {
            return [];
        }

        $valid = [];

        foreach ($ids as $id) {

            $product = wc_get_product($id);

            if (!$product) {
                continue;
            }

            if (
                $product->get_status() !== 'publish' ||
                get_post_field('post_password', $id) !== '' ||
                $product->is_type('variation')
            ) {
                continue;
            }

            if (
                !in_array(
                    $product->get_catalog_visibility(),
                    ['visible', 'catalog'],
                    true
                )
            ) {
                continue;
            }

            $valid[] = (int) $id;
        }

        return $valid;
    }

    // ==========================================
    // Safe Link Validation
    // ==========================================

    private static function sanitize_link(
        $value
    ): string {

        if (!is_string($value)) {
            return '';
        }

        $url = trim($value);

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

        if (strpos($url, '/') === 0) {

            return esc_url_raw(
                $url,
                ['https']
            );
        }

        $parts = wp_parse_url($url);

        if (
            !is_array($parts) ||
            ($parts['scheme'] ?? '') !== 'https' ||
            empty($parts['host']) ||
            isset($parts['user']) ||
            isset($parts['pass'])
        ) {
            return '';
        }

        return esc_url_raw(
            $url,
            ['https']
        );
    }

    // ==========================================
    // Save Homepage Section
    // ==========================================

    public static function save_section(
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

        $nonce = $_POST['tbhc_home_section_nonce']
            ?? '';

        if (
            !is_string($nonce) ||
            !wp_verify_nonce(
                sanitize_text_field(
                    wp_unslash($nonce)
                ),
                'tbhc_save_home_section'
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
            !isset($_POST['tbhc_home']) ||
            !is_array($_POST['tbhc_home'])
        ) {
            return;
        }

        $input = wp_unslash(
            $_POST['tbhc_home']
        );

        $type = self::text(
            $input['type'] ?? ''
        );

        $types = self::section_types();

        if (!isset($types[$type])) {
            $type = 'latest_products';
        }

        $layout = self::text(
            $input['layout'] ?? 'grid'
        );

        if (
            !in_array(
                $layout,
                ['grid', 'carousel'],
                true
            )
        ) {
            $layout = 'grid';
        }

        $category_id = self::validate_category(
            self::number(
                $input['category_id'] ?? 0,
                0,
                0,
                PHP_INT_MAX
            )
        );

        $product_ids = self::validate_products(
            self::parse_ids(
                $input['product_ids'] ?? ''
            )
        );

        $category_ids = self::validate_categories(
            self::parse_ids(
                $input['category_ids'] ?? ''
            )
        );

        $banner_position = self::text(
            $input['banner_position'] ?? 'homepage_mid'
        );

        $positions = class_exists('TBHC_Banners')
            ? TBHC_Banners::positions()
            : [];

        if (!isset($positions[$banner_position])) {
            $banner_position = 'homepage_mid';
        }

        $enabled =
            ($input['enabled'] ?? '') === '1';

        // Required configuration checks.

        if (
            $type === 'category_products' &&
            !$category_id
        ) {
            $enabled = false;
        }

        if (
            $type === 'selected_products' &&
            empty($product_ids)
        ) {
            $enabled = false;
        }

        if (
            $type === 'brands' &&
            !taxonomy_exists('product_brand')
        ) {
            $enabled = false;
        }

        $view_all_url = self::sanitize_link(
            $input['view_all_url'] ?? ''
        );

        $output = [

            'enabled' => $enabled,

            'type' => $type,

            'heading' => self::text(
                $input['heading'] ?? ''
            ),

            'subtitle' => self::text(
                $input['subtitle'] ?? ''
            ),

            'layout' => $layout,

            'sort_order' => self::number(
                $input['sort_order'] ?? 10,
                10,
                0,
                9999
            ),

            'item_limit' => self::number(
                $input['item_limit'] ?? 12,
                12,
                1,
                48
            ),

            'desktop_columns' => self::number(
                $input['desktop_columns'] ?? 6,
                6,
                1,
                8
            ),

            'tablet_columns' => self::number(
                $input['tablet_columns'] ?? 3,
                3,
                1,
                6
            ),

            'mobile_columns' => self::number(
                $input['mobile_columns'] ?? 2,
                2,
                1,
                4
            ),

            'category_id' => $category_id,

            'product_ids' => $product_ids,

            'category_ids' => $category_ids,

            'banner_position' => $banner_position,

            'show_view_all' =>
                ($input['show_view_all'] ?? '') === '1'
                && $view_all_url !== '',

            'view_all_text' => self::text(
                $input['view_all_text'] ?? 'View All'
            ) ?: 'View All',

            'view_all_url' => $view_all_url,
        ];

        update_post_meta(
            $post_id,
            self::META_KEY,
            $output
        );
    }

    // ==========================================
    // Generate Product Query Configuration
    // ==========================================

    private static function product_query(
        array $settings
    ): array {

        $query = [
            'per_page' => (int) $settings['item_limit'],
            'page' => 1,
            'order' => 'desc',
            'orderby' => 'date',
            'catalog_visibility' => 'catalog',
        ];

        switch ($settings['type']) {

            case 'featured_products':

                $query['featured'] = true;

                break;

            case 'best_selling':

                $query['orderby'] = 'popularity';

                break;

            case 'top_rated':

                $query['orderby'] = 'rating';

                break;

            case 'sale_products':

                $query['on_sale'] = true;

                break;

            case 'category_products':

                $query['category'] =
                    (int) $settings['category_id'];

                break;

            case 'selected_products':

                $query['include'] = implode(
                    ',',
                    $settings['product_ids']
                );

                $query['orderby'] = 'include';

                $query['order'] = 'asc';

                break;
        }

        return $query;
    }

    // ==========================================
    // Prepare Public Section Data
    // ==========================================

    private static function prepare_section(
        WP_Post $post,
        array $settings
    ): ?array {

        $types = self::section_types();

        if (!isset($types[$settings['type']])) {
            return null;
        }

        if ($settings['type'] === 'selected_products') {

            $settings['product_ids'] =
                self::validate_products(
                    (array) $settings['product_ids']
                );

            if (empty($settings['product_ids'])) {
                return null;
            }
        }

        if (
            $settings['type'] === 'category_products' &&
            !self::validate_category(
                (int) $settings['category_id']
            )
        ) {
            return null;
        }

        if (
            $settings['type'] === 'brands' &&
            !taxonomy_exists('product_brand')
        ) {
            return null;
        }

        if (
            $settings['type'] === 'hero' ||
            $settings['type'] === 'banners'
        ) {

            if (!class_exists('TBHC_Banners')) {
                return null;
            }
        }

        $product_types = [
            'latest_products',
            'featured_products',
            'best_selling',
            'top_rated',
            'sale_products',
            'category_products',
            'selected_products',
        ];

        $query = null;

        if (
            in_array(
                $settings['type'],
                $product_types,
                true
            )
        ) {

            $query = self::product_query(
                $settings
            );
        }

        $categories = self::validate_categories(
            (array) $settings['category_ids']
        );

        return [

            'id' => (int) $post->ID,

            'type' => $settings['type'],

            'heading' => html_entity_decode(
                $settings['heading'],
                ENT_QUOTES | ENT_HTML5,
                'UTF-8'
            ),

            'subtitle' => html_entity_decode(
                $settings['subtitle'],
                ENT_QUOTES | ENT_HTML5,
                'UTF-8'
            ),

            'layout' => $settings['layout'],

            'sort_order' =>
                (int) $settings['sort_order'],

            'item_limit' =>
                (int) $settings['item_limit'],

            'columns' => [

                'desktop' =>
                    (int) $settings['desktop_columns'],

                'tablet' =>
                    (int) $settings['tablet_columns'],

                'mobile' =>
                    (int) $settings['mobile_columns'],
            ],

            'category_id' =>
                (int) $settings['category_id'],

            'category_ids' => $categories,

            'product_ids' => (
                $settings['type'] === 'selected_products'
            ) ? $settings['product_ids'] : [],

            'banner_position' =>
                $settings['type'] === 'hero'
                    ? 'hero'
                    : $settings['banner_position'],

            'view_all' => [

                'enabled' =>
                    (bool) $settings['show_view_all'],

                'text' =>
                    $settings['view_all_text'],

                'url' =>
                    $settings['view_all_url'],
            ],

            'query' => $query,
        ];
    }

    // ==========================================
    // Retrieve Active Homepage Sections
    // ==========================================

    public static function get_sections(): array {

        $posts = get_posts([
            'post_type' => self::POST_TYPE,

            'post_status' => 'publish',

            'posts_per_page' => -1,

            'orderby' => 'ID',

            'order' => 'ASC',

            'no_found_rows' => true,

            'update_post_term_cache' => false,
        ]);

        $sections = [];

        foreach ($posts as $post) {

            if (!empty($post->post_password)) {
                continue;
            }

            $settings = self::get_settings(
                $post->ID
            );

            if (empty($settings['enabled'])) {
                continue;
            }

            $section = self::prepare_section(
                $post,
                $settings
            );

            if ($section !== null) {
                $sections[] = $section;
            }
        }

        usort(
            $sections,
            static function ($a, $b) {

                return (
                    $a['sort_order'] <=>
                    $b['sort_order']
                ) ?: (
                    $a['id'] <=> $b['id']
                );
            }
        );

        return $sections;
    }

    // ==========================================
    // REST API Registration
    // ==========================================

    public static function register_routes(): void {

        register_rest_route(
            'techbazar/v1',
            '/homepage',
            [
                'methods' =>
                    WP_REST_Server::READABLE,

                'callback' => [
                    self::class,
                    'rest_homepage'
                ],

                'permission_callback' =>
                    '__return_true',
            ]
        );
    }

    public static function rest_homepage():
        WP_REST_Response {

        $sections = self::get_sections();

        $response = new WP_REST_Response(
            [
                'schema_version' => 1,

                'count' => count($sections),

                'sections' => $sections,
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

            'title' => 'Section Name',

            'tbhc_section_type' => 'Section Type',

            'tbhc_section_layout' => 'Layout',

            'tbhc_section_limit' => 'Items',

            'tbhc_section_order' => 'Order',

            'tbhc_section_status' => 'Status',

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

            case 'tbhc_section_type':

                $types = self::section_types();

                echo esc_html(
                    $types[$settings['type']]
                    ?? 'Unknown'
                );

                break;

            case 'tbhc_section_layout':

                echo esc_html(
                    ucfirst($settings['layout'])
                );

                break;

            case 'tbhc_section_limit':

                echo esc_html(
                    (string) $settings['item_limit']
                );

                break;

            case 'tbhc_section_order':

                echo esc_html(
                    (string) $settings['sort_order']
                );

                break;

            case 'tbhc_section_status':

                $active =
                    get_post_status($post_id) === 'publish'
                    && !empty($settings['enabled']);

                if ($active) {

                    echo '<span class="tbhc-status-active">Enabled</span>';

                } else {

                    echo '<span class="tbhc-status-inactive">Inactive</span>';
                }

                break;
        }
    }
}