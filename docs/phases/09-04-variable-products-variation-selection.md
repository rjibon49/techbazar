# Phase 9.4 — Variable Products and Variation Selection

## Implementation

Retrieve and normalize WooCommerce variations; resolve default and selected attributes, option availability and exact matching. Selected variation controls price, stock, SKU, quantity and gallery; parent data provides fallback. Purchase uses selected variation ID in Phase 10.

## Source files

- `src/lib/woocommerce/variations.ts`
- `src/lib/woocommerce/schemas.ts`
- `src/types/woocommerce.ts`
- `src/lib/product-details/variation-service.ts`
- `src/lib/product-details/variation-selection.ts`
- `src/lib/product-details/variation-types.ts`
- `src/lib/product-details/pricing.ts`
- `src/lib/product-details/inventory.ts`
- `src/lib/product-details/quantity.ts`
- `src/components/product-details/ProductVariationSelector.tsx`
- `src/components/product-details/VariableProductDetails.tsx`
- `src/components/product-details/ProductDetailsLayout.tsx`
- `src/components/product-details/ProductPurchasePanel.tsx`
