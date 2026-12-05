# Phase 10.8 — Wishlist Page and UI Integration

## Implementation

Enable product-card and product-detail heart toggles, live header count, Wishlist Drawer and `/wishlist`. Read current public catalog data in batches of 25 through a validated lookup route; render saved identity when lookup fails and disable quick purchase until catalog data is available. Simple products can be added to cart; variable products use View Options. Saving remains independent of stock; Add to Cart does not remove the saved item. Clear requires confirmation.

## Source files

- `src/lib/wishlist/product.ts`
- `src/lib/wishlist/catalog.ts`
- `src/app/api/wishlist/products/route.ts`
- `src/components/wishlist/WishlistButton.tsx`
- `src/components/wishlist/WishlistProductList.tsx`
- `src/components/wishlist/WishlistPage.tsx`
- `src/app/(storefront)/wishlist/page.tsx`
- `src/components/layout/actions/WishlistDrawer.tsx`
- `src/components/layout/header/HeaderActions.tsx`
- `src/components/product/ProductCard.tsx`
- `src/components/product-details/ProductPurchasePanel.tsx`
- `src/components/product-details/ProductDetailsSummary.tsx`
- `src/components/product-details/VariableProductDetails.tsx`

The variable-product parent caller supplies the parent Wishlist payload; inspect the current caller in the local repository.
