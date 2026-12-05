<?php

if (!defined('ABSPATH')) {
    exit;
}

final class TBHC_Webhooks {

    public const HOOK =
        'tbhc_deliver_webhook';

    public const GROUP =
        'techbazar-headless';

    private const MAX_ATTEMPTS = 4;

    private const EVENTS = [
        'product.updated',
        'product.deleted',
        'stock.updated',
        'category.updated',
        'brand.updated',
        'settings.updated',
        'menus.updated',
        'banners.updated',
        'homepage.updated',
        'footer.updated',
        'cache.purge_all',
    ];

    // ==========================================
    // Initialize Module
    // ==========================================

    public static function init(): void {

        add_action(
            self::HOOK,
            [self::class, 'deliver'],
            10,
            4
        );

        // Product changes.
        add_action(
            'woocommerce_update_product',
            [self::class, 'product_updated'],
            20,
            1
        );

        add_action(
            'woocommerce_new_product',
            [self::class, 'product_updated'],
            20,
            1
        );

        add_action(
            'woocommerce_update_product_variation',
            [self::class, 'product_updated'],
            20,
            1
        );

        // Product inventory.
        add_action(
            'woocommerce_product_set_stock',
            [self::class, 'stock_updated']
        );

        add_action(
            'woocommerce_variation_set_stock',
            [self::class, 'stock_updated']
        );

        add_action(
            'woocommerce_product_set_stock_status',
            [self::class, 'stock_status_updated'],
            20,
            1
        );

        add_action(
            'woocommerce_variation_set_stock_status',
            [self::class, 'stock_status_updated'],
            20,
            1
        );

        // Category changes.
        foreach (
            ['created', 'edited', 'delete']
            as $action
        ) {

            add_action(
                $action . '_product_cat',
                [self::class, 'category_updated'],
                20,
                1
            );

            add_action(
                $action . '_product_brand',
                [self::class, 'brand_updated'],
                20,
                1
            );
        }

        // General settings.
        add_action(
            'update_option_' . TBHC_OPTION,
            [self::class, 'settings_updated'],
            20,
            0
        );

        // Menu assignments.
        add_action(
            'update_option_' . TBHC_Menus::OPTION,
            [self::class, 'menus_updated'],
            20,
            0
        );

        // Native WordPress menu changes.
        add_action(
            'wp_update_nav_menu',
            [self::class, 'menus_updated'],
            20,
            0
        );

        add_action(
            'wp_delete_nav_menu',
            [self::class, 'menus_updated'],
            20,
            0
        );

        // Banner changes.
        add_action(
            'save_post_tbhc_banner',
            [self::class, 'banner_updated'],
            100,
            1
        );

        // Homepage changes.
        add_action(
            'save_post_tbhc_home_section',
            [self::class, 'homepage_updated'],
            100,
            1
        );

        // Footer configuration.
        add_action(
            'update_option_' . TBHC_Footer::OPTION,
            [self::class, 'footer_updated'],
            20,
            0
        );

        // Post deletion.
        add_action(
            'deleted_post',
            [self::class, 'post_deleted'],
            20,
            2
        );

        // Publish, draft, trash and restore.
        add_action(
            'transition_post_status',
            [self::class, 'post_status_changed'],
            20,
            3
        );

        // Admin page.
        add_action(
            'admin_menu',
            [self::class, 'register_admin_menu'],
            30
        );

        // Secure manual purge.
        add_action(
            'admin_post_tbhc_purge_cache',
            [self::class, 'manual_purge']
        );
    }

    // ==========================================
    // Configuration
    // ==========================================

    public static function is_enabled(): bool {

        if (
            !defined('TBHC_WEBHOOK_ENABLED') ||
            TBHC_WEBHOOK_ENABLED !== true
        ) {
            return false;
        }

        if (
            !defined('TBHC_WEBHOOK_URL') ||
            !is_string(TBHC_WEBHOOK_URL)
        ) {
            return false;
        }

        if (
            !defined('TBHC_WEBHOOK_SECRET') ||
            !is_string(TBHC_WEBHOOK_SECRET)
        ) {
            return false;
        }

        if (
            !preg_match(
                '/^[a-f0-9]{64}$/i',
                TBHC_WEBHOOK_SECRET
            )
        ) {
            return false;
        }

        $url = wp_parse_url(
            TBHC_WEBHOOK_URL
        );

        if (
            !is_array($url) ||
            ($url['scheme'] ?? '') !== 'https' ||
            empty($url['host']) ||
            ($url['path'] ?? '') !== '/api/revalidate' ||
            isset($url['user']) ||
            isset($url['pass']) ||
            isset($url['query']) ||
            isset($url['fragment']) ||
            (
                isset($url['port']) &&
                (int) $url['port'] !== 443
            )
        ) {
            return false;
        }

        return true;
    }

    // ==========================================
    // Queue Webhook Events
    // ==========================================

    public static function queue(
        string $event,
        int $object_id = 0
    ): bool {

        if (!self::is_enabled()) {
            return false;
        }

        if (
            !in_array(
                $event,
                self::EVENTS,
                true
            )
        ) {
            return false;
        }

        // Coalesce equivalent events within
        // the current WordPress request.
        static $queued = [];

        $key = $event;

        if (
            $event === 'cache.purge_all'
        ) {
            $key = $event . ':manual';
        }

        if (isset($queued[$key])) {
            return true;
        }

        $args = [
            $event,
            max(0, $object_id),
            1,
            wp_generate_uuid4(),
        ];

        $scheduled = self::schedule(
            $args,
            5
        );

        if ($scheduled) {
            $queued[$key] = true;
        }

        return $scheduled;
    }

    private static function schedule(
        array $args,
        int $delay
    ): bool {

        $time = time() + $delay;

        // Prefer WooCommerce Action Scheduler.
        if (
            function_exists('as_schedule_single_action') &&
            did_action('action_scheduler_init')
        ) {

            try {

                $action_id =
                    as_schedule_single_action(
                        $time,
                        self::HOOK,
                        $args,
                        self::GROUP,
                        false
                    );

                if ($action_id > 0) {
                    return true;
                }

            } catch (Throwable $error) {

                // Fall back to WordPress Cron.
            }
        }

        $result = wp_schedule_single_event(
            $time,
            self::HOOK,
            $args,
            true
        );

        return !is_wp_error($result)
            && $result === true;
    }

    // ==========================================
    // Event Handlers
    // ==========================================

    public static function product_updated(
        $product_id
    ): void {

        self::queue(
            'product.updated',
            absint($product_id)
        );
    }

    public static function stock_updated(
        $product
    ): void {

        if (
            is_object($product) &&
            method_exists($product, 'get_id')
        ) {

            self::queue(
                'stock.updated',
                absint($product->get_id())
            );
        }
    }

    public static function stock_status_updated(
        $product_id
    ): void {

        self::queue(
            'stock.updated',
            absint($product_id)
        );
    }

    public static function category_updated(
        $term_id
    ): void {

        self::queue(
            'category.updated',
            absint($term_id)
        );
    }

    public static function brand_updated(
        $term_id
    ): void {

        self::queue(
            'brand.updated',
            absint($term_id)
        );
    }

    public static function settings_updated(): void {

        self::queue('settings.updated');
    }

    public static function menus_updated(): void {

        self::queue('menus.updated');
    }

    public static function footer_updated(): void {

        self::queue('footer.updated');
    }

    public static function banner_updated(
        $post_id
    ): void {

        if (
            wp_is_post_revision($post_id) ||
            wp_is_post_autosave($post_id)
        ) {
            return;
        }

        self::queue(
            'banners.updated',
            absint($post_id)
        );
    }

    public static function homepage_updated(
        $post_id
    ): void {

        if (
            wp_is_post_revision($post_id) ||
            wp_is_post_autosave($post_id)
        ) {
            return;
        }

        self::queue(
            'homepage.updated',
            absint($post_id)
        );
    }

    public static function post_deleted(
        int $post_id,
        WP_Post $post
    ): void {

        switch ($post->post_type) {

            case 'product':
            case 'product_variation':

                self::queue(
                    'product.deleted',
                    $post_id
                );

                break;

            case 'tbhc_banner':

                self::queue(
                    'banners.updated',
                    $post_id
                );

                break;

            case 'tbhc_home_section':

                self::queue(
                    'homepage.updated',
                    $post_id
                );

                break;
        }
    }

    public static function post_status_changed(
        string $new_status,
        string $old_status,
        WP_Post $post
    ): void {

        if ($new_status === $old_status) {
            return;
        }

        if (
            $old_status !== 'publish' &&
            $new_status !== 'publish'
        ) {
            return;
        }

        switch ($post->post_type) {

            case 'product':
            case 'product_variation':

                self::queue(
                    'product.updated',
                    $post->ID
                );

                break;

            case 'tbhc_banner':

                self::queue(
                    'banners.updated',
                    $post->ID
                );

                break;

            case 'tbhc_home_section':

                self::queue(
                    'homepage.updated',
                    $post->ID
                );

                break;
        }
    }

    // ==========================================
    // Deliver Signed Webhook
    // ==========================================

    public static function deliver(
        string $event,
        int $object_id,
        int $attempt = 1,
        string $event_id = ''
    ): void {

        if (!self::is_enabled()) {
            return;
        }

        if (
            !in_array(
                $event,
                self::EVENTS,
                true
            )
        ) {
            return;
        }

        if ($event_id === '') {

            $event_id =
                wp_generate_uuid4();
        }

        $timestamp = (string) time();

        $body = wp_json_encode([
            'event' => $event,

            'source' =>
                'techbazar-headless-connector',

            'object_id' => max(
                0,
                $object_id
            ),
        ]);

        if (!is_string($body)) {
            return;
        }

        $signed_payload =
            $timestamp . '.' .
            $event_id . '.' .
            $body;

        $signature = hash_hmac(
            'sha256',
            $signed_payload,
            TBHC_WEBHOOK_SECRET
        );

        $response = wp_safe_remote_post(
            TBHC_WEBHOOK_URL,
            [
                'timeout' => 10,

                'redirection' => 0,

                'sslverify' => true,

                'blocking' => true,

                'headers' => [

                    'Content-Type' =>
                        'application/json',

                    'X-TBHC-Timestamp' =>
                        $timestamp,

                    'X-TBHC-Event-ID' =>
                        $event_id,

                    'X-TBHC-Signature' =>
                        'sha256=' . $signature,
                ],

                'body' => $body,

                'limit_response_size' =>
                    8192,
            ]
        );

        $status = is_wp_error($response)
            ? 0
            : (int) wp_remote_retrieve_response_code(
                $response
            );

        $success =
            $status >= 200 &&
            $status < 300;

        self::record_result(
            $event,
            $status,
            $attempt,
            $success
        );

        if ($success) {
            return;
        }

        // Retry temporary failures only.
        $retryable =
            $status === 0 ||
            $status === 408 ||
            $status === 429 ||
            $status >= 500;

        if (
            !$retryable ||
            $attempt >= self::MAX_ATTEMPTS
        ) {
            return;
        }

        $delay = min(
            300,
            15 * (2 ** ($attempt - 1))
        );

        self::schedule(
            [
                $event,
                $object_id,
                $attempt + 1,
                $event_id,
            ],
            $delay
        );
    }

    // ==========================================
    // Store Last Delivery Status
    // ==========================================

    private static function record_result(
        string $event,
        int $status,
        int $attempt,
        bool $success
    ): void {

        update_option(
            'tbhc_last_webhook_result',
            [
                'event' => $event,

                'http_status' => $status,

                'attempt' => $attempt,

                'success' => $success,

                'time' => gmdate('c'),
            ],
            false
        );
    }

    // ==========================================
    // Admin Dashboard
    // ==========================================

    public static function register_admin_menu(): void {

        add_submenu_page(
            'techbazar-headless',

            'Cache & Webhooks',

            'Cache & Webhooks',

            'manage_options',

            'techbazar-headless-cache',

            [self::class, 'render_page']
        );
    }

    public static function render_page(): void {

        if (
            !current_user_can('manage_options')
        ) {
            wp_die('Access denied.');
        }

        $enabled = self::is_enabled();

        $last_result = get_option(
            'tbhc_last_webhook_result',
            []
        );

        if (!is_array($last_result)) {
            $last_result = [];
        }

        require TBHC_PATH .
            'admin/cache-page.php';
    }

    // ==========================================
    // Manual Cache Purge
    // ==========================================

    public static function manual_purge(): void {

        if (
            !current_user_can('manage_options')
        ) {
            wp_die('Access denied.');
        }

        check_admin_referer(
            'tbhc_purge_cache'
        );

        $queued = self::queue(
            'cache.purge_all'
        );

        wp_safe_redirect(
            add_query_arg(
                [
                    'page' =>
                        'techbazar-headless-cache',

                    'purge' =>
                        $queued
                            ? 'queued'
                            : 'unavailable',
                ],
                admin_url('admin.php')
            )
        );

        exit;
    }
}