<?php
if (!defined('ABSPATH')) { exit; }

/** Explicit staging-only import into the native, cookie-authenticated WooCommerce cart. */
final class TBHC_Auth_Native_Cart_Import {
    private const SHORTCODE = 'tbhc_native_cart_import';
    private const ACTION = 'tbhc_native_cart_import';
    private static string $message = '';

    public static function init(): void {
        add_shortcode(self::SHORTCODE, [self::class, 'render']);
        add_action('template_redirect', [self::class, 'handle'], 20);
    }

    private static function enabled(): bool {
        return defined('TBHC_AUTH_NATIVE_IMPORT_ENABLED') && TBHC_AUTH_NATIVE_IMPORT_ENABLED === true
            && in_array(wp_get_environment_type(), ['local', 'development', 'staging'], true)
            && !is_multisite() && is_ssl() && class_exists('WooCommerce')
            && TBHC_Auth_Account_Data::enabled();
    }

    private static function owner(): int {
        if (!self::enabled() || !is_user_logged_in()) { throw new RuntimeException('Native import unavailable.'); }
        $user = wp_get_current_user();
        if (!$user instanceof WP_User || !TBHC_Auth_Customer::is_customer($user)) {
            throw new RuntimeException('Customer login required.');
        }
        if (!(WC()->session instanceof WC_Session_Handler) || !WC()->cart || (string) WC()->session->get_customer_id() !== (string) $user->ID) {
            throw new RuntimeException('Native WooCommerce session required.');
        }
        return (int) $user->ID;
    }

    private static function snapshot(int $id): array {
        global $wpdb;
        $table = TBHC_Auth_Account_Data::table();
        $row = $wpdb->get_row($wpdb->prepare(
            "SELECT revision, payload FROM {$table} WHERE user_id = %d AND resource = %s LIMIT 1", $id, 'cart'
        ), ARRAY_A);
        if ($wpdb->last_error !== '') { throw new RuntimeException('Snapshot unavailable.'); }
        if ($row === null) { return ['revision' => 0, 'items' => []]; }
        $data = json_decode($row['payload'], true, 32, JSON_THROW_ON_ERROR);
        if (!is_array($data) || !is_array($data['items'] ?? null) || count($data['items']) > 100
            || !is_array($data['coupons'] ?? null) || $data['coupons'] !== []) {
            throw new RuntimeException('Unsupported snapshot.');
        }
        $items = [];
        foreach ($data['items'] as $line) {
            if (!is_array($line) || array_diff(array_keys($line), ['id', 'quantity', 'variation'])
                || !is_int($line['id'] ?? null) || $line['id'] < 1 || $line['id'] > 9007199254740991
                || !is_int($line['quantity'] ?? null) || $line['quantity'] < 1 || $line['quantity'] > 9999
                || ($line['variation'] ?? []) !== [] || isset($items[$line['id']])) {
                throw new RuntimeException('Unsupported cart line.');
            }
            $product = wc_get_product($line['id']);
            if (!$product || !$product->is_type('simple')) { throw new RuntimeException('Unsupported product.'); }
            $items[$line['id']] = $line['quantity'];
        }
        ksort($items, SORT_NUMERIC);
        $revision = filter_var($row['revision'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 9007199254740990]]);
        if ($revision === false) { throw new RuntimeException('Invalid revision.'); }
        return ['revision' => $revision, 'items' => $items];
    }

    private static function normalize_native(array $lines): array {
        $items = [];
        $allowed = ['key', 'product_id', 'variation_id', 'variation', 'quantity', 'data', 'data_hash',
            'line_tax_data', 'line_subtotal', 'line_subtotal_tax', 'line_total', 'line_tax'];
        foreach ($lines as $line) {
            if (!is_array($line) || array_diff(array_keys($line), $allowed) || !empty($line['variation_id']) || !empty($line['variation'])
                || !is_int($line['product_id'] ?? null) || $line['product_id'] < 1
                || !is_int($line['quantity'] ?? null) || $line['quantity'] < 1 || $line['quantity'] > 9999
                || isset($items[$line['product_id']])) { throw new RuntimeException('Unsupported native cart.'); }
            $items[$line['product_id']] = $line['quantity'];
        }
        ksort($items, SORT_NUMERIC);
        return $items;
    }

    private static function persistent(int $id): array {
        $value = get_user_meta($id, '_woocommerce_persistent_cart_' . get_current_blog_id(), true);
        if ($value === '') { return []; }
        if (!is_array($value) || !is_array($value['cart'] ?? null)) { throw new RuntimeException('Unsupported persistent cart.'); }
        return self::normalize_native($value['cart']);
    }

    private static function on_page(): bool {
        return is_singular() && has_shortcode((string) get_post_field('post_content', get_queried_object_id()), self::SHORTCODE);
    }

    public static function handle(): void {
        if (!self::on_page()) { return; }
        nocache_headers();
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || !isset($_POST[self::ACTION])) { return; }
        try {
            $id = self::owner();
            $revision = $_POST['tbhc_revision'] ?? null;
            $nonce = $_POST['tbhc_nonce'] ?? null;
            if (!is_string($revision) || !preg_match('/\A(?:0|[1-9][0-9]{0,15})\z/D', $revision)
                || !is_string($nonce) || !wp_verify_nonce(wp_unslash($nonce), self::ACTION . ':' . $id . ':' . $revision)) {
                throw new RuntimeException('Invalid import request.');
            }
            self::$message = self::import($id, (int) $revision);
        } catch (Throwable $error) {
            self::$message = 'Import blocked or incomplete. No automatic retry. Inspect the native cart before continuing.';
        }
    }

    private static function import(int $id, int $revision, ?callable $verify = null): string {
        global $wpdb;
        $lock = 'tbhc-native-' . substr(hash('sha256', DB_NAME . ':' . get_current_blog_id() . ':' . $id), 0, 40);
        if ((string) $wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s, 0)', $lock)) !== '1') {
            throw new RuntimeException('Import already running.');
        }
        $added = [];
        $cart = WC()->cart;
        try {
            if ($verify !== null) { $verify(); }
            if (self::owner() !== $id) { throw new RuntimeException('Owner changed.'); }
            $snapshot = self::snapshot($id);
            if ($snapshot['revision'] !== $revision) { throw new RuntimeException('Snapshot changed.'); }
            $native = self::normalize_native($cart->get_cart());
            $persistent = self::persistent($id);
            if ($cart->get_applied_coupons() || ($persistent && $persistent !== $native)) {
                throw new RuntimeException('Native cart conflict.');
            }
            if (!$snapshot['items']) { return 'No saved products to import.'; }
            if ($native === $snapshot['items']) { return 'Native cart already matches. Nothing added.'; }
            if ($native) { throw new RuntimeException('Existing native cart must be preserved.'); }
            foreach ($snapshot['items'] as $product_id => $quantity) {
                $product = wc_get_product($product_id);
                if (!$product || !$product->is_purchasable() || !$product->is_in_stock()
                    || !$product->has_enough_stock($quantity) || ($product->is_sold_individually() && $quantity !== 1)) {
                    throw new RuntimeException('Product unavailable.');
                }
            }
            foreach ($snapshot['items'] as $product_id => $quantity) {
                if ($verify !== null) { $verify(); }
                if (self::owner() !== $id || self::snapshot($id) !== $snapshot) { throw new RuntimeException('Source changed.'); }
                if (!apply_filters('woocommerce_add_to_cart_validation', true, $product_id, $quantity, 0, [], [])) {
                    throw new RuntimeException('Product validation failed.');
                }
                $key = $cart->add_to_cart($product_id, $quantity);
                if (!is_string($key) || $key === '') { throw new RuntimeException('Add failed.'); }
                $added[$key] = [$product_id, $quantity];
            }
            $cart->calculate_totals();
            if ($verify !== null) { $verify(); }
            if (self::snapshot($id) !== $snapshot || self::normalize_native($cart->get_cart()) !== $snapshot['items']) {
                throw new RuntimeException('Final comparison failed.');
            }
            // Core WooCommerce hooks persist cart and persistent-cart data. Do not write session rows directly.
            WC()->session->save_data();
            return 'Native cart populated. Saved TechBazar snapshot retained. Verify again after reloading.';
        } catch (Throwable $error) {
            // Best-effort rollback only for unchanged lines added by this request.
            // External hooks and concurrent WooCommerce requests are not transactional.
            foreach ($added as $key => [$product_id, $quantity]) {
                $line = $cart->get_cart()[$key] ?? null;
                if (is_array($line) && ($line['product_id'] ?? null) === $product_id && ($line['quantity'] ?? null) === $quantity) {
                    $cart->remove_cart_item($key);
                }
            }
            if ($added) { $cart->calculate_totals(); WC()->session->save_data(); }
            throw $error;
        } finally {
            $wpdb->get_var($wpdb->prepare('SELECT RELEASE_LOCK(%s)', $lock));
        }
    }

    /** Internal entry point for a trusted REST request with native customer context. */
    public static function import_for_headless(int $id, int $revision, callable $verify): array {
        $verify();
        if (self::owner() !== $id) { throw new RuntimeException('Owner mismatch.'); }
        self::import($id, $revision, $verify);
        $verify();
        $snapshot = self::snapshot($id);
        $native = self::normalize_native(WC()->cart->get_cart());
        if ($snapshot['revision'] !== $revision || $native !== $snapshot['items'] || WC()->cart->get_applied_coupons()) {
            throw new RuntimeException('Cart comparison failed.');
        }
        $lines = [];
        foreach ($native as $product_id => $quantity) {
            $lines[] = ['id' => $product_id, 'quantity' => $quantity];
        }
        return ['ownerId' => $id, 'revision' => $revision, 'items' => $lines,
            'snapshotRetained' => true, 'paymentReady' => false];
    }

    public static function render(): string {
        try {
            $id = self::owner();
            $snapshot = self::snapshot($id);
            $native = self::normalize_native(WC()->cart->get_cart());
            $persistent = self::persistent($id);
            $eligible = $snapshot['items'] && !$native && !$persistent && !WC()->cart->get_applied_coupons();
            $html = '<p>Saved product lines: ' . count($snapshot['items']) . '. Native product lines: ' . count($native) . '.</p>';
            if (self::$message !== '') { $html .= '<p role="status">' . esc_html(self::$message) . '</p>'; }
            if ($native === $snapshot['items'] && $native) { return $html . '<p>Native cart already matches.</p>'; }
            if (!$eligible) { return $html . '<p>Import unavailable. Existing carts are preserved.</p>'; }
            return $html . '<form method="post">' . wp_nonce_field(self::ACTION . ':' . $id . ':' . $snapshot['revision'], 'tbhc_nonce', true, false)
                . '<input type="hidden" name="tbhc_revision" value="' . esc_attr((string) $snapshot['revision']) . '">'
                . '<button type="submit" name="' . self::ACTION . '" value="1">Import saved cart into native WooCommerce cart</button></form>';
        } catch (Throwable $error) {
            return '<p>Native import unavailable. Use a dedicated staging customer signed into WooCommerce.</p>';
        }
    }
}
add_action('init', [TBHC_Auth_Native_Cart_Import::class, 'init']);
