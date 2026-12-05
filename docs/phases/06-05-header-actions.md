# Phase 6.5 — Header Actions and Global UI State

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Backend: https://techbazar.com.bd
- Framework: Next.js 16.4.6
- Language: TypeScript
- Status: Completed — user-confirmed

## 1. Objective

Implement centralized storefront UI state management
and reusable header actions for desktop and mobile
devices.

Establish the user interface foundation for future
WooCommerce cart, wishlist, and customer account
integration.

## 2. Implemented Features

- Zustand-based global UI state
- Centralized active drawer management
- Reusable header action buttons
- Desktop account, wishlist, and cart actions
- Mobile account and cart actions
- Shopping cart drawer
- Wishlist drawer
- Customer account drawer
- Mobile wishlist access through account drawer
- Drawer-to-drawer switching
- Mobile navigation integration with Zustand
- Route-aware drawer closing
- Responsive breakpoint handling
- Centralized focus restoration
- Future cart and wishlist count support

## 3. Created Files

### Global State

- src/stores/ui-store.ts

### Header Action Components

- src/components/layout/actions/HeaderActionButton.tsx
- src/components/layout/actions/CartDrawer.tsx
- src/components/layout/actions/WishlistDrawer.tsx
- src/components/layout/actions/AccountDrawer.tsx
- src/components/layout/actions/StorefrontDrawers.tsx

## 4. Modified Files

- src/components/ui/Drawer.tsx
- src/components/layout/header/Header.tsx
- src/components/layout/header/HeaderActions.tsx
- src/components/layout/mobile/MobileHeader.tsx
- src/components/layout/mobile/MobileNavigation.tsx
- src/app/globals.css

## 5. Architecture

Header Action Button
    -> Zustand UI Store
    -> Active Drawer State
    -> Storefront Drawers
    -> Radix Dialog-based Drawer

Desktop and mobile header actions share the same
global UI state.

The mobile navigation drawer also uses the shared
Zustand store.

## 6. Supported Drawer Types

- cart
- wishlist
- account
- mobile-menu

## 7. Store Actions

- activeDrawer
- openDrawer
- closeDrawer
- toggleDrawer

Only one drawer is logically active at a time.

Closing an inactive drawer does not clear the state
of another active drawer.

## 8. Drawer Improvements

The reusable Drawer component was updated with:

- Previous focus reference tracking
- Open autofocus handling
- Close autofocus handling
- Optional restoreFocus property
- Focus restoration checks
- Drawer switching focus protection
- Accessible close button

The MobileNavigation component was also rewritten
to remove redundant focus restoration logic and
preserve centralized Zustand state management.

## 9. Responsive Behavior

Desktop:

- Account
- Wishlist
- Cart

Mobile:

- Hamburger navigation
- Account
- Cart
- Wishlist access through account drawer

The mobile navigation drawer closes when the
viewport transitions to the desktop breakpoint.

Desktop breakpoint: 1024px.

Product grid configuration remains:

- Desktop: 6 columns
- Tablet: 3 columns
- Mobile: 2 columns

## 10. State Management Security

The Zustand UI store contains interface state only.

It does not store:

- Authentication tokens
- WooCommerce API credentials
- Customer passwords
- Payment information
- Customer personal information
- Actual shopping cart data

UI state is not persisted in localStorage.

## 11. Dependencies

- Zustand
- React
- Next.js
- Tailwind CSS
- Lucide React
- @radix-ui/react-dialog

Zustand was included in the existing project
dependency setup.

## 12. Testing

The project owner confirmed completion of Phase 6.5
after applying updated Drawer and MobileNavigation
components.

Recommended regression tests:

- Account drawer opening
- Cart drawer opening
- Wishlist drawer opening
- Account-to-cart switching
- Account-to-wishlist switching
- Mobile navigation opening
- Escape key handling
- Outside click handling
- Background scroll locking
- Focus restoration
- Route navigation handling
- Desktop breakpoint transition
- TypeScript verification
- ESLint verification
- Production build

Individual automated test logs and production build
outputs were not independently inspected.

## 13. Known Limitations

- Cart drawer currently displays a placeholder.
- Actual WooCommerce cart sessions are not integrated.
- Wishlist persistence is not implemented.
- Customer authentication is not implemented.
- Account registration is not implemented.
- Actual cart and wishlist counts are not available.
- Account orders and saved addresses are pending.
- Drawer animation and focus behavior require full
  accessibility regression testing.
- Query-string-only navigation may require additional
  drawer-closing logic.
- Global storefront layout integration is pending.

## 14. Future Integration

Phase 10:

- WooCommerce cart sessions
- Add to cart
- Remove cart items
- Quantity updates
- Cart totals
- Wishlist persistence

Phase 11:

- Customer authentication
- Registration
- Login
- Secure customer sessions

Phase 13:

- Customer dashboard
- Order history
- Saved addresses

## 15. Next Phase

Phase 6.6 — Dynamic Footer Development.