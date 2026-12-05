# Phase 3 — WooCommerce API

## Scope
Public Store API and read-only authenticated REST API; validated catalog, pagination, prices and images.

## Files
- `src/lib/woocommerce/{client,errors,schemas,products,categories,price,text}.ts`
- `src/types/woocommerce.ts`
- `src/app/api/health/woocommerce/route.ts`
- `src/app/test-woocommerce/page.tsx`

## Implementation
Use server-only GET client, 15-second timeout, redirect:error, no-store; Basic auth only for REST. Zod validates data; he decodes text; prices use minor units. Main backend now https://techbazar.com.bd. Allow only direct uploads and scoped i0/i1/i2.wp.com paths.

## Verification and evidence
User supplied HTTP 200 for all three checks; temporary backend reported 2,140 products and BDT; user confirmed main-domain images working.

## Limitations / follow-up
Initial connection failure root cause not established; detailed variations and cart not implemented. Do not use display prices for checkout.

## Regression commands
```cmd
npx tsc --noEmit
npx eslint .
npm run build
npm audit
```
