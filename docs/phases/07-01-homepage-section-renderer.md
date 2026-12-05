# Phase 7.1 — Homepage Data Service and Section Renderer

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Backend: https://techbazar.com.bd
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Completion Date: December 1, 2026
- Status: Completed — user-confirmed with visual evidence

## 1. Objective

Implement a modular homepage rendering engine
controlled by the WordPress Homepage Builder.

The storefront must support configurable section
ordering, product sources, item limits, headings,
responsive columns, and grid or carousel layouts.

## 2. Implemented Features

- Dynamic homepage configuration retrieval
- Homepage section rendering engine
- Section ordering by sort_order
- Duplicate section ID prevention
- Product section type dispatching
- Dynamic product grid
- Dynamic product carousel
- Configurable responsive columns
- Configurable product item limits
- Dynamic section headings and subtitles
- Configurable View All links
- Independent Suspense boundaries
- Section-specific loading skeletons
- Empty section handling
- API failure handling
- Fallback homepage
- Development-only homepage diagnostics

## 3. Created Files

### Homepage Services

- src/lib/homepage/types.ts
- src/lib/homepage/config.ts
- src/lib/homepage/service.ts
- src/lib/homepage/products.ts

### Homepage Components

- src/components/homepage/HomepageRenderer.tsx
- src/components/homepage/HomepageSectionRenderer.tsx
- src/components/homepage/HomepageSectionSkeleton.tsx
- src/components/homepage/HomepageFallback.tsx
- src/components/homepage/sections/HomepageProductSection.tsx

### Development Route

- src/app/test-homepage/page.tsx

## 4. Modified Files

- src/app/(storefront)/page.tsx

## 5. API Dependencies

GET /wp-json/techbazar/v1/homepage

GET /wp-json/wc/store/v1/products

The existing WordPress connector and WooCommerce
data services are reused.

No additional public API endpoint was required.

## 6. Architecture

WordPress Homepage Builder
    -> Homepage Connector API
    -> Existing Cached WordPress Service
    -> Storefront Homepage Service
    -> Homepage Renderer
    -> Section Renderer
    -> Product Section Component
    -> Product Grid or Carousel

## 7. Implemented Product Section Types

- latest_products
- featured_products
- best_selling
- top_rated
- sale_products
- category_products
- selected_products

## 8. Pending Section Types

- hero
- banners
- categories
- brands

These section types remain hidden on the public
homepage until their renderers are implemented.

Development preview mode can display pending
renderer information.

## 9. Homepage Configuration

| Configuration | Value |
|---|---|
| Maximum homepage sections | 30 |
| Default product item limit | 12 |
| Maximum product item limit | 48 |
| Minimum product item limit | 1 |
| Default desktop columns | 6 |
| Default tablet columns | 3 |
| Default mobile columns | 2 |

WordPress-configured column values override
the default layout when available.

## 10. Caching

The homepage uses the existing WordPress and
WooCommerce caching services.

Relevant cache tags:

- techbazar:homepage
- techbazar:products
- techbazar:categories

Relevant webhook event:

- homepage.updated

Existing upstream LiteSpeed REST API cache
exclusions must remain in effect.

## 11. Security

- Server-only data retrieval
- Existing Zod response validation
- Maximum section count restriction
- Maximum product count restriction
- Validated navigation URLs
- Validated product and category IDs
- No administrative credentials exposed
- No arbitrary HTML injection
- Safe public error messages

## 12. Testing Evidence

The project owner supplied screenshots of:

- Actual storefront homepage
- Homepage Builder diagnostics page

The diagnostics page displayed:

- API status: Ready
- Configured sections: 4
- Implemented configured renderers: 4
- Pending configured renderers: 0

Configured sections:

1. Latest Products — Grid — Order 10
2. Featured Products — Carousel — Order 20
3. Best Selling — Carousel — Order 30
4. Special Offers — Grid — Order 40

All four configured sections used:

- Desktop columns: 6
- Tablet columns: 3
- Mobile columns: 2
- Item limit: 12

The screenshots confirmed successful rendering
of actual WooCommerce products, product images,
prices, sale badges, stock status, product grids,
carousel controls, and the shared storefront layout.

## 13. Empty Featured Products Section

The Featured Products section returned no products.

The development preview correctly displayed an
empty section message.

The public homepage correctly omitted the empty
section.

Featured product assignments require separate
WooCommerce configuration and verification.

## 14. Known Limitations

- Hero banner renderer is pending.
- Promotional banner renderer is pending.
- Category renderer is pending.
- Brand renderer is pending.
- Advanced product query overrides are pending.
- Aggregate empty-state handling is pending.
- Products may appear in multiple sections.
- Carousel loading uses a grid-based skeleton.
- Cart and wishlist actions are not yet functional.
- Tablet and mobile layouts require additional
  independent visual verification.
- Production webhook delivery remains pending.

Individual TypeScript, ESLint, and production
build logs were not independently inspected.

## 15. Dependencies

No additional npm packages were required.

## 16. Next Phase

Phase 7.2 — Dynamic Hero Slider and Promotional Banners.