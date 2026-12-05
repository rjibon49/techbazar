# Phase 7.4 — Homepage Product Section Refinement

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Backend: https://techbazar.com.bd
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Date: December 1, 2026
- Status: Implementation completed
- Full runtime and build verification: Pending

## 1. Objective

Refine the dynamic homepage product sections by
introducing centralized product query validation,
improved carousel navigation, consistent section
headers, and development diagnostics.

## 2. Implemented Features

- Centralized homepage product query builder
- Validated product sorting parameters
- Section-specific product query constraints
- Public catalog visibility enforcement
- Product item limit validation
- Duplicate product ID removal within sections
- Selected product ordering
- Improved carousel navigation
- Scroll boundary detection
- Disabled navigation buttons at boundaries
- Automatic carousel overflow detection
- ResizeObserver integration
- MutationObserver integration
- Keyboard carousel navigation
- Hidden horizontal scrollbar
- Integrated carousel headings
- Dynamic View All links
- Product query diagnostics

## 3. Created Files

- src/lib/homepage/product-query.ts

## 4. Modified Files

- src/lib/homepage/products.ts
- src/components/layout/Section.tsx
- src/components/product/ProductCarousel.tsx
- src/components/homepage/sections/HomepageProductSection.tsx
- src/components/homepage/sections/HomepageCategorySection.tsx
- src/app/test-homepage/page.tsx
- src/app/globals.css

## 5. Product Query Architecture

WordPress Homepage Builder
    -> Homepage API configuration
    -> buildHomepageProductQuery()
    -> Existing cached getProducts() service
    -> Product normalization
    -> Product Grid or Product Carousel

## 6. Supported Product Sections

| Section | Default Sorting or Constraint |
|---|---|
| Latest Products | Date descending |
| Featured Products | Featured products only |
| Best Selling | Popularity descending |
| Top Rated | Rating descending |
| Sale Products | On-sale products only |
| Category Products | Configured category ID |
| Selected Products | Administrator-defined IDs |

## 7. Query Validation

Supported query configuration includes:

- page
- perPage
- order
- orderBy
- catalogVisibility
- featured
- onSale
- category
- include

Public homepage queries enforce catalog visibility.

Best Selling and Top Rated sections enforce their
respective sorting requirements.

Selected product sections preserve configured
product ID ordering.

## 8. Carousel Improvements

The shared ProductCarousel now provides:

- Integrated section heading
- Optional subtitle
- Optional View All link
- Previous and next navigation
- Scroll boundary detection
- Automatic overflow detection
- Responsive column configuration
- Native touch scrolling
- Keyboard arrow navigation
- Reduced-motion handling

Navigation controls are hidden when all items fit.

## 9. Responsive Configuration

Default product and category grid:

- Desktop: 6 columns
- Tablet: 3 columns
- Mobile: 2 columns

Administrator-defined section column settings
remain supported.

## 10. Duplicate Product Policy

Duplicate product IDs within an individual
section are removed.

Products may intentionally appear in multiple
homepage sections.

For example, a recently added discounted product
may appear in both Latest Products and Special Offers.

Cross-section deduplication is not implemented.

## 11. Security

- Controlled WooCommerce query parameters
- Positive integer ID validation
- Product count limits
- Page number limits
- Catalog visibility enforcement
- Server-only WooCommerce requests
- Safe navigation URL normalization
- Development-only diagnostics route
- No administrative credentials exposed

## 12. Caching

Existing WooCommerce and WordPress cached
services are reused.

Relevant cache tags:

- techbazar:products
- techbazar:homepage
- techbazar:categories

Relevant webhook events:

- product.updated
- homepage.updated
- category.updated

LiteSpeed REST API cache exclusions remain required.

## 13. Development Diagnostics

Development route:

/test-homepage

The Product Query Diagnostics panel displays
the effective validated WooCommerce query for
each configured product section.

The project owner supplied the updated page source.

Static review confirmed that the imports,
query builder integration, section statistics,
and renderer dispatch were structurally consistent.

A minor layout correction was recommended to
keep the query diagnostics inside the shared Container.

Actual runtime behavior and production build
logs were not independently verified.

## 14. Known Limitations

- Cross-section product deduplication is not implemented.
- Dedicated CMS controls for advanced query overrides
  are not yet available.
- Featured Products require WooCommerce configuration.
- Category-specific query refinement is pending.
- Product and category destination pages are pending.
- Full carousel accessibility auditing is pending.
- Production webhook delivery is pending.
- Automated testing and build results require verification.

## 15. Dependencies

No additional npm packages were required.

## 16. Next Phase

Phase 7.5 — Category-wise and Selected Products.