# Phase 10.1 — Cart API and Session Foundation

## Implementation

Server-only Store API transport, Zod cart validation, private no-store responses and a 48-hour HttpOnly Cart Token cookie. Monetary totals use minor-unit strings; uncalculated shipping amounts may be null. The cookie is Secure outside development and SameSite=Lax. GET initializes or restores the cart.

## Source files

- `src/lib/cart/schemas.ts`
- `src/lib/cart/session.ts`
- `src/lib/woocommerce/cart.ts`
- `src/app/api/cart/route.ts`
