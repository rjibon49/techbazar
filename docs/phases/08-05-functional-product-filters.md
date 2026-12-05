# Phase 8.5 — Functional Product Filters

## Implementation

Apply price, multiple brand, stock, sale and global attribute filters upstream. Commit form values to validated URLs; preserve filters during pagination and browser history, with reset and empty-state recovery.

## Source files

- `src/lib/woocommerce/attributes.ts`
- `src/lib/shop/filters/query.ts`
- `src/lib/shop/filters/attributes.ts`
- `src/components/shop/filters/ShopFilterForm.tsx`
- `src/types/woocommerce.ts`
- `src/lib/woocommerce/products.ts`
- `src/lib/shop/types.ts`
- `src/lib/shop/query.ts`
- `src/lib/shop/service.ts`
- `src/lib/shop/filters/types.ts`
- `src/components/shop/filters/ShopFilters.tsx`
- `src/components/shop/ShopSidebar.tsx`
- `src/components/shop/ShopToolbar.tsx`
- `src/components/shop/ShopPageSizeSelector.tsx`
- `src/components/shop/ShopProductListing.tsx`
- `src/components/shop/ShopEmptyState.tsx`
- `src/app/(storefront)/shop/page.tsx`
- `src/app/(storefront)/product-category/[...slug]/page.tsx`
- `src/app/globals.css`

## Configuration

### Validation Limits

- Maximum selected brand IDs: 20
- Maximum selected attribute groups: 12
- Maximum retrieved terms per group: 100
- Maximum concurrent attribute term requests: 3
- Maximum minor-unit price: 1000000000000
- Maximum page number: 500
