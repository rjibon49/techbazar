<?php
if (!defined('ABSPATH')) { exit; }

use Automattic\WooCommerce\StoreApi\StoreApi;
use Automattic\WooCommerce\StoreApi\SchemaController;
use Automattic\WooCommerce\StoreApi\Schemas\V1\CartSchema;
use Automattic\WooCommerce\StoreApi\Utilities\CartController;
use Automattic\WooCommerce\StoreApi\Utilities\CartTokenUtils;

/** Staging cutover. One native cart per customer; no payment or order creation. */
final class TBHC_Auth_Unified_Native_Cart {
    public static function enabled(): bool {
        return defined('TBHC_AUTH_UNIFIED_NATIVE_ENABLED') && TBHC_AUTH_UNIFIED_NATIVE_ENABLED === true
            && in_array(wp_get_environment_type(), ['local', 'development', 'staging'], true) && !is_multisite();
    }
    public static function guest_journal(string $hash): mixed {
        return get_option('tbhc_native_guest_v2_' . $hash, false);
    }
    private static function owner_key(int $id): string { return 'tbhc_native_owner_v2_' . $id; }
    private static function fail(string $message): never { throw new RuntimeException($message); }
    private static function error(string $code, string $message, int $status = 409): WP_Error {
        return new WP_Error($code, $message, ['status' => $status]);
    }
    public static function register(): void {
        register_rest_route('techbazar/v1', '/auth/cart/unified-native', [
            'methods' => 'POST', 'permission_callback' => [TBHC_Auth_Security::class, 'authorize_service'],
            'callback' => [self::class, 'handle'],
        ]);
        register_rest_route('techbazar/v1','/auth/cart/review-ledger',[
            'methods'=>'POST','permission_callback'=>[TBHC_Auth_Security::class,'authorize_service'],
            'callback'=>[self::class,'review_ledger'],
        ]);
    }
    /** Durable latest-review reference, never an order/payment authorization. */
    public static function review_ledger(WP_REST_Request $request): WP_REST_Response|WP_Error {
        $permission=TBHC_Auth_Security::authorize_service($request);
        if ($permission!==true) { return is_wp_error($permission)?$permission:self::error('AUTH_REQUIRED','Unauthorized',401); }
        if (!self::enabled()) { return self::error('AUTH_UNAVAILABLE','Review ledger disabled',503); }
        $body=TBHC_Auth_Security::read_json($request); if (is_wp_error($body)) { return $body; }
        if (!TBHC_Auth_Security::allowed_fields($body,['action','referenceHash','expiresAt','guestToken']) || !in_array($body['action']??null,['record','verify'],true) || !is_string($body['referenceHash']??null) || !preg_match('/\A[a-f0-9]{64}\z/D',$body['referenceHash']) || !is_int($body['expiresAt']??null) || $body['expiresAt']<=time() || $body['expiresAt']>time()+305) { return self::error('INVALID_INPUT','Invalid review reference',400); }
        try {
            if (isset($body['guestToken'])) {
                if ($request->get_header('x-techbazar-session')) { self::fail('Mixed review owner'); }
                $identity=self::guest_identity(self::text($body['guestToken'],3500,true));
                $old=TBHC_Auth_Cart_Migration::find($identity['hash']);
                if (is_wp_error($old) || $old!==null || self::guest_journal($identity['hash'])!==false) { self::fail('Guest unavailable'); }
                $binding='guest_'.$identity['hash'];
            } else {
                $token=TBHC_Auth_Session::from_request($request);
                if (is_wp_error($token)) { return $token; }
                $id=self::owner($token); $binding='customer_'.$id;
            }
            $key='tbhc_review_v2_'.hash_hmac('sha256',$binding,wp_salt('auth'));
            $value=['hash'=>$body['referenceHash'],'expiresAt'=>$body['expiresAt']];
            if ($body['action']==='record') {
                update_option($key,$value,false);
                if (get_option($key)!==$value) { self::fail('Review persistence failed'); }
            }
            $saved=get_option($key,false);
            $current=is_array($saved) && ($saved['expiresAt']??0)>time() && $saved['expiresAt']===$value['expiresAt'] && is_string($saved['hash']??null) && hash_equals($saved['hash'],$value['hash']);
            return TBHC_Auth_Response::json(['current'=>$current,'paymentReady'=>false]);
        } catch (Throwable $e) { return self::error('CHECKOUT_REVIEW_UNAVAILABLE','Review reference unavailable',409); }
    }
    /** Freeze old cart APIs during cutover and prevent stale snapshot rollback. */
    public static function freeze_legacy($result, $server, WP_REST_Request $request) {
        if ($result !== null) { return $result; }
        $route = rtrim($request->get_route(), '/');
        $legacy = in_array($route, ['/techbazar/v1/auth/cart/native-import', '/techbazar/v1/auth/cart/native-operations'], true)
            || str_starts_with($route, '/techbazar/v1/auth/account/cart');
        if (!$legacy) { return $result; }
        if (self::enabled()) { return self::error('LEGACY_CART_FROZEN', 'Use the unified native cart.'); }
        // Keep migrated accounts from accidentally reopening a retained stale snapshot.
        try {
            if (TBHC_Auth_Security::authorize_service($request) === true) {
                $token=TBHC_Auth_Session::from_request($request);
                if (!is_wp_error($token) && get_option(self::owner_key(self::owner($token)),false)!==false) { return self::error('LEGACY_CART_FROZEN','Migrated cart requires reconciliation before rollback.'); }
            }
        } catch (Throwable $e) { return self::error('AUTH_UNAVAILABLE','Cart verification unavailable',503); }
        return $result;
    }
    private static function owner(string $token): int {
        $s = TBHC_Auth_Session::validate($token);
        if (is_wp_error($s) || ($s['authenticated'] ?? false) !== true) { self::fail('Session expired'); }
        $id = (int) ($s['customer']['id'] ?? 0); $u = get_user_by('id', $id);
        if ($id < 1 || !$u instanceof WP_User || !TBHC_Auth_Customer::is_customer($u) || TBHC_Auth_Customer::registration_pending($id)) { self::fail('Owner unavailable'); }
        return $id;
    }
    private static function assert_owner(int $id, string $token): void {
        if (self::owner($token) !== $id || get_current_user_id() !== $id || !WC()->session instanceof WC_Session_Handler
            || get_class(WC()->session) !== WC_Session_Handler::class || (string) WC()->session->get_customer_id() !== (string) $id
            || !WC()->customer instanceof WC_Customer || (int) WC()->customer->get_id() !== $id
            || !WC()->cart instanceof WC_Cart) { self::fail('Native owner mismatch'); }
    }
    private static function uint(mixed $v, int $max = 9007199254740991, int $min = 1): int {
        if (!is_int($v) || $v < $min || $v > $max) { self::fail('Invalid integer'); } return $v;
    }
    private static function text(mixed $v, int $max, bool $required = false): string {
        if (!is_string($v) || strlen($v) > $max * 4 || mb_strlen($v, 'UTF-8') > $max || preg_match('/[\x00-\x1f\x7f]/', $v) || ($required && trim($v) === '')) { self::fail('Invalid text'); }
        return trim($v);
    }
    private static function array_value(mixed $value): array {
        if (is_string($value) && is_serialized($value)) { $value = @unserialize($value, ['allowed_classes' => false, 'max_depth' => 32]); }
        if (!is_array($value)) { self::fail('Unsupported storage'); } return $value;
    }
    /** Core simple and native variation rows only. Reject extension metadata. */
    private static function migration_map(array $lines, bool $native): array {
        if (count($lines) > 100) { self::fail('Too many items'); }
        $map = []; $allowed = ['key','product_id','variation_id','variation','quantity','data','data_hash','line_tax_data','line_subtotal','line_subtotal_tax','line_total','line_tax'];
        foreach ($lines as $line) {
            if (!is_array($line) || array_diff(array_keys($line), $native ? $allowed : ['id','quantity','variation'])) { self::fail('Unsupported migration item'); }
            $id = self::uint($line[$native ? 'product_id' : 'id'] ?? null); $qty = self::uint($line['quantity'] ?? null, 9999);
            $variation_id = $native ? self::uint($line['variation_id'] ?? 0,9007199254740991,0) : 0;
            $attributes = $line['variation'] ?? [];
            if (!is_array($attributes) || count($attributes)>30 || (!$native && $attributes)) { self::fail('Unsupported legacy variation'); }
            foreach ($attributes as $key=>$value) {
                if (!is_string($key) || !str_starts_with($key,'attribute_') || self::text($key,200,true)!==$key || self::text($value,500,true)!==$value) { self::fail('Invalid variation attribute'); }
            }
            ksort($attributes,SORT_STRING);
            $product=wc_get_product($variation_id ?: $id);
            if (!$product || ($variation_id ? (!$product->is_type('variation') || (int)$product->get_parent_id()!==$id || !$attributes) : (!$product->is_type('simple') || $attributes))) { self::fail('Unsupported product'); }
            $key=hash('sha256',wp_json_encode([$id,$variation_id,$attributes]));
            if (isset($map[$key])) { self::fail('Duplicate migration line'); }
            $map[$key]=['id'=>$id,'variationId'=>$variation_id,'attributes'=>$attributes,'quantity'=>$qty];
        }
        ksort($map,SORT_STRING); return $map;
    }
    private static function snapshot(int $id): array {
        global $wpdb; $table = TBHC_Auth_Account_Data::table();
        $row = $wpdb->get_row($wpdb->prepare("SELECT revision,payload FROM {$table} WHERE user_id=%d AND resource='cart' LIMIT 1", $id), ARRAY_A);
        if ($wpdb->last_error !== '') { self::fail('Snapshot unavailable'); }
        if ($row === null) { return []; }
        $data = json_decode($row['payload'], true, 32, JSON_THROW_ON_ERROR);
        if (!is_array($data['items'] ?? null) || ($data['coupons'] ?? null) !== []) { self::fail('Unsupported snapshot'); }
        return self::migration_map($data['items'], false);
    }
    private static function guest_identity(string $token): array {
        if (!CartTokenUtils::validate_cart_token($token)) { self::fail('Invalid guest token'); }
        $p = CartTokenUtils::get_cart_token_payload($token); $id = $p['user_id'] ?? null;
        if (!is_string($id) || !preg_match('/\At_[A-Za-z0-9_-]{16,64}\z/D', $id) || ($p['iss'] ?? null) !== 'store-api' || (int) ($p['exp'] ?? 0) <= time()) { self::fail('Invalid guest identity'); }
        $secret = defined('TBHC_CART_MIGRATION_SECRET') ? TBHC_CART_MIGRATION_SECRET : '';
        if (!is_string($secret) || !preg_match('/\A[a-f0-9]{64}\z/D', $secret)) { self::fail('Missing migration secret'); }
        $hash = hash_hmac('sha256', 'techbazar:wc-guest:v1:' . get_current_blog_id() . ':' . $id, hex2bin($secret));
        return ['id'=>$id,'hash'=>$hash];
    }
    /** Same source lock as native migration, held until WooCommerce shutdown saves. */
    private static array $guest_locks = [];
    public static function guard_store_api($result, $server, WP_REST_Request $request) {
        if ($result !== null || !self::enabled() || !preg_match('~^/wc/store/v1/(?:cart|checkout|batch)(?:/|$)~', $request->get_route())) { return $result; }
        $token = $request->get_header('cart-token');
        if (!$token) { return $result; } // Initial anonymous session creation is handled by WooCommerce.
        try {
            $identity = self::guest_identity($token);
        } catch (Throwable $e) {
            return self::error('GUEST_CART_TOKEN_INVALID','Invalid or unsupported cart token');
        }
        global $wpdb;
        $hash=$identity['hash']; $lock='tbhc-guest-'.substr($hash,0,40);
        if (!isset(self::$guest_locks[$lock])) {
            if ((string)$wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s, 0)',$lock)) !== '1') { return self::error('GUEST_CART_BUSY','Guest cart busy; refresh before retrying'); }
            self::$guest_locks[$lock]=true;
        }
        try {
            $old=TBHC_Auth_Cart_Migration::find($hash); $journal=self::guest_journal($hash);
            if (is_wp_error($old)) { return self::error('AUTH_UNAVAILABLE','Guest verification unavailable',503); }
            if ($journal!==false && ($journal['status']??null)!=='committed') { return self::error('GUEST_MIGRATION_PENDING','Migration needs reconciliation'); }
            if ($old!==null || $journal!==false) { return self::error('GUEST_CART_RETIRED','Guest cart already imported'); }
        } catch (Throwable $e) { return self::error('AUTH_UNAVAILABLE','Guest verification unavailable',503); }
        return $result;
    }
    public static function release_guest_locks(): void {
        global $wpdb;
        foreach (array_keys(self::$guest_locks) as $lock) { $wpdb->get_var($wpdb->prepare('SELECT RELEASE_LOCK(%s)',$lock)); }
        self::$guest_locks=[];
    }
    private static function guest(string $token): array {
        $identity=self::guest_identity($token); $id=$identity['id']; $hash=$identity['hash'];
        $old = TBHC_Auth_Cart_Migration::find($hash);
        if (is_wp_error($old)) { self::fail('Receipt unavailable'); }
        $journal = self::guest_journal($hash);
        if ($journal !== false) {
            if (($journal['status'] ?? null) !== 'committed') { self::fail('Migration needs reconciliation'); }
            return ['hash' => $hash, 'retired' => true, 'items' => []];
        }
        if ($old !== null) { return ['hash' => $hash, 'retired' => true, 'items' => []]; }
        global $wpdb; $table = $wpdb->prefix . 'woocommerce_sessions';
        $row = $wpdb->get_row($wpdb->prepare("SELECT session_value,session_expiry FROM {$table} WHERE session_key=%s LIMIT 1", $id), ARRAY_A);
        if ($wpdb->last_error !== '' || $row === null || (int) $row['session_expiry'] <= time()) { self::fail('Guest session unavailable'); }
        $data = self::array_value($row['session_value']);
        $coupons = isset($data['applied_coupons']) ? self::array_value($data['applied_coupons']) : [];
        if ($coupons) { self::fail('Guest coupon migration requires reconciliation'); }
        return ['hash' => $hash, 'retired' => false, 'items' => self::migration_map(isset($data['cart']) ? self::array_value($data['cart']) : [], true)];
    }
    private static function cart_response(): array {
        $schema = StoreApi::container()->get(SchemaController::class)->get(CartSchema::IDENTIFIER);
        $raw = $schema->get_item_response(WC()->cart);
        if (!is_array($raw) || !isset($raw['items'], $raw['totals'], $raw['coupons'], $raw['shipping_rates'], $raw['billing_address'], $raw['shipping_address'])) { self::fail('Unsupported Store API schema'); }
        return $raw;
    }
    private static function scope(int $id, int $revision, array $raw): string {
        // Includes addresses, rates, item values and totals; omit volatile extension output.
        return hash_hmac('sha256', wp_json_encode([$id,$revision,$raw['items'],$raw['coupons'],$raw['totals'],$raw['shipping_rates'],$raw['billing_address'],$raw['shipping_address']]), wp_salt('auth'));
    }
    private static function persist(int $id, string $token): void {
        self::assert_owner($id, $token);
        WC()->cart->calculate_totals();
        WC()->session->save_data();
        self::assert_owner($id, $token);
    }
    private static function set_marker(int $id, string $status, int $revision): void {
        $key = self::owner_key($id); $value = ['status'=>$status,'revision'=>$revision];
        update_option($key, $value, false);
        if (get_option($key) !== $value) { self::fail('Marker write failed'); }
    }
    private static function activate(int $id, string $token, array $body, CartController $controller): int {
        $marker = get_option(self::owner_key($id), false);
        if ($marker !== false && ($marker['status'] ?? null) !== 'ready') { self::fail('Migration needs reconciliation'); }
        $revision = $marker === false ? 0 : self::uint($marker['revision'], PHP_INT_MAX - 1, 0);
        $snapshot = $marker === false ? self::snapshot($id) : [];
        $guest = isset($body['guestToken']) ? self::guest(self::text($body['guestToken'], 3500, true)) : null;
        if ($marker !== false && ($guest === null || $guest['retired'])) { return $revision; }
        $cart = WC()->cart;
        $target = []; $adds = [];
        // Do not merge mismatched historical native/snapshot carts implicitly.
        if ($snapshot || ($guest !== null && !$guest['retired'] && $guest['items'])) {
            if ($cart->get_applied_coupons()) { self::fail('Existing coupon conflict'); }
            $target = self::migration_map($cart->get_cart(), true);
            $persistent=get_user_meta($id,'_woocommerce_persistent_cart_'.get_current_blog_id(),true);
            if ($persistent!=='' && (!is_array($persistent) || !is_array($persistent['cart']??null) || ($persistent['cart'] && self::migration_map($persistent['cart'],true)!==$target))) { self::fail('Persistent cart conflict'); }
            if ($snapshot && $target && $target !== $snapshot) { self::fail('Native snapshot conflict'); }
            if ($snapshot && !$target) { $adds = $snapshot; $target = $snapshot; }
            foreach (($guest['items'] ?? []) as $key => $line) {
                $qty=$line['quantity'];
                if (isset($target[$key])) { $target[$key]['quantity'] += $qty; } else { $target[$key]=$line; }
                if (isset($adds[$key])) { $adds[$key]['quantity'] += $qty; } else { $adds[$key]=$line; }
                self::uint($target[$key]['quantity'],9999);
            }
            ksort($target,SORT_STRING);
            if (count($target) > 100) { self::fail('Cart too large'); }
            foreach ($target as $line) {
                $p=wc_get_product($line['variationId'] ?: $line['id']); $qty=$line['quantity'];
                if (!$p || !$p->is_purchasable() || !$p->is_in_stock() || !$p->has_enough_stock($qty) || ($p->is_sold_individually() && $qty !== 1)) { self::fail('Product unavailable'); }
            }
        }
        self::assert_owner($id, $token);
        $journal_key = null;
        if ($guest !== null && !$guest['retired']) {
            $journal_key = 'tbhc_native_guest_v2_' . $guest['hash'];
            // Unique option name is the durable claim. A failed/unknown migration is never replayed.
            if (!add_option($journal_key, ['status'=>'pending','owner'=>$id], '', false)) { self::fail('Guest migration already claimed'); }
        }
        self::set_marker($id, 'pending', $revision);
        // If any step fails, leave the journal/marker pending, preserve the source and require manual reconciliation.
        foreach ($adds as $line) {
            if (!apply_filters('woocommerce_add_to_cart_validation',true,$line['id'],$line['quantity'],$line['variationId'],$line['attributes'],[]) || !$cart->add_to_cart($line['id'],$line['quantity'],$line['variationId'],$line['attributes'])) { self::fail('Migration add rejected'); }
        }
        if ($adds) { $controller->validate_cart(); }
        self::persist($id, $token);
        if ($target) {
            if (self::migration_map($cart->get_cart(), true) !== $target) { self::fail('Migration verification failed'); }
            global $wpdb;
            $table=$wpdb->prefix.'woocommerce_sessions';
            $row=$wpdb->get_row($wpdb->prepare("SELECT session_value,session_expiry FROM {$table} WHERE session_key=%s LIMIT 1",(string)$id),ARRAY_A);
            if ($wpdb->last_error!=='' || $row===null || (int)$row['session_expiry']<=time()) { self::fail('Native persistence unconfirmed'); }
            $saved=self::array_value($row['session_value']);
            if (self::migration_map(self::array_value($saved['cart']??[]),true)!==$target) { self::fail('Persisted native cart differs'); }
        }
        if ($marker===false && self::snapshot($id)!==$snapshot) { self::fail('Legacy snapshot changed during cutover'); }
        $revision++;
        if ($journal_key !== null) {
            $receipt = ['status'=>'committed','owner'=>$id]; update_option($journal_key, $receipt, false);
            if (get_option($journal_key) !== $receipt) { self::fail('Receipt write failed'); }
        }
        self::set_marker($id, 'ready', $revision);
        return $revision;
    }
    private static function address(mixed $value, bool $billing): array {
        if (!$value instanceof stdClass) { self::fail('Invalid address'); }
        $limits = ['first_name'=>100,'last_name'=>100,'company'=>100,'address_1'=>200,'address_2'=>200,'city'=>100,'state'=>100,'postcode'=>20,'country'=>2];
        if ($billing) { $limits['email']=254; $limits['phone']=14; }
        $v = (array) $value;
        if (array_diff_key($v,$limits) || array_diff_key($limits,$v)) { self::fail('Invalid address fields'); }
        $result = [];
        foreach ($limits as $key=>$max) { $result[$key] = self::text($v[$key], $max, in_array($key,['first_name','last_name','address_1','city','state','country','email','phone'],true)); }
        $states = WC()->countries->get_states('BD');
        if ($result['country'] !== 'BD' || !isset($states[$result['state']]) || ($billing && (!is_email($result['email']) || !preg_match('/\A(?:\+880|880|0)1[3-9][0-9]{8}\z/D',$result['phone'])))) { self::fail('Invalid address'); }
        return $result;
    }
    private static function set_addresses(array $body): void {
        $billing = self::address($body['billing_address'],true); $shipping = self::address($body['shipping_address'],false);
        $customer = WC()->customer;
        if ($customer->get_data_store()->get_current_class_name() !== 'WC_Customer_Data_Store_Session') { self::fail('Session-backed customer required'); }
        foreach (['billing'=>$billing,'shipping'=>$shipping] as $type=>$fields) { foreach ($fields as $key=>$value) { $customer->{'set_'.$type.'_'.$key}($value); } }
        $customer->set_calculated_shipping(true); WC()->session->set('chosen_shipping_methods', []); $customer->save();
    }
    private static function coupon(string $code, int $id): void {
        $c = new WC_Coupon($code);
        if (!$c->get_id() || (new WC_Discounts(WC()->cart))->is_coupon_valid($c) !== true) { self::fail('Coupon invalid'); }
        $allowed = $c->get_email_restrictions();
        if ($allowed) {
            $u = get_user_by('id',$id); $email = strtolower((string)$u->user_email);
            if (strtolower((string)WC()->customer->get_billing_email()) !== $email || !in_array($email,array_map('strtolower',$allowed),true)) { self::fail('Coupon email restriction'); }
        }
    }
    public static function handle(WP_REST_Request $request): WP_REST_Response|WP_Error {
        $permission = TBHC_Auth_Security::authorize_service($request);
        if ($permission !== true) { return is_wp_error($permission) ? $permission : self::error('AUTH_REQUIRED','Unauthorized',401); }
        if (!self::enabled() || !TBHC_Auth_Account_Data::enabled() || !TBHC_Auth_Cart_Migration::enabled() || !class_exists(StoreApi::class) || !class_exists(CartController::class) || !function_exists('wc_load_cart') || apply_filters('woocommerce_session_handler','WC_Session_Handler') !== 'WC_Session_Handler') { return self::error('AUTH_UNAVAILABLE','Native cart unavailable',503); }
        if ($request->get_query_params() && array_diff_key($request->get_query_params(), ['rest_route'=>true])) { return self::error('INVALID_INPUT','Unexpected query parameters',400); }
        if (!empty($_COOKIE) || $request->get_header('cookie') || $request->get_header('cart-token') || $request->get_header('authorization') || get_current_user_id() !== 0 || WC()->session !== null || WC()->customer !== null || WC()->cart !== null) { return self::error('NATIVE_CONTEXT_UNAVAILABLE','Mixed or initialized context'); }
        $body = TBHC_Auth_Security::read_json($request); if (is_wp_error($body)) { return $body; }
        $action = $body['action'] ?? null;
        $fields = ['activate'=>['action','guestToken'],'read'=>['action'],'add'=>['action','scope','id','quantity','variation'],'update'=>['action','scope','key','quantity'],'remove'=>['action','scope','key'],'apply-coupon'=>['action','scope','code'],'remove-coupon'=>['action','scope','code'],'update-address'=>['action','scope','billing_address','shipping_address'],'select-shipping'=>['action','scope','package_id','rate_id'],'review'=>['action','scope']];
        if (!is_string($action) || !isset($fields[$action]) || !TBHC_Auth_Security::allowed_fields($body,$fields[$action])) { return self::error('INVALID_INPUT','Invalid operation',400); }
        $required = array_diff($fields[$action], $action === 'activate' ? ['guestToken'] : ($action === 'add' ? ['variation'] : []));
        if (array_diff($required,array_keys($body))) { return self::error('INVALID_INPUT','Missing fields',400); }
        $token = TBHC_Auth_Session::from_request($request); if (is_wp_error($token)) { return $token; }
        try { $id = self::owner($token); } catch (Throwable $e) { return self::error('SESSION_EXPIRED','Sign in again',401); }
        global $wpdb; $lock = 'tbhc-native-' . substr(hash('sha256',DB_NAME.':'.get_current_blog_id().':'.$id),0,40);
        if ((string)$wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s, 0)',$lock)) !== '1') { return self::error('NATIVE_CART_BUSY','Refresh before retrying'); }
        $source_lock = null;
        try {
            if ($action === 'activate' && isset($body['guestToken'])) {
                $source = self::guest_identity(self::text($body['guestToken'],3500,true));
                $candidate_lock = 'tbhc-guest-' . substr($source['hash'],0,40);
                if ((string)$wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s, 0)',$candidate_lock)) !== '1') { return self::error('NATIVE_CART_BUSY','Guest migration already running'); }
                $source_lock = $candidate_lock;
            }
            wp_set_current_user($id); wc_load_cart(); self::assert_owner($id,$token);
            $controller = new CartController(); $cart = WC()->cart; $cart->cart_context = 'store-api'; $cart->get_cart(); $cart->calculate_totals();
            if ($action === 'activate') { $revision = self::activate($id,$token,$body,$controller); }
            else {
                $marker = get_option(self::owner_key($id),false);
                if ($marker === false) { return self::error('NATIVE_ACTIVATION_REQUIRED','Activate native cart first'); }
                if (($marker['status'] ?? null) !== 'ready') { return self::error('NATIVE_RECONCILIATION_REQUIRED','Migration needs manual reconciliation'); }
                $revision = self::uint($marker['revision'],PHP_INT_MAX-1,0);
                $before = self::cart_response();
                if ($action !== 'read' && (!is_string($body['scope']) || !hash_equals(self::scope($id,$revision,$before),$body['scope']))) { return self::error('NATIVE_CART_CHANGED','Cart changed. Refresh first'); }
                self::assert_owner($id,$token);
                if (!in_array($action,['read','review'],true)) { $revision++; self::set_marker($id,'ready',$revision); }
                switch ($action) {
                    case 'add':
                        $variation = $body['variation'] ?? [];
                        if (!is_array($variation) || count($variation)>30) { self::fail('Invalid variation'); }
                        $attrs=[]; foreach ($variation as $v) { if (!$v instanceof stdClass || count((array)$v)!==2 || !isset($v->attribute,$v->value)) { self::fail('Invalid variation'); } $attrs[]=['attribute'=>self::text($v->attribute,200,true),'value'=>self::text($v->value,500,true)]; }
                        $controller->add_to_cart(['id'=>self::uint($body['id']),'quantity'=>self::uint($body['quantity'],9999),'variation'=>$attrs]); break;
                    case 'update': $controller->set_cart_item_quantity(self::text($body['key'],200,true),self::uint($body['quantity'],9999)); break;
                    case 'remove': if (!$cart->remove_cart_item(self::text($body['key'],200,true))) { self::fail('Missing line'); } break;
                    case 'apply-coupon': $code=wc_format_coupon_code(self::text($body['code'],200,true)); self::coupon($code,$id); $controller->apply_coupon($code); break;
                    case 'remove-coupon': if (!$cart->remove_coupon(wc_format_coupon_code(self::text($body['code'],200,true)))) { self::fail('Coupon missing'); } break;
                    case 'update-address': self::set_addresses($body); break;
                    case 'select-shipping':
                        $i=self::uint($body['package_id'],1000,0); $rate=self::text($body['rate_id'],200,true);
                        $packages=$controller->get_shipping_packages(); if (!isset($packages[$i]['rates'][$rate])) { self::fail('Shipping rate changed'); }
                        $controller->select_shipping_rate($i,$rate); break;
                    case 'review':
                        if ($cart->is_empty()) { self::fail('Empty cart'); }
                        foreach ($cart->get_applied_coupons() as $code) { self::coupon($code,$id); }
                        $controller->validate_cart(); break;
                }
            }
            self::persist($id,$token); $raw=self::cart_response(); self::assert_owner($id,$token);
            $scope=self::scope($id,$revision,$raw);
            if ($action==='review' && !hash_equals($body['scope'],$scope)) { return self::error('NATIVE_CART_CHANGED','Cart changed during review'); }
            return TBHC_Auth_Response::json(['ownerId'=>$id,'revision'=>$revision,'scope'=>$scope,'cart'=>$raw,'paymentReady'=>false]);
        } catch (Throwable $e) { return self::error('NATIVE_OPERATION_BLOCKED','Native operation blocked or incomplete. Refresh or reconcile before retrying.'); }
        finally {
            // Prevent the core shutdown save from running after the lock is released.
            if (WC()->session instanceof WC_Session_Handler && get_current_user_id() === $id) { remove_action('shutdown',[WC()->session,'save_data'],20); }
            if ($source_lock !== null) { $wpdb->get_var($wpdb->prepare('SELECT RELEASE_LOCK(%s)',$source_lock)); }
            $wpdb->get_var($wpdb->prepare('SELECT RELEASE_LOCK(%s)',$lock));
        }
    }
}
add_action('rest_api_init',[TBHC_Auth_Unified_Native_Cart::class,'register']);
add_filter('rest_pre_dispatch',[TBHC_Auth_Unified_Native_Cart::class,'freeze_legacy'],10,3);
add_filter('rest_pre_dispatch',[TBHC_Auth_Unified_Native_Cart::class,'guard_store_api'],11,3);
add_action('shutdown',[TBHC_Auth_Unified_Native_Cart::class,'release_guest_locks'],PHP_INT_MAX);
