# Phase 10.7 — Wishlist Foundation

## Implementation

Maintain guest wishlist in Zustand and versioned localStorage (`techbazar_wishlist`, version 1). Save up to 100 unique parent products with ID, slug, name, type, image, SKU and addedAt, not price or stock. Validate persisted data, restore on client mount, synchronize via storage/visibility events and report storage failures. Explicit clear can reset malformed storage.

## Source files

- `src/lib/wishlist/schemas.ts`
- `src/lib/wishlist/storage.ts`
- `src/stores/wishlist-store.ts`
- `src/components/wishlist/WishlistInitializer.tsx`
- `src/components/layout/actions/StorefrontDrawers.tsx`
