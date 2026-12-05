# Phase 8.6 — URL-Based Filter Refinement and Sorting

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Backend: https://techbazar.com.bd
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Completion Date: December 2, 2026
- Status: Completed — user-confirmed

## 1. Objective

Improve the product browsing experience through
advanced server-side sorting, active filter chips,
normalized URLs, and collection-aware filter data.

## 2. Implemented Features

- Eight product sorting options
- Validated sorting parameters
- Server-side WooCommerce sorting
- Reusable sorting selector
- Active filter chips
- Individual filter removal
- Clear All functionality
- Filter-preserving pagination
- Sorting-preserving page size selection
- Collection-aware brand counts
- Collection-aware stock counts
- Collection-aware attribute counts
- Baseline price range preservation
- Deterministic URL parameter ordering
- Filtered empty-state recovery
- Browser navigation state restoration
- Responsive product listing toolbar

## 3. Created Files

- src/lib/shop/sorting.ts
- src/lib/shop/filters/chips.ts
- src/components/shop/ShopSortSelector.tsx
- src/components/shop/ShopActiveFilters.tsx

## 4. Modified Files

- src/lib/woocommerce/collection-data.ts
- src/lib/shop/types.ts
- src/lib/shop/query.ts
- src/lib/shop/service.ts
- src/lib/shop/filters/types.ts
- src/lib/shop/filters/service.ts
- src/lib/shop/filters/query.ts
- src/components/shop/ShopToolbar.tsx
- src/components/shop/ShopProductListing.tsx
- src/components/shop/filters/ShopFilters.tsx
- src/components/shop/filters/ShopFilterForm.tsx
- src/app/globals.css

## 5. Supported Sorting Options

| Value | Order By | Direction |
|---|---|---|
| latest | date | desc |
| oldest | date | asc |
| price_asc | price | asc |
| price_desc | price | desc |
| popularity | popularity | desc |
| rating | rating | desc |
| name_asc | title | asc |
| name_desc | title | desc |

Invalid sorting parameters use the default
latest product sorting.

## 6. Public Routes

GET /shop

GET /product-category/[...slug]

Example URLs:

/shop?sort=price_asc
/shop?stock=instock&sort=rating
/shop?brand=12&page=2&sort=price_desc

## 7. Architecture

Normalized Shop URL
    -> Shared ShopQuery
    -> Product Listing Service
    -> WooCommerce Product API
    -> Product Grid and Pagination

Normalized ShopQuery
    -> Collection-Aware Filter Service
    -> WooCommerce Collection Data API
    -> Filter Options and Aggregate Counts

## 8. Filter State Management

The URL represents committed product filters.

Local form state represents unapplied selections.

Sorting changes reset pagination to page 1.

Individual filter removal preserves unrelated
filters, sorting, page size, and archive scope.

## 9. Collection Data

The collection service supports active:

- Category filters
- Price filters
- Brand filters
- Stock filters
- Sale filters
- Attribute filters

Baseline price ranges remain available for
editing the current price restrictions.

Facet counts follow WooCommerce API semantics.

## 10. Security

- Allowlisted sorting options
- Restricted taxonomy syntax
- Validated numeric filter values
- Bounded upstream request parameters
- Server-only WooCommerce API requests
- Zod response validation
- No administrative credentials exposed

## 11. Caching

Existing cache tags remain in use:

- techbazar:products
- techbazar:categories
- techbazar:brands

Product listing and collection queries are
cached independently.

## 12. Testing Evidence

The project owner completed the Phase 8.6
interactive testing checklist.

Recorded checklist results:

- Sorting: 9 of 9 checks completed
- Active Filters: 7 of 7 checks completed
- URL State: 7 of 7 checks completed
- Dynamic Collection Data: 6 of 6 checks completed
- Regression and Build: 7 of 7 checks completed

Total: 36 of 36 checks completed.

The checklist included successful TypeScript,
ESLint, and production build verification.

Individual terminal logs and API response
payloads were not independently inspected.

## 13. Known Limitations

- Mobile filter drawer remains pending.
- Brand archive pages remain pending.
- Canonical URL handling remains pending.
- Full registered taxonomy and term membership
  validation requires further refinement.
- Production cache resource usage requires review.
- Production Core Web Vitals remain unmeasured.

## 14. Dependencies

No additional npm packages were required.

## 15. Next Phase

Phase 8.7 — Mobile Filter Drawer.