<?php
if (!defined('ABSPATH')) { exit; }

/** Staging-only native cart operations. Never authorizes orders or payments. */
final class TBHC_Auth_Native_Cart_Operations {
    public static function register_routes(): void {
        register_rest_route('techbazar/v1', '/auth/cart/native-operations', [
            'methods' => 'POST',
            'permission_callback' => [TBHC_Auth_Security::class, 'authorize_service'],
            'callback' => [self::class, 'handle'],
        ]);
    }
    private static function owner(string $token): int {
        $s = TBHC_Auth_Session::validate($token);
        if (is_wp_error($s) || ($s['authenticated'] ?? false) !== true) { throw new RuntimeException('Session expired.'); }
        $id = (int) ($s['customer']['id'] ?? 0);
        $u = get_user_by('id', $id);
        if ($id < 1 || !$u instanceof WP_User || !TBHC_Auth_Customer::is_customer($u) || TBHC_Auth_Customer::registration_pending($id)) {
            throw new RuntimeException('Customer unavailable.');
        }
        return $id;
    }
    private static function assert_owner(int $id, string $token): void {
        if (self::owner($token) !== $id || get_current_user_id() !== $id || !WC()->session instanceof WC_Session_Handler || get_class(WC()->session) !== WC_Session_Handler::class || (string) WC()->session->get_customer_id() !== (string) $id || !WC()->customer instanceof WC_Customer || (int) WC()->customer->get_id() !== $id) {
            throw new RuntimeException('Owner changed.');
        }
    }
    private static function state(int $id): array {
        $cart = WC()->cart;
        $items = [];
        foreach ($cart->get_cart() as $key => $line) {
            $product = $line['data'];
            $items[] = ['key' => (string) $key, 'id' => (int) $line['product_id'], 'variationId' => (int) $line['variation_id'], 'quantity' => (int) $line['quantity'], 'name' => $product->get_name(), 'lineTotal' => wc_format_decimal($line['line_total'], wc_get_price_decimals())];
        }
        usort($items, static fn($a, $b) => strcmp($a['key'], $b['key']));
        $coupons = array_values($cart->get_applied_coupons());
        sort($coupons, SORT_STRING);
        $total = wc_format_decimal($cart->get_total('edit'), wc_get_price_decimals());
        $shipping = array_values((array) WC()->session->get('chosen_shipping_methods', []));
        $rates = [];
        if ($cart->needs_shipping()) { foreach (WC()->shipping()->get_packages() as $i => $package) { foreach (($package['rates'] ?? []) as $rate) { $rates[] = ['packageId'=>(int)$i,'rateId'=>$rate->get_id(),'label'=>$rate->get_label(),'cost'=>wc_format_decimal($rate->get_cost(), wc_get_price_decimals())]; } } }
        $address = [WC()->customer->get_shipping_country(), WC()->customer->get_shipping_state(), WC()->customer->get_shipping_city(), WC()->customer->get_shipping_postcode()];
        // Bind mutation preconditions to the current cart, customer and delivery context.
        $scope = hash_hmac('sha256', wp_json_encode([$id, $items, $coupons, $total, $shipping, $address, $cart->get_cart_hash()]), wp_salt('auth'));
        return ['ownerId' => $id, 'scope' => $scope, 'items' => $items, 'coupons' => $coupons, 'currency' => get_woocommerce_currency(), 'total' => $total, 'needsShipping' => $cart->needs_shipping(), 'shippingMethods' => $shipping, 'shippingRates' => $rates, 'paymentReady' => false];
    }
    private static function quantity(mixed $v): int {
        if (!is_int($v) || $v < 1 || $v > 9999) { throw new RuntimeException('Invalid quantity.'); }
        return $v;
    }
    private static function coupon(mixed $v): string {
        if (!is_string($v) || strlen($v) < 1 || strlen($v) > 200 || preg_match('/[\\x00-\\x1f\\x7f]/', $v)) { throw new RuntimeException('Invalid coupon.'); }
        return wc_format_coupon_code($v);
    }
    private static function check_coupon(string $code, int $id): void {
        $coupon = new WC_Coupon($code);
        if (!$coupon->get_id() || (new WC_Discounts(WC()->cart))->is_coupon_valid($coupon) !== true) { throw new RuntimeException('Coupon invalid.'); }
        // Restrict to the account and the native billing identity. Core checkout must
        // still revalidate usage limits and all extensions before creating an order.
        $allowed = $coupon->get_email_restrictions();
        if ($allowed) {
            $user = get_user_by('id', $id);
            $email = strtolower((string) $user->user_email);
            $billing = strtolower((string) WC()->customer->get_billing_email());
            // Exact email restrictions only; wildcard rules fail closed here.
            if ($billing !== $email || !in_array($email, array_map('strtolower', $allowed), true)) { throw new RuntimeException('Coupon email restriction.'); }
        }
    }
    public static function handle(WP_REST_Request $request): WP_REST_Response|WP_Error {
        $auth = TBHC_Auth_Security::authorize_service($request);
        if ($auth !== true) { return is_wp_error($auth) ? $auth : new WP_Error('SERVICE_UNAUTHORIZED', 'Unauthorized.', ['status' => 401]); }
        if (!defined('TBHC_AUTH_NATIVE_OPERATIONS_ENABLED') || TBHC_AUTH_NATIVE_OPERATIONS_ENABLED !== true || !in_array(wp_get_environment_type(), ['local','development','staging'], true) || is_multisite() || !function_exists('wc_load_cart') || !class_exists('WooCommerce')) {
            return new WP_Error('AUTH_UNAVAILABLE', 'Native operations disabled.', ['status' => 503]);
        }
        if (!empty($_COOKIE) || $request->get_header('cookie') || $request->get_header('cart-token') || $request->get_header('authorization') || get_current_user_id() !== 0 || WC()->session !== null || WC()->cart !== null || WC()->customer !== null) {
            return new WP_Error('NATIVE_CONTEXT_UNAVAILABLE', 'Mixed or initialized context.', ['status' => 409]);
        }
        $body = TBHC_Auth_Security::read_json($request);
        if (is_wp_error($body)) { return $body; }
        $action = $body['action'] ?? null;
        $fields = ['read'=>['action'], 'add'=>['action','scope','id','quantity'], 'update'=>['action','scope','key','quantity'], 'remove'=>['action','scope','key'], 'apply-coupon'=>['action','scope','code'], 'remove-coupon'=>['action','scope','code'], 'delivery'=>['action','scope','state','city','postcode'], 'shipping'=>['action','scope','packageId','rateId'], 'review'=>['action','scope','acceptTerms']];
        if (!is_string($action) || !isset($fields[$action]) || count($body) !== count($fields[$action]) || !TBHC_Auth_Security::allowed_fields($body, $fields[$action])) { return new WP_Error('INVALID_INPUT', 'Invalid operation.', ['status'=>400]); }
        $token = TBHC_Auth_Session::from_request($request);
        if (is_wp_error($token)) { return $token; }
        try { $id = self::owner($token); } catch (Throwable $e) { return new WP_Error('SESSION_EXPIRED', 'Sign in again.', ['status'=>401]); }
        global $wpdb;
        // Same lock name as the existing native import service. Acquire BEFORE loading session.
        $lock = 'tbhc-native-' . substr(hash('sha256', DB_NAME . ':' . get_current_blog_id() . ':' . $id), 0, 40);
        if ((string) $wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s, 0)', $lock)) !== '1') { return new WP_Error('NATIVE_CART_BUSY', 'Refresh before retrying.', ['status'=>409]); }
        try {
            wp_set_current_user($id);
            wc_load_cart();
            self::assert_owner($id, $token);
            $cart = WC()->cart;
            $cart->get_cart();
            $cart->calculate_totals();
            $before = self::state($id);
            if (count($before['items']) > 100 || count($before['coupons']) > 100) { throw new RuntimeException('Cart too large.'); }
            if ($action !== 'read' && (!is_string($body['scope']) || !hash_equals($before['scope'], $body['scope']))) { throw new RuntimeException('Cart changed.'); }
            self::assert_owner($id, $token);
            switch ($action) {
                case 'add':
                    $pid = $body['id']; $qty = self::quantity($body['quantity']);
                    if (!is_int($pid) || $pid < 1 || $pid > 9007199254740991) { throw new RuntimeException('Invalid product.'); }
                    $p = wc_get_product($pid);
                    if (!$p || !$p->is_type('simple') || !$p->is_purchasable() || !$p->is_in_stock() || !apply_filters('woocommerce_add_to_cart_validation', true, $pid, $qty, 0, [], []) || !$cart->add_to_cart($pid, $qty)) { throw new RuntimeException('Add rejected.'); }
                    break;
                case 'update':
                case 'remove':
                    $key = $body['key'];
                    if (!is_string($key) || !isset($cart->get_cart()[$key])) { throw new RuntimeException('Line missing.'); }
                    if ($action === 'remove') { if (!$cart->remove_cart_item($key)) { throw new RuntimeException('Remove rejected.'); } break; }
                    $qty = self::quantity($body['quantity']); $line = $cart->get_cart()[$key]; $p = $line['data'];
                    // Only simple, non-extension lines can be quantity-edited in this test.
                    if (array_diff(array_keys($line), ['key','product_id','variation_id','variation','quantity','data','data_hash','line_tax_data','line_subtotal','line_subtotal_tax','line_total','line_tax']) || !$p->is_type('simple') || !$p->is_purchasable() || !$p->is_in_stock() || ($p->is_sold_individually() && $qty !== 1) || !$p->has_enough_stock($qty) || !apply_filters('woocommerce_update_cart_validation', true, $key, $line, $qty)) { throw new RuntimeException('Quantity rejected.'); }
                    if (!$cart->set_quantity($key, $qty)) { throw new RuntimeException('Update rejected.'); }
                    break;
                case 'apply-coupon':
                    $code = self::coupon($body['code']); self::check_coupon($code, $id);
                    if (!$cart->apply_coupon($code)) { throw new RuntimeException('Coupon rejected.'); }
                    break;
                case 'remove-coupon':
                    if (!$cart->remove_coupon(self::coupon($body['code']))) { throw new RuntimeException('Coupon removal rejected.'); }
                    break;
                case 'delivery':
                    $state = $body['state']; $city = $body['city']; $postcode = $body['postcode'];
                    $states = WC()->countries->get_states('BD');
                    if (!is_string($state) || !isset($states[$state]) || !is_string($city) || trim($city) === '' || strlen($city) > 300 || !is_string($postcode) || strlen($postcode) > 20 || preg_match('/[\x00-\x1f\x7f]/', $city . $postcode)) { throw new RuntimeException('Invalid delivery location.'); }
                    // WooCommerce initializes a session-backed customer in wc_load_cart().
                    // Do not call save() on a standalone account customer object.
                    if (!WC()->customer->get_data_store() || WC()->customer->get_data_store()->get_current_class_name() !== 'WC_Customer_Data_Store_Session') { throw new RuntimeException('Session customer required.'); }
                    WC()->customer->set_shipping_country('BD');
                    WC()->customer->set_shipping_state($state);
                    WC()->customer->set_shipping_city(sanitize_text_field($city));
                    WC()->customer->set_shipping_postcode(sanitize_text_field($postcode));
                    WC()->customer->set_calculated_shipping(true);
                    WC()->session->set('chosen_shipping_methods', []);
                    WC()->customer->save();
                    break;
                case 'shipping':
                    $i = $body['packageId']; $rate = $body['rateId'];
                    $packages = WC()->shipping()->get_packages();
                    if (!is_int($i) || $i < 0 || !is_string($rate) || !isset($packages[$i]['rates'][$rate])) { throw new RuntimeException('Invalid shipping rate.'); }
                    $chosen = (array) WC()->session->get('chosen_shipping_methods', []);
                    $chosen[$i] = $rate;
                    WC()->session->set('chosen_shipping_methods', $chosen);
                    break;
                case 'review':
                    if ($body['acceptTerms'] !== true || $cart->is_empty()) { throw new RuntimeException('Review incomplete.'); }
                    foreach ($cart->get_applied_coupons() as $code) { self::check_coupon($code, $id); }
                    if ($cart->check_cart_items() === false || wc_notice_count('error') > 0) { throw new RuntimeException('Cart invalid.'); }
                    if ($cart->needs_shipping()) {
                        $packages = WC()->shipping()->get_packages(); $chosen = (array) WC()->session->get('chosen_shipping_methods', []);
                        if (!$packages || !WC()->customer->get_shipping_country() || !WC()->customer->get_shipping_state()) { throw new RuntimeException('Shipping incomplete.'); }
                        foreach ($packages as $i => $package) { if (!isset($chosen[$i], $package['rates'][$chosen[$i]])) { throw new RuntimeException('Shipping selection invalid.'); } }
                    }
                    break;
            }
            $cart->calculate_totals();
            self::assert_owner($id, $token);
            WC()->session->save_data();
            $result = self::state($id);
            if ($action === 'review' && !hash_equals($before['scope'], $result['scope'])) { throw new RuntimeException('Cart changed during review.'); }
            $result['reviewed'] = $action === 'review';
            return TBHC_Auth_Response::json($result);
        } catch (Throwable $e) {
            return new WP_Error('NATIVE_OPERATION_BLOCKED', 'Operation blocked or incomplete. Reload native cart before retrying.', ['status'=>409]);
        } finally {
            $wpdb->get_var($wpdb->prepare('SELECT RELEASE_LOCK(%s)', $lock));
        }
    }
}
add_action('rest_api_init', [TBHC_Auth_Native_Cart_Operations::class, 'register_routes']);
