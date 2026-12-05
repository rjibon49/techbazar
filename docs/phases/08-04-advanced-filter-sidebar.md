# Phase 8.4 — Advanced Product Filter Sidebar

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Backend: https://techbazar.com.bd
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Date: December 2, 2026
- Status: Implementation completed
- Independent runtime verification: Pending

## 1. Objective

Establish a reusable advanced product filter
sidebar and integrate WooCommerce collection
data independently of paginated product listings.

## 2. Implemented Features

- WooCommerce Product Collection Data API integration
- Dynamic catalog price range
- Currency-aware price conversion
- Native WooCommerce brand options
- Category-scoped brand counts
- Stock availability counts
- Searchable brand options
- Collapsible filter groups
- Independent filter loading skeleton
- Partial API failure handling
- Existing category navigation preservation
- Shared Shop and Category Archive integration

## 3. Created Files

### Data Services

- src/lib/woocommerce/collection-data.ts
- src/lib/shop/filters/types.ts
- src/lib/shop/filters/currency.ts
- src/lib/shop/filters/service.ts

### Components

- src/components/shop/filters/FilterGroup.tsx
- src/components/shop/filters/FilterPriceRange.tsx
- src/components/shop/filters/FilterBrandOptions.tsx
- src/components/shop/filters/FilterAvailability.tsx
- src/components/shop/filters/ShopFilters.tsx
- src/components/shop/filters/ShopFiltersLoading.tsx

## 4. Modified Files

- src/components/shop/ShopSidebar.tsx
- src/app/globals.css

## 5. Upstream API Dependencies

GET /wp-json/wc/store/v1/products/collection-data

GET /wp-json/wc/store/v1/products/brands

GET /wp-json/wc/store/v1/products/categories

Attribute discovery endpoint:

GET /wp-json/wc/store/v1/products/attributes

## 6. Filter Data Architecture

Shop or Category Archive
    -> ShopSidebar
    -> Independent Suspense boundary
    -> getShopFilterData()
    -> Collection Data API
    -> Native Brands API
    -> Validated filter data
    -> Reusable filter components

## 7. Filter Data Statuses

- ready
- partial
- unavailable

Independent API failure handling allows available
filter information to remain visible when another
upstream dependency fails.

## 8. Currency Handling

WooCommerce minor-unit prices are converted
using the returned currency_minor_unit value.

Supported utilities:

- minorToMajor()
- majorToMinor()
- formatFilterPrice()

No fixed two-decimal currency assumption
is required for the display layer.

## 9. Caching

Existing cache tags are reused:

- techbazar:products
- techbazar:categories
- techbazar:brands

Collection data cache configuration:

- stale: 60 seconds
- revalidate: 300 seconds
- expire: 600 seconds

React request memoization is also used.

## 10. Security

- Server-only upstream API requests
- Zod response validation
- Validated category scope
- Controlled pagination limits
- Safe currency conversion
- No administrative credentials exposed
- No additional public proxy endpoint

## 11. Responsive Layout

The existing desktop sidebar remains visible
at viewport widths of 1024px and above.

Shop product grid remains 3-3-2.

Mobile filter drawer is scheduled for Phase 8.7.

## 12. Testing Evidence

The project owner requested progression
to Phase 8.5 following implementation
of the advanced filter sidebar.

Actual Collection Data API responses,
rendered screenshots, TypeScript output,
ESLint output, and production build logs
were not independently inspected.

## 13. Known Limitations

- Product filtering controls remain disabled.
- Native brand retrieval is limited to 100 records.
- Attribute-specific filtering remains pending.
- Brand taxonomy compatibility requires verification.
- Sale product counts are not available.
- Mobile filter drawer remains pending.
- Dynamic active-filter counts remain pending.
- Production webhook delivery remains unverified.

## 14. Dependencies

No additional npm packages were required.

## 15. Next Phase

Phase 8.5 — Functional Price, Brand,
Stock and Attribute Filters.