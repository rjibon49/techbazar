# TechBazar — Phase 12 consolidated native cart cutover

Release candidate: WordPress connector 1.13.8. Development/staging only. This is a coordinated update to the preceding 1.13.7 delivery, not a clean installation or an independently verified production release. Do not deploy to production.

## Source file map

All paths are relative to `D:\daktech\techbazar`. Copy each complete source file to the destination below; do not overwrite unrelated files. No npm dependency changes. No ZIP for application source.

| Downloaded file | Destination | Action |
|---|---|---|
| class-auth-unified-native-cart.php | wordpress-plugin/techbazar-headless-connector/includes/auth/class-auth-unified-native-cart.php | Create |
| class-auth-guest-cart-context.php | wordpress-plugin/techbazar-headless-connector/includes/auth/class-auth-guest-cart-context.php | Replace |
| techbazar-headless-connector.php | wordpress-plugin/techbazar-headless-connector/techbazar-headless-connector.php | Replace |
| native-cart-gateway.ts | src/lib/cart/native-cart-gateway.ts | Create |
| storefront-account-gateway.ts | src/lib/cart/storefront-account-gateway.ts | Replace |
| cart-client.ts | src/lib/cart/client.ts | Replace |
| guest-context.ts | src/lib/cart/guest-context.ts | Replace |
| native-activate-route.ts | src/app/api/cart/native-activate/route.ts | Create |
| gateway.ts | src/lib/checkout/gateway.ts | Replace |
| checkout-client.ts | src/lib/checkout/client.ts | Replace |
| checkout-route.ts | src/app/api/checkout/route.ts | Replace |
| validation.ts | src/lib/checkout/validation.ts | Replace |
| final-validation.ts | src/lib/checkout/final-validation.ts | Replace |
| validation-client.ts | src/lib/checkout/validation-client.ts | Replace |
| validate-route.ts | src/app/api/checkout/validate/route.ts | Replace |
| review-contract.ts | src/lib/checkout/review-contract.ts | Create |
| review-ledger.ts | src/lib/checkout/review-ledger.ts | Create |
| CheckoutPage.tsx | src/components/checkout/CheckoutPage.tsx | Replace |
| account-cart-lab-page.tsx | src/app/(storefront)/account-cart-lab/page.tsx | Replace |
| native-cart-operations-page.tsx | src/app/(storefront)/native-cart-operations/page.tsx | Replace |
| phase12-migration.test.php | scripts/phase12-migration.test.php | Create |
| phase12-review-contract.test.cjs | scripts/phase12-review-contract.test.cjs | Create |

The current `src/app/api/cart/route.ts` from the checkout-security update delegates to `routeStorefrontAccountCart`, so no replacement is necessary. Keep the existing unified Zustand store, cart schema, checkout form components, saved address API, draft API, and recovery route. The latest source tree was not available as a single archive; integration assumes the preceding provided replacements have been applied unchanged. Compare against local Git before copying.

## Staging configuration

Stop staging traffic and background cart writers before changing the source-of-truth flag. Back up the WordPress database and commit the working tree first. Use a dedicated test account; do not reuse a live customer account. WP_ENVIRONMENT_TYPE must already be `staging`, `development` or `local` (do not change production environment type).

In staging wp-config.php:

```php
// Preserve existing service/migration secrets and auth flags.
define('TBHC_AUTH_ACCOUNT_DATA_ENABLED', true);
define('TBHC_AUTH_CART_MIGRATION_ENABLED', true);
define('TBHC_AUTH_GUEST_CONTEXT_ENABLED', true);
define('TBHC_AUTH_ADDRESSES_ENABLED', true);
define('TBHC_AUTH_CHECKOUT_DRAFT_ENABLED', true);
define('TBHC_AUTH_UNIFIED_NATIVE_ENABLED', true);
// Disable superseded mutation labs and shortcode.
define('TBHC_AUTH_NATIVE_IMPORT_ENABLED', false);
define('TBHC_AUTH_HEADLESS_NATIVE_IMPORT_ENABLED', false);
define('TBHC_AUTH_NATIVE_OPERATIONS_ENABLED', false);
define('TBHC_AUTH_NATIVE_PREFLIGHT_ENABLED', false);
define('TBHC_AUTH_NATIVE_CART_PROBE_ENABLED', false);
```

Edit existing definitions, never duplicate them. Keep all previous authentication and migration infrastructure configured. The new service stores non-autoloaded migration markers, receipt journals and a latest-review hash in wp_options. No new database table. Backups and a retention/deletion policy are required before production.

In .env.local (preserve other settings):

```dotenv
APP_ENV=development
NEXT_PUBLIC_AUTH_LOGIN_ENABLED=true
NEXT_PUBLIC_UNIFIED_CART_ENABLED=true
TECHBAZAR_CART_MIGRATION_ENABLED=true
TECHBAZAR_GUEST_CONTEXT_ENABLED=true
TECHBAZAR_UNIFIED_NATIVE_ENABLED=true
NEXT_PUBLIC_UNIFIED_NATIVE_ENABLED=true
TECHBAZAR_CHECKOUT_ENABLED=true
NEXT_PUBLIC_CHECKOUT_ENABLED=true
TECHBAZAR_CUSTOMER_ADDRESSES_ENABLED=true
TECHBAZAR_CHECKOUT_DRAFT_ENABLED=true
TECHBAZAR_GUEST_DRAFT_ENABLED=true
TECHBAZAR_HEADLESS_NATIVE_IMPORT_ENABLED=false
TECHBAZAR_NATIVE_OPERATIONS_ENABLED=false
TECHBAZAR_NATIVE_PREFLIGHT_ENABLED=false
TECHBAZAR_NATIVE_CART_PROBE_ENABLED=false
TECHBAZAR_CHECKOUT_REVIEW_SECRET=REPLACE_WITH_A_NEW_64_CHARACTER_HEX_SECRET
```

Generate the review secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Preserve prior secrets, including guest draft encryption. Keep the real NEXT_PUBLIC_AUTH_TERMS_URL. In .env.example use false for both new native flags and an empty review secret. Never commit .env.local.

## Behavior

- Initial authenticated cart read may receive NATIVE_ACTIVATION_REQUIRED. The client sends a separate same-origin POST /api/cart/native-activate; it never automatically replays a failed mutation.
- The native cart becomes the source of truth for activated customers. The original snapshot is retained as historical data and legacy cart routes are frozen. Matching native/snapshot contents are not duplicated; conflicting contents fail closed. A new guest cart with ordinary core products can be merged; prior receipts are respected. Guest coupon carts, extension metadata, and unsupported legacy snapshot variations require reconciliation, not silent dropping. Core variation additions and native guest variation normalization are implemented, but require live testing with the installed WooCommerce version.
- Migration claims use durable pending/committed markers and source/customer MySQL named locks. WooCommerce token-based cart/checkout requests are fenced by the same guest source lock while the feature is active. If a write fails after a claim, do not retry the migration or delete the marker; inspect both persisted carts. This is not a globally atomic transaction covering all external hooks, AJAX, native browser sessions, plugins or infrastructure failures.
- The browser's old guest cookie is intentionally not cleared by the automatic activation response. A late response after logout must not erase a newly created cart. On logout, if the old guest source is reported retired, use `/cart-session-recovery` to explicitly clear it before shopping as a guest. Pending migrations cannot be cleared through that recovery endpoint.
- Native cart actions use WooCommerce Store API CartController and CartSchema; state includes the native owner, revision and HMAC scope. Stale scopes fail. The existing cart store clears client state across auth changes. Other WooCommerce writers must be quiesced on staging; global cross-device concurrency with external writers is not proven.
- Checkout uses the native cart for logged-in customers and the existing guest Store API flow for guests. Session-backed address updates do not intentionally update permanent account addresses. Native coupon validation uses WooCommerce and exact registered/billing email checks; wildcard-only rules fail closed. Guest coupons remain preview-only and are rejected at final review.
- Final review compares full native addresses, shipping choices, quantity constraints, cart fingerprint, currency and total. It also runs native WooCommerce cart validation. A signed five-minute review reference binds the owner, session, scope and normalized input hash. The latest reference hash is stored on WordPress, without PII or raw authentication tokens. It is NOT a payment authorization. `paymentReady` stays false. Phase 13 must revalidate, atomically redeem an idempotency key with order creation, enforce gateway constraints, handle stock reservation and implement payment/order reconciliation. No payment endpoint or order creation is added here.
- Superseded account-cart-lab and native-cart-operations pages return 404 while native cutover is enabled. The recovery page remains available.

## Install and validate (Windows CMD)

```cmd
cd /d D:\daktech\techbazar
php -l wordpress-plugin\techbazar-headless-connector\includes\auth\class-auth-unified-native-cart.php
php -l wordpress-plugin\techbazar-headless-connector\includes\auth\class-auth-guest-cart-context.php
php -l wordpress-plugin\techbazar-headless-connector\techbazar-headless-connector.php
php scripts\phase12-migration.test.php wordpress-plugin\techbazar-headless-connector\includes\auth\class-auth-unified-native-cart.php
node scripts\phase12-review-contract.test.cjs src\lib\checkout\review-contract.ts
npx tsc --noEmit --pretty false
npm run lint
```

Package the existing connector directory (excluding the standalone test files) and install version 1.13.8 on staging only. Restart Next.js after setting environment flags. Exclude private REST routes and cart/checkout from caching; never log private headers, request bodies or review references.

## Live release gate (all mandatory)

1. Confirm the installed WooCommerce version and core session handler; no external native cart writers or native cart import pages active. Verify all routes use no-store and service requests use TLS.
2. New guest adds two simple products, then logs in: initial cart activation imports exactly once. Reload, log out/in, repeat on another browser and verify quantities. Confirm old token cannot mutate the retired cart; recover retired browser cookie explicitly. Test an ordinary variation, unsupported custom item and guest coupon conflict separately.
3. Snapshot-only account, native-only account, matching carts and conflicting carts. Verify originals remain recoverable; no legacy write after cutover. Check persisted WooCommerce session and persistent cart, not merely in-memory API response.
4. Two devices use same cart scope; one mutation succeeds, stale mutation rejects. Attempt simultaneous guest mutation and migration; confirm source lock blocks conflicting requests. Simulate timeout after native session write, before journal commit; ensure pending markers block replay and recovery cookie deletion. Verify no customer data leaks on login/logout or different customer sign-in.
5. Add simple/variation, update and remove through original product card, drawer, cart page and header. Validate coupons (valid, expired, usage-limited, exact email match/mismatch, wildcard), totals and stock limits. Unsupported variants/extensions must fail safely.
6. Guest and native checkout address restore, save permanent address, save/reload draft, notes, terms reset, address estimation, shipping method selection, tax and totals. Checkout changes must not overwrite saved permanent addresses unless explicit save is used. Verify selected shipping and current fingerprint match. Reject changed scope, quantity, price, delivery address, shipping rate and coupon. Validate account and guest review (guest without coupons).
7. Inspect successful validation response: `validated:true`, `paymentReady:false`, reference and expiration. Verify second review supersedes ledger hash; tampered/expired/wrong-owner/wrong-session/wrong-input references fail. Do not place an order or make payment.
8. Run entire TypeScript typecheck, ESLint, production build with flags disabled, and production-route 404/503 tests. Review plugin compatibility, DB/cache consistency, data retention and privacy. Confirm rollback plan before any production promotion.

## Rollback / incident procedure

Do NOT simply switch to legacy snapshot mode after a native migration. It is stale. Disable checkout and stop traffic; take another backup; reconcile native session, persistent cart, snapshot and pending/committed journals for the affected customer before choosing the authoritative source. Never delete a pending migration journal or manually increment quantities without comparison. Old native import shortcode must remain disabled. Production release remains blocked until independent live tests pass.

## Verification completed in the supplied environment

PHP lint on the three application PHP files and standalone test; TypeScript transpilation on the application TS/TSX files; 11 isolated PHP normalization assertions and 9 signed-reference assertions. These tests are not a substitute for whole-project type checking, ESLint or live integration tests. No production readiness claim.
