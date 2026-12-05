# Phase 3 — WooCommerce API

## Implementation

Integrate public WooCommerce Store API reads and authenticated, server-only REST catalog reads. Validate products, categories and pagination with Zod; decode text and format minor-unit prices. Use a bounded GET client with a 15-second timeout, redirect rejection and approved image hosts.

## Source files

- `src/lib/woocommerce/{client,errors,schemas,products,categories,price,text}.ts`
- `src/types/woocommerce.ts`
- `src/app/api/health/woocommerce/route.ts`
- `src/app/test-woocommerce/page.tsx`
