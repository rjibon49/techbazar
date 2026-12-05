# Phase 10.4 — Cart Drawer and Header Integration

## Implementation

Restore cart state at storefront mount. Connect desktop/mobile cart badge to items_count; open drawer after successful product-detail Add to Cart. Show image, title, SKU, variation, quantity, line total and summary. Support refresh, quantity changes, removal, loading and empty states.

## Source files

- `src/lib/cart/format.ts`
- `src/components/cart/CartDrawerItem.tsx`
- `src/components/layout/actions/CartDrawer.tsx`
- `src/components/layout/header/HeaderActions.tsx`
- `src/components/product-details/ProductPurchasePanel.tsx`
