<?php
if (!defined('ABSPATH')) { exit; }

/** Read-only reconciliation of core WooCommerce storage and TechBazar snapshots. */
final class TBHC_Auth_Native_Cart_Preflight {
    public static function register_routes(): void {
        register_rest_route(TBHC_Auth_Config::REST_NAMESPACE, '/auth/cart/native-preflight', [
            'methods' => WP_REST_Server::READABLE,
            'permission_callback' => [TBHC_Auth_Security::class, 'authorize_service'],
            'callback' => [self::class, 'inspect'],
        ]);
    }

    private static function unavailable(): WP_Error {
        return new WP_Error('AUTH_UNAVAILABLE', 'Native cart preflight unavailable.', ['status' => 503]);
    }

    /** Decode only arrays; do not instantiate objects from session payloads. */
    private static function array_value(mixed $value): array {
        if (is_string($value) && is_serialized($value)) {
            $value = @unserialize($value, ['allowed_classes' => false, 'max_depth' => 32]);
        }
        if (!is_array($value)) { throw new UnexpectedValueException('Unsupported cart data.'); }
        return $value;
    }

    /** Only simple product rows can be compared without losing extension data. */
    private static function normalize(array $items, bool $native): array {
        if (count($items) > 100) { throw new UnexpectedValueException('Too many lines.'); }
        $map = [];
        $allowed = ['key', 'product_id', 'variation_id', 'variation', 'quantity', 'data_hash',
            'line_tax_data', 'line_subtotal', 'line_subtotal_tax', 'line_total', 'line_tax'];
        foreach ($items as $item) {
            if (!is_array($item)) { throw new UnexpectedValueException('Invalid line.'); }
            if ($native && (array_diff(array_keys($item), $allowed) || !empty($item['variation_id']))) {
                throw new UnexpectedValueException('Unsupported native line.');
            }
            if (!empty($item['variation'])) { throw new UnexpectedValueException('Variation requires explicit reconciliation.'); }
            $id = $item[$native ? 'product_id' : 'id'] ?? null;
            $quantity = $item['quantity'] ?? null;
            if (!is_int($id) || $id < 1 || $id > 9007199254740991 ||
                !is_int($quantity) || $quantity < 1 || $quantity > 9999 || isset($map[$id])) {
                throw new UnexpectedValueException('Invalid or duplicate line.');
            }
            $product = wc_get_product($id);
            if (!$product || !$product->is_type('simple')) { throw new UnexpectedValueException('Unsupported product.'); }
            $map[$id] = $quantity;
        }
        ksort($map, SORT_NUMERIC);
        return $map;
    }

    /** Classify only; never choose a destructive merge or overwrite policy. */
    private static function compare(array $snapshot, array $native, array $persistent): array {
        $ids = array_unique(array_merge(array_keys($snapshot), array_keys($native), array_keys($persistent)));
        sort($ids, SORT_NUMERIC);
        $lines = [];
        foreach ($ids as $id) {
            $lines[] = ['productId' => $id, 'snapshotQuantity' => $snapshot[$id] ?? 0,
                'nativeQuantity' => $native[$id] ?? 0, 'persistentQuantity' => $persistent[$id] ?? 0];
        }
        if ($persistent && $persistent !== $native) { $status = 'persistent-conflict'; }
        elseif (!$snapshot && !$native) { $status = 'empty'; }
        elseif (!$snapshot) { $status = 'native-only'; }
        elseif (!$native) { $status = 'snapshot-only'; }
        elseif ($snapshot === $native) { $status = 'matching'; }
        else { $status = 'conflict'; }
        return ['status' => $status, 'lines' => $lines];
    }

    public static function inspect(WP_REST_Request $request): WP_REST_Response|WP_Error {
        $permission = TBHC_Auth_Security::authorize_service($request);
        if ($permission !== true) { return is_wp_error($permission) ? $permission : self::unavailable(); }
        if (!defined('TBHC_AUTH_NATIVE_PREFLIGHT_ENABLED') || TBHC_AUTH_NATIVE_PREFLIGHT_ENABLED !== true ||
            !defined('WC_VERSION') || !class_exists('WC_Session_Handler') || is_multisite() ||
            !TBHC_Auth_Account_Data::enabled()) { return self::unavailable(); }
        // This endpoint supports the core session table only, not custom session backends.
        if (apply_filters('woocommerce_session_handler', 'WC_Session_Handler') !== 'WC_Session_Handler') {
            return self::unavailable();
        }
        $token = TBHC_Auth_Session::from_request($request);
        if (is_wp_error($token)) { return $token; }
        $session = TBHC_Auth_Session::validate($token);
        if (is_wp_error($session)) { return $session; }
        $id = (int) ($session['customer']['id'] ?? 0);
        if (($session['authenticated'] ?? false) !== true || $id <= 0) {
            return new WP_Error('AUTH_REQUIRED', 'Please sign in.', ['status' => 401]);
        }
        $user = get_user_by('id', $id);
        if (!$user instanceof WP_User || !TBHC_Auth_Customer::is_customer($user)) { return self::unavailable(); }
        // Reuse the existing authenticated GET repository instead of a second snapshot implementation.
        $response = TBHC_Auth_Account_Data::cart($request);
        if (is_wp_error($response)) { return $response; }
        if ($response->get_status() !== 200) { return self::unavailable(); }
        $snapshot = $response->get_data();
        if (!is_array($snapshot) || !is_array($snapshot['items'] ?? null) || !is_array($snapshot['coupons'] ?? null) ||
            !is_int($snapshot['revision'] ?? null) || $snapshot['revision'] < 0 || $snapshot['revision'] > 9007199254740991) {
            return self::unavailable();
        }
        global $wpdb;
        $table = $wpdb->prefix . 'woocommerce_sessions';
        // Read persisted core storage directly to avoid stale object-cache data and inspect expiry.
        // No session object is initialized and no customer Cart-Token is issued.
        $row = $wpdb->get_row($wpdb->prepare(
            "SELECT session_value, session_expiry FROM {$table} WHERE session_key = %s LIMIT 1", (string) $id
        ), ARRAY_A);
        if ($wpdb->last_error !== '') { return self::unavailable(); }
        $base = ['ownerId' => $id, 'wooVersion' => (string) WC_VERSION, 'snapshotRevision' => $snapshot['revision'],
            'nativeSession' => $row === null ? 'absent' : ((int) $row['session_expiry'] <= time() ? 'expired' : 'stored'),
            'migrationReady' => false, 'paymentReady' => false];
        try {
            $nativeData = $row === null ? [] : self::array_value($row['session_value']);
            $nativeItems = array_key_exists('cart', $nativeData) ? self::array_value($nativeData['cart']) : [];
            $nativeCoupons = array_key_exists('applied_coupons', $nativeData) ? self::array_value($nativeData['applied_coupons']) : [];
            $persistentRaw = get_user_meta($id, '_woocommerce_persistent_cart_' . get_current_blog_id(), true);
            $persistentItems = $persistentRaw === '' ? [] : self::array_value(self::array_value($persistentRaw)['cart'] ?? null);
            if ($snapshot['coupons'] || $nativeCoupons) { throw new UnexpectedValueException('Coupon reconciliation required.'); }
            $result = self::compare(self::normalize($snapshot['items'], false), self::normalize($nativeItems, true), self::normalize($persistentItems, true));
            // An expired session can still contain valuable data. Never treat it as safe to overwrite.
            if ($base['nativeSession'] === 'expired') { $result['status'] = 'expired-session'; }
        } catch (Throwable $error) {
            $result = ['status' => 'unsupported-data', 'lines' => []];
        }
        $current = TBHC_Auth_Session::validate($token);
        if (is_wp_error($current)) { return $current; }
        if (($current['authenticated'] ?? false) !== true || (int) ($current['customer']['id'] ?? 0) !== $id) {
            return new WP_Error('AUTH_REQUIRED', 'Please sign in.', ['status' => 401]);
        }
        return TBHC_Auth_Response::json(array_merge($base, $result));
    }
}
add_action('rest_api_init', [TBHC_Auth_Native_Cart_Preflight::class, 'register_routes']);
