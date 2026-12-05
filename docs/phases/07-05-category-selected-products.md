# Phase 7.5 — Category-wise and Selected Products

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Backend: https://techbazar.com.bd
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Status: Completed — user-confirmed

## 1. Objective

Refine category-specific and manually selected
homepage product sections while preserving the
existing WordPress-driven rendering architecture.

## 2. Implemented Features

- Independent category-wise product sections
- Category-specific product queries
- Automatic category heading fallback
- Automatic category permalink retrieval
- Configurable View All links
- Manually selected product IDs
- Selected product ID normalization
- Duplicate ID removal
- Invalid ID filtering
- Administrator-defined product ordering
- Selected product retrieval diagnostics
- Missing product ID reporting
- Invalid configuration handling
- Empty section handling
- Grid and carousel layouts
- Backward-compatible product retrieval service

## 3. Created Files

- src/lib/homepage/category-products.ts
- src/lib/homepage/selected-products.ts

## 4. Modified Files

- src/lib/homepage/product-query.ts
- src/lib/homepage/products.ts
- src/components/homepage/sections/HomepageProductSection.tsx
- src/app/test-homepage/page.tsx

## 5. API Dependencies

GET /wp-json/techbazar/v1/homepage

GET /wp-json/wc/store/v1/products

GET /wp-json/wc/store/v1/products/categories

Existing cached WooCommerce services are reused.

No new public API endpoint was required.

## 6. Category Product Architecture

WordPress Homepage Builder
    -> Category-wise Products section
    -> Validated category ID
    -> Homepage product query builder
    -> Cached WooCommerce product service
    -> Product Grid or Carousel

Category metadata is retrieved when an automatic
heading or category destination URL is required.

## 7. Selected Product Architecture

WordPress selected product IDs
    -> ID normalization
    -> Duplicate and invalid ID removal
    -> WooCommerce include query
    -> Returned product normalization
    -> Administrator-defined ordering
    -> Product Grid or Carousel

## 8. Configuration Limits

| Configuration | Value |
|---|---|
| Maximum selected products | 48 |
| Default product item limit | 12 |
| Maximum category lookup pages | 10 |
| Category records per request | 100 |
| Maximum category lookup records | 1000 |
| Desktop columns | 6 |
| Tablet columns | 3 |
| Mobile columns | 2 |

## 9. Product Service

The following functions remain available:

- getHomepageSectionProducts()
- getHomepageProductSectionData()

The detailed product section result contains:

- status
- products
- query
- selection

Supported statuses:

- ready
- empty
- invalid_configuration

API request failures are handled separately
by the section component.

## 10. Selected Product Diagnostics

The development preview reports:

- Requested product IDs
- Returned product IDs
- Missing product IDs
- Requested product count
- Returned product count

Products that are unavailable, unpublished,
hidden, or not returned by the Store API may
appear in the missing product list.

Diagnostics are not displayed on the public
homepage.

## 11. Security

- Server-only WooCommerce data retrieval
- Positive integer product ID validation
- Positive integer category ID validation
- Maximum selection limits
- Catalog visibility enforcement
- Validated navigation URLs
- No administrative credentials exposed

## 12. Caching

Existing Next.js caching services remain in use.

Relevant cache tags:

- techbazar:homepage
- techbazar:products
- techbazar:categories

Relevant webhook events:

- homepage.updated
- product.updated
- category.updated

Existing LiteSpeed REST API cache exclusions
must remain in effect.

## 13. Testing Evidence

The project owner confirmed completion of
Phase 7.5.

The implementation supports independent
category-wise and manually selected product
sections.

Individual API responses, rendered screenshots,
TypeScript logs, ESLint logs, and production build
outputs were not independently inspected.

## 14. Known Limitations

- Category metadata lookup uses bounded pagination.
- Product and category destination pages are pending.
- Actual shopping cart integration is pending.
- Cross-section product deduplication is not implemented.
- Production webhook delivery remains pending.
- Full homepage performance testing remains pending.
- Promotional banner verification from Phase 7.2
  has not been separately confirmed.

## 15. Dependencies

No additional npm packages were required.

## 16. Next Phase

Phase 7.6 — Dynamic Brand Grid and Carousel.