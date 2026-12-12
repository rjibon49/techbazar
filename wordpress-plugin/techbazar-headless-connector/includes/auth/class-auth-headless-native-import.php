<?php
if (!defined('ABSPATH')) { exit; }

/** Staging-only, request-scoped native cart import. No browser authentication cookies. */
final class TBHC_Auth_Headless_Native_Import {
    public static function register_routes(): void {
        register_rest_route('techbazar/v1', '/auth/cart/native-import', [
            'methods' => WP_REST_Server::CREATABLE,
            'permission_callback' => [TBHC_Auth_Security::class, 'authorize_service'],
            'callback' => [self::class, 'handle'],
        ]);
    }

    private static function enabled(): bool {
        return defined('TBHC_AUTH_HEADLESS_NATIVE_IMPORT_ENABLED')
            && TBHC_AUTH_HEADLESS_NATIVE_IMPORT_ENABLED === true
            && defined('TBHC_AUTH_NATIVE_IMPORT_ENABLED') && TBHC_AUTH_NATIVE_IMPORT_ENABLED === true
            && in_array(wp_get_environment_type(), ['local', 'development', 'staging'], true)
            && !is_multisite() && is_ssl() && class_exists('WooCommerce')
            && function_exists('wc_load_cart') && TBHC_Auth_Account_Data::enabled();
    }

    private static function owner(string $token): int {
        $session = TBHC_Auth_Session::validate($token);
        if (is_wp_error($session) || ($session['authenticated'] ?? false) !== true) {
            throw new RuntimeException('Session unavailable.');
        }
        $id = (int) ($session['customer']['id'] ?? 0);
        $user = get_user_by('id', $id);
        if ($id <= 0 || !$user instanceof WP_User || !TBHC_Auth_Customer::is_customer($user)
            || TBHC_Auth_Customer::registration_pending($id)) {
            throw new RuntimeException('Customer unavailable.');
        }
        return $id;
    }

    public static function handle(WP_REST_Request $request): WP_REST_Response|WP_Error {
        $permission = TBHC_Auth_Security::authorize_service($request);
        if ($permission !== true) {
            return is_wp_error($permission) ? $permission : new WP_Error('SERVICE_UNAUTHORIZED', 'Unauthorized.', ['status' => 401]);
        }
        if (!self::enabled()) {
            return new WP_Error('AUTH_UNAVAILABLE', 'Native import unavailable.', ['status' => 503]);
        }
        // Never mix a browser login, Cart-Token, or cookie-authenticated session with this service.
        if (!empty($_COOKIE) || (string) $request->get_header('cookie') !== '' || (string) $request->get_header('cart-token') !== ''
            || (string) $request->get_header('authorization') !== '' || get_current_user_id() !== 0) {
            return new WP_Error('INVALID_REQUEST', 'Mixed authentication is not allowed.', ['status' => 400]);
        }
        $body = TBHC_Auth_Security::read_json($request);
        if (is_wp_error($body)) { return $body; }
        if (count($body) !== 1 || !is_int($body['revision'] ?? null) || $body['revision'] < 0 || $body['revision'] > 9007199254740990) {
            return new WP_Error('INVALID_INPUT', 'Invalid import revision.', ['status' => 400]);
        }
        $token = TBHC_Auth_Session::from_request($request);
        if (is_wp_error($token)) { return $token; }
        try { $id = self::owner($token); }
        catch (Throwable $error) { return new WP_Error('SESSION_EXPIRED', 'Sign in again.', ['status' => 401]); }

        // Refuse to reuse WooCommerce objects initialized before customer authentication.
        if (WC()->session !== null || WC()->cart !== null || WC()->customer !== null || did_action('woocommerce_load_cart_from_session')) {
            return new WP_Error('NATIVE_CONTEXT_UNAVAILABLE', 'WooCommerce context was already initialized.', ['status' => 409]);
        }
        // This REST request is dedicated to one authenticated customer. Keep that identity
        // until request shutdown so WooCommerce persistence hooks see the correct owner.
        wp_set_current_user($id);
        try {
            wc_load_cart();
            if (get_current_user_id() !== $id || !WC()->session instanceof WC_Session_Handler
                || get_class(WC()->session) !== WC_Session_Handler::class
                || !WC()->cart instanceof WC_Cart || !WC()->customer instanceof WC_Customer
                || (int) WC()->customer->get_id() !== $id || (string) WC()->session->get_customer_id() !== (string) $id) {
                throw new RuntimeException('Native owner mismatch.');
            }
            WC()->cart->get_cart();
            if (!did_action('woocommerce_load_cart_from_session') || self::owner($token) !== $id) {
                throw new RuntimeException('Cart loading failed.');
            }
            $result = TBHC_Auth_Native_Cart_Import::import_for_headless($id, $body['revision'], static function () use ($token, $id): void {
                if (self::owner($token) !== $id || get_current_user_id() !== $id) {
                    throw new RuntimeException('Session changed.');
                }
            });
            return TBHC_Auth_Response::json($result);
        } catch (Throwable $error) {
            return new WP_Error('NATIVE_IMPORT_BLOCKED', 'Import blocked or incomplete. Inspect both carts before retrying.', ['status' => 409]);
        }
    }
}
add_action('rest_api_init', [TBHC_Auth_Headless_Native_Import::class, 'register_routes']);
