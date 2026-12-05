# Phase 10.6 — Coupons and Cart Cross-sells

## Implementation

Apply/remove coupons through existing session and mutation guard. Coupon input is bounded to 200 characters; WooCommerce validates usage, eligibility and discount. Display applied codes and savings. Validate native cart cross_sells independently, cap at six, filter duplicates/unavailable/protected products, quick-add eligible simple products or navigate to options. Missing cross_sells hides the section.

## Source files

- `src/lib/cart/mutation-schemas.ts`
- `src/lib/cart/schemas.ts`
- `src/lib/cart/client.ts`
- `src/lib/woocommerce/cart.ts`
- `src/app/api/cart/route.ts`
- `src/stores/cart-store.ts`
- `src/components/cart/CartCouponForm.tsx`
- `src/components/cart/CartCrossSells.tsx`
- `src/components/cart/CartSummary.tsx`
- `src/components/cart/CartPage.tsx`
