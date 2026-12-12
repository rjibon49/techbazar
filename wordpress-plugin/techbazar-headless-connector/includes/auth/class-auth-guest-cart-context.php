<?php
if (!defined('ABSPATH')) {
    exit;
}

/** Private service-only inspection of a WooCommerce guest cart token. */
final class TBHC_Auth_Guest_Cart_Context {
    public static function register_routes(): void {
        register_rest_route(
            TBHC_Auth_Config::REST_NAMESPACE,
            '/auth/cart/guest-context',
            [
                'methods' => WP_REST_Server::CREATABLE,
                'permission_callback' => [TBHC_Auth_Security::class, 'authorize_service'],
                'callback' => [self::class, 'inspect'],
            ]
        );
    }

    private static function unavailable(): WP_Error {
        return new WP_Error('AUTH_UNAVAILABLE', 'Guest cart context unavailable.', ['status' => 503]);
    }

    private static function invalid(): WP_Error {
        return new WP_Error('GUEST_CART_TOKEN_INVALID', 'Invalid or expired guest cart token.', ['status' => 409]);
    }

    public static function inspect(WP_REST_Request $request): WP_REST_Response|WP_Error {
        // Keep this service private even if the callback is invoked independently.
        $permission = TBHC_Auth_Security::authorize_service($request);
        if (is_wp_error($permission)) {
            return $permission;
        }
        if ($permission !== true ||
            !defined('TBHC_AUTH_GUEST_CONTEXT_ENABLED') ||
            TBHC_AUTH_GUEST_CONTEXT_ENABLED !== true ||
            !TBHC_Auth_Cart_Migration::enabled()) {
            return self::unavailable();
        }
        $body = TBHC_Auth_Security::read_json($request);
        if (is_wp_error($body)) {
            return $body;
        }
        $token = $body['cartToken'] ?? null;
        if (count($body) !== 1 ||
            !is_string($token) || strlen($token) > 3500 ||
            preg_match('/\A[A-Za-z0-9._~-]+\z/D', $token) !== 1) {
            return self::invalid();
        }
        $utility = \Automattic\WooCommerce\StoreApi\Utilities\CartTokenUtils::class;
        if (!is_callable([$utility, 'validate_cart_token']) ||
            !is_callable([$utility, 'get_cart_token_payload'])) {
            return self::unavailable();
        }
        try {
            if (!$utility::validate_cart_token($token)) {
                return self::invalid();
            }
            $payload = $utility::get_cart_token_payload($token);
            $guest_id = $payload['user_id'] ?? null;
            $expires_at = $payload['exp'] ?? null;
            // Never expose or accept a native customer cart through this route.
            if (!is_string($guest_id) ||
                preg_match('/\At_[A-Za-z0-9_-]{16,64}\z/D', $guest_id) !== 1 ||
                ($payload['iss'] ?? null) !== 'store-api' ||
                !is_numeric($expires_at) || (int) $expires_at <= time()) {
                return self::invalid();
            }
            $secret = defined('TBHC_CART_MIGRATION_SECRET') ? TBHC_CART_MIGRATION_SECRET : '';
            if (!is_string($secret) || preg_match('/\A[a-f0-9]{64}\z/D', $secret) !== 1) {
                return self::unavailable();
            }
            $key = hex2bin($secret);
            if ($key === false) {
                return self::unavailable();
            }
            // Must match the existing migration receipt's stable source identity.
            $source_hash = hash_hmac('sha256', 'techbazar:wc-guest:v1:' . get_current_blog_id() . ':' . $guest_id, $key);
            $receipt = TBHC_Auth_Cart_Migration::find($source_hash);
            if (is_wp_error($receipt)) {
                return self::unavailable();
            }
            $native = class_exists('TBHC_Auth_Unified_Native_Cart') ? TBHC_Auth_Unified_Native_Cart::guest_journal($source_hash) : false;
            if ($native !== false && ($native['status'] ?? null) !== 'committed') {
                return new WP_Error('GUEST_MIGRATION_PENDING', 'Migration requires reconciliation; preserve the browser session.', ['status' => 409]);
            }
            // Do not return the receiving account ID or any cart contents.
            return TBHC_Auth_Response::json([
                'sourceHash' => $source_hash,
                'retired' => $receipt !== null || $native !== false,
            ]);
        } catch (Throwable $error) {
            return self::unavailable();
        }
    }
}

add_action('rest_api_init', [TBHC_Auth_Guest_Cart_Context::class, 'register_routes']);
