# Phase 6.7 — Global Storefront Integration

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Backend: https://techbazar.com.bd
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Completion Date: December 1, 2026
- Status: Completed — user-confirmed

## 1. Objective

Integrate the existing dynamic header, footer,
navigation, search, and drawer components into
a shared storefront layout.

Separate public storefront routes from independent
development testing routes.

## 2. Implemented Features

- Next.js storefront route group
- Shared storefront layout
- Global dynamic header
- Global dynamic footer
- Sticky header
- Shared Zustand drawer management
- Header loading skeleton
- Footer loading skeleton
- Independent Suspense boundaries
- Skip-to-content accessibility link
- Actual homepage foundation
- Real WooCommerce latest products
- Global search page integration
- Independent development test routes
- Responsive storefront layout

## 3. Created Files

- src/app/(storefront)/layout.tsx
- src/components/layout/storefront/StorefrontLayout.tsx
- src/components/layout/storefront/HeaderSkeleton.tsx
- src/components/layout/storefront/FooterSkeleton.tsx

## 4. Moved Files

Previous location:

- src/app/page.tsx
- src/app/search/page.tsx
- src/app/search/loading.tsx

New location:

- src/app/(storefront)/page.tsx
- src/app/(storefront)/search/page.tsx
- src/app/(storefront)/search/loading.tsx

## 5. Modified Files

- src/app/(storefront)/page.tsx
- src/app/globals.css

Temporary footer debugging blocks were scheduled
for removal from:

- src/components/layout/footer/Footer.tsx
- src/components/layout/footer/FooterLinks.tsx

## 6. Layout Architecture

Root Layout
    -> Dynamic Theme Provider
    -> Storefront Route Group
        -> Storefront Layout
            -> Global Header
            -> Page Content
            -> Global Footer

The existing Header component mounts the shared
StorefrontDrawers component.

Drawers must not be mounted a second time within
the StorefrontLayout.

## 7. Public Routes

- /
- /search

The storefront route group does not appear in
public URLs.

Future storefront routes include:

- /shop
- /product/[slug]
- /product-category/[...slug]
- /cart
- /checkout
- /my-account

These routes are not yet implemented.

## 8. Development Routes

The existing development routes remain outside
the storefront route group.

- /test-header
- /test-footer
- /test-products
- /test-design
- /test-ui
- /test-woocommerce
- /test-connector

Development API endpoints remain unchanged.

## 9. Responsive Configuration

Header breakpoint:

- Mobile and tablet: below 1024px
- Desktop: 1024px and above

Product grid:

- Desktop: 6 columns
- Tablet: 3 columns
- Mobile: 2 columns

## 10. Sticky Header

The storefront header uses CSS sticky positioning.

The current implementation keeps the complete
header visible during scrolling.

Header ancestors must not introduce inappropriate
overflow or fixed-height constraints.

## 11. Accessibility

- Skip-to-content link
- Focusable content destination
- Independent page-level main landmarks
- Existing accessible navigation components
- Existing Radix-based drawers
- Reduced-motion support

Full accessibility auditing remains pending.

## 12. Bug Fix — Duplicate Homepage Route

### Issue

The original homepage remained at:

src/app/page.tsx

The new storefront homepage was also created at:

src/app/(storefront)/page.tsx

Both files represented the same public URL.

The browser continued to display the original
Phase 1 project foundation page.

### Diagnostic Evidence

The project owner supplied:

- Screenshot of the original homepage
- VS Code directory structure screenshot
- New storefront homepage source code
- Storefront route group layout source code

The directory screenshot confirmed that both
homepage files existed.

### Resolution

The obsolete root homepage was removed:

src/app/page.tsx

The new homepage remains at:

src/app/(storefront)/page.tsx

The project owner subsequently confirmed that
the issue was resolved.

## 13. Caching

Existing caching infrastructure remains unchanged:

- Next.js Cache Components
- WordPress connector cache tags
- WooCommerce product cache tags
- Webhook-based cache invalidation

LiteSpeed REST API caching must remain disabled
according to the Phase 6.6 cache policy.

## 14. Testing Evidence

The project owner confirmed successful storefront
rendering after resolving the duplicate homepage
route issue.

Individual automated test results and production
build logs were not independently inspected.

Recommended regression testing:

- Homepage rendering
- Search page rendering
- Dynamic header
- Dynamic footer
- Sticky positioning
- Desktop mega menu
- Mobile navigation
- Search suggestions
- Shared drawers
- Responsive product grid
- Independent test routes
- TypeScript verification
- ESLint verification
- Production build

## 15. Known Limitations

- Homepage content is transitional.
- Dynamic homepage sections are pending.
- Hero and promotional banners are pending.
- Product category pages are pending.
- Product details pages are pending.
- Cart and wishlist backend integration is pending.
- Customer authentication is pending.
- Dedicated storefront 404 handling is pending.
- Sticky header anchor offsets require final testing.
- Production webhook delivery is pending.

## 16. Dependencies

No additional npm packages were required.

## 17. Next Phase

Phase 7.1 — Homepage Data Service and Section Renderer.