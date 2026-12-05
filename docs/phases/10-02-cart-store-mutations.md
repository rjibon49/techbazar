# Phase 10.2 — Cart Store and Mutations

## Implementation

Add, update and remove items through `/api/cart` using strictly validated IDs, quantities and item keys. Zustand coordinates initialization and blocks overlapping mutations in one tab. Reconcile server conflicts and expired sessions without automatically replaying mutations. Maximum request quantity 9,999; actual restrictions enforced by WooCommerce.

## Source files

- `src/lib/cart/mutation-schemas.ts`
- `src/lib/cart/client.ts`
- `src/lib/woocommerce/cart.ts`
- `src/app/api/cart/route.ts`
- `src/stores/cart-store.ts`
