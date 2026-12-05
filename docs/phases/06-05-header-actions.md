# Phase 6.5 — Header Actions and Global UI State

## Implementation

Centralize active drawer state in `ui-store.ts`. Reuse header action buttons, account/cart/wishlist drawers, route-aware closing and focus restoration. Cart and Wishlist counts and purchasing operations are integrated in Phase 10.

## Source files

- `src/stores/ui-store.ts`
- `src/components/layout/actions/HeaderActionButton.tsx`
- `src/components/layout/actions/CartDrawer.tsx`
- `src/components/layout/actions/WishlistDrawer.tsx`
- `src/components/layout/actions/AccountDrawer.tsx`
- `src/components/layout/actions/StorefrontDrawers.tsx`
- `src/components/ui/Drawer.tsx`
- `src/components/layout/header/Header.tsx`
- `src/components/layout/header/HeaderActions.tsx`
- `src/components/layout/mobile/MobileHeader.tsx`
- `src/components/layout/mobile/MobileNavigation.tsx`
- `src/app/globals.css`
