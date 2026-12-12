<?php
if (!defined('ABSPATH')) { exit; }

/** Read-only compatibility and ownership probe; never issues cart tokens. */
final class TBHC_Auth_Native_Cart_Context {
    public static function register_routes(): void {
        register_rest_route(TBHC_Auth_Config::REST_NAMESPACE, '/auth/cart/native-context', [
            'methods' => WP_REST_Server::CREATABLE,
            'permission_callback' => [TBHC_Auth_Security::class, 'authorize_service'],
            'callback' => [self::class, 'inspect'],
        ]);
    }

    public static function classify(?string $token, int $owner_id): string {
        if ($token === null) { return 'absent'; }
        $utility = \Automattic\WooCommerce\StoreApi\Utilities\CartTokenUtils::class;
        if (!is_callable([$utility, 'validate_cart_token']) || !is_callable([$utility, 'get_cart_token_payload'])) {
            return 'unsupported';
        }
        if (strlen($token) > 3500 || !preg_match('/\A[A-Za-z0-9._~-]+\z/D', $token)) { return 'invalid'; }
        try {
            if (!$utility::validate_cart_token($token)) { return 'invalid'; }
            $payload = $utility::get_cart_token_payload($token);
            if (!is_array($payload) || ($payload['iss'] ?? null) !== 'store-api' ||
                !is_numeric($payload['exp'] ?? null) || (int) $payload['exp'] <= time()) { return 'invalid'; }
            $id = $payload['user_id'] ?? null;
            if (is_string($id) && preg_match('/\At_[A-Za-z0-9_-]{16,64}\z/D', $id)) { return 'guest'; }
            if ((!is_int($id) && !is_string($id)) || !preg_match('/\A[1-9][0-9]*\z/D', (string) $id)) { return 'invalid'; }
            return (string) $id === (string) $owner_id ? 'owner-claim-matches' : 'owner-mismatch';
        } catch (Throwable $error) { return 'invalid'; }
    }

    public static function inspect(WP_REST_Request $request): WP_REST_Response|WP_Error {
        $permission = TBHC_Auth_Security::authorize_service($request);
        if ($permission !== true) { return is_wp_error($permission) ? $permission : new WP_Error('SERVICE_UNAUTHORIZED', 'Unauthorized.', ['status' => 401]); }
        if (!defined('TBHC_AUTH_NATIVE_CART_PROBE_ENABLED') || TBHC_AUTH_NATIVE_CART_PROBE_ENABLED !== true || !defined('WC_VERSION')) {
            return new WP_Error('AUTH_UNAVAILABLE', 'Native cart probe unavailable.', ['status' => 503]);
        }
        $token = TBHC_Auth_Session::from_request($request);
        if (is_wp_error($token)) { return $token; }
        $session = TBHC_Auth_Session::validate($token);
        if (is_wp_error($session)) { return $session; }
        $id = (int) ($session['customer']['id'] ?? 0);
        if (($session['authenticated'] ?? false) !== true || $id <= 0) {
            return new WP_Error('AUTH_REQUIRED', 'Please sign in.', ['status' => 401]);
        }
        $body = TBHC_Auth_Security::read_json($request);
        if (is_wp_error($body)) { return $body; }
        if (count($body) !== 1 || !array_key_exists('cartToken', $body) || ($body['cartToken'] !== null && !is_string($body['cartToken']))) {
            return new WP_Error('INVALID_INPUT', 'Invalid probe input.', ['status' => 400]);
        }
        $utility = \Automattic\WooCommerce\StoreApi\Utilities\CartTokenUtils::class;
        $classification = self::classify($body['cartToken'], $id);
        return TBHC_Auth_Response::json([
            'ownerId' => $id,
            'wooVersion' => (string) WC_VERSION,
            'tokenValidationAvailable' => is_callable([$utility, 'validate_cart_token']) && is_callable([$utility, 'get_cart_token_payload']),
            'storeApiSessionHandlerAvailable' => class_exists(\Automattic\WooCommerce\StoreApi\SessionHandler::class),
            'browserCartContext' => $classification,
            'paymentReady' => false,
        ]);
    }
}
add_action('rest_api_init', [TBHC_Auth_Native_Cart_Context::class, 'register_routes']);
