# Phase 7.6 — Dynamic Brand Grid and Carousel

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Backend: https://techbazar.com.bd
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Status: Implementation completed
- Runtime verification: Pending independent evidence

## 1. Objective

Implement dynamic homepage brand sections using
WooCommerce product brand information.

Establish the foundation for brand-specific product
filtering and future brand destination pages.

## 2. Implemented Features

- Native WooCommerce Brands API integration
- Brand response validation using Zod
- Cached brand retrieval
- Dynamic brand names
- Dynamic brand logos
- Brand product count support
- Missing logo fallback
- Brand grid
- Brand carousel
- Brand loading skeleton
- Dynamic section ordering
- Configurable responsive columns
- Configurable item limits
- Empty brand section handling
- Brand-specific product query support
- Homepage section renderer integration

## 3. Created Files

- src/lib/woocommerce/brands.ts
- src/lib/homepage/brands.ts
- src/components/brand/BrandCard.tsx
- src/components/brand/BrandGrid.tsx
- src/components/brand/BrandSkeleton.tsx
- src/components/homepage/sections/HomepageBrandSection.tsx

## 4. Modified Files

- src/lib/homepage/types.ts
- src/lib/woocommerce/products.ts
- src/types/woocommerce.ts
- src/components/homepage/HomepageSectionRenderer.tsx
- src/app/test-homepage/page.tsx
- src/app/globals.css

## 5. API Dependencies

GET /wp-json/wc/store/v1/products/brands

GET /wp-json/wc/store/v1/products

GET /wp-json/techbazar/v1/homepage

The existing WooCommerce HTTP client and WordPress
connector services are reused.

No new Next.js public API endpoint was required.

## 6. Architecture

WordPress Homepage Builder
    -> Brands section configuration
    -> Homepage Brand Section
    -> Homepage Brand Data Service
    -> Cached WooCommerce Brands Service
    -> Brand Grid or Carousel

## 7. Brand Product Filtering

The WooProductQuery interface supports:

brand?: number | string

The getProducts() service forwards the brand
parameter to the WooCommerce Store API.

Brand filtering can be combined with category
filtering, pagination, and product sorting.

## 8. Configuration

| Configuration | Value |
|---|---|
| Default brand item limit | 12 |
| Maximum homepage brand limit | 48 |
| Maximum API page size | 100 |
| Recommended desktop columns | 8 |
| Recommended tablet columns | 4 |
| Recommended mobile columns | 2 |
| Default product count visibility | Hidden |

Brand layout values are controlled by the
WordPress Homepage Builder.

Standard product grid remains 6-3-2.

## 9. Caching

- Client stale time: 300 seconds
- Server revalidation: 1800 seconds
- Cache expiration: 3600 seconds

Cache tag:

- techbazar:brands

Relevant webhook events:

- brand.updated
- homepage.updated
- product.updated

Brand cache invalidation after product-to-brand
assignment changes requires verification.

## 10. Security

- Server-only upstream API requests
- Zod response validation
- Restricted image source validation
- Safe navigation URL handling
- Controlled pagination
- Duplicate brand ID removal
- No administrative credentials exposed

## 11. Testing Evidence

The project owner supplied the complete updated
src/lib/woocommerce/products.ts source code.

Static review confirmed that brand filtering was
forwarded through the existing WooCommerce client.

The project owner subsequently requested
continuation to the next development phase.

Live brand API responses, final brand carousel
screenshots, and production build output were not
independently inspected.

## 12. Known Limitations

- Native WooCommerce brands are supported.
- WoodMart-specific brand attribute compatibility
  has not been verified.
- Brand destination pages remain pending.
- Dedicated selected brand IDs are not implemented.
- Brand assignment cache invalidation requires
  production verification.
- Full runtime and responsive testing are pending.
- Promotional banner verification remains pending
  unless separately confirmed.

## 13. Dependencies

No additional npm packages were required.

## 14. Next Phase

Phase 7.7 — Homepage Performance Optimization.