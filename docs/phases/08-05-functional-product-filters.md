# Phase 8.5 — Functional Product Filters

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

Connect the advanced filter sidebar to actual
WooCommerce product queries and establish
validated URL-based product filtering.

## 2. Implemented Features

- Minimum and maximum price filtering
- Currency minor-unit price conversion
- Multiple brand selection
- Searchable brand options
- Stock status filtering
- Sale product filtering
- Dynamic global product attributes
- Attribute term selection
- Combined product filters
- Apply Filters functionality
- Reset All functionality
- URL-based committed filter state
- Filter-preserving pagination
- Filter-preserving page size selection
- Category-scoped product filtering
- Filtered empty-state recovery
- Browser navigation state restoration

## 3. Created Files

- src/lib/woocommerce/attributes.ts
- src/lib/shop/filters/query.ts
- src/lib/shop/filters/attributes.ts
- src/components/shop/filters/ShopFilterForm.tsx

## 4. Modified Files

- src/types/woocommerce.ts
- src/lib/woocommerce/products.ts
- src/lib/shop/types.ts
- src/lib/shop/query.ts
- src/lib/shop/service.ts
- src/lib/shop/filters/types.ts
- src/components/shop/filters/ShopFilters.tsx
- src/components/shop/ShopSidebar.tsx
- src/components/shop/ShopToolbar.tsx
- src/components/shop/ShopPageSizeSelector.tsx
- src/components/shop/ShopProductListing.tsx
- src/components/shop/ShopEmptyState.tsx
- src/app/(storefront)/shop/page.tsx
- src/app/(storefront)/product-category/[...slug]/page.tsx
- src/app/globals.css

## 5. Public Routes

GET /shop

GET /product-category/[...slug]

## 6. Supported URL Parameters

| Parameter | Description |
|---|---|
| page | Current page number |
| per_page | Products per page |
| min_price | Minimum price in minor units |
| max_price | Maximum price in minor units |
| brand | Comma-separated brand IDs |
| stock | Comma-separated stock statuses |
| on_sale | Sale filter enabled using 1 |
| attr_pa_* | Global attribute term ID |

## 7. Upstream API Dependencies

GET /wp-json/wc/store/v1/products

GET /wp-json/wc/store/v1/products/attributes

GET /wp-json/wc/store/v1/products/attributes/:id/terms

GET /wp-json/wc/store/v1/products/collection-data

## 8. Architecture

ShopFilterForm
    -> Validated URL
    -> parseShopQuery()
    -> ShopQuery
    -> getShopProducts(query, scope)
    -> Cached WooCommerce getProducts()
    -> Validated product response
    -> Product Grid and Pagination

Product filtering is performed upstream
against the matching product collection,
not against the current page of products.

## 9. Validation Limits

- Maximum selected brand IDs: 20
- Maximum selected attribute groups: 12
- Maximum retrieved terms per group: 100
- Maximum concurrent attribute term requests: 3
- Maximum minor-unit price: 1000000000000
- Maximum page number: 500

## 10. Filter State Management

Local form state represents unapplied selections.

The URL represents committed filters.

Applying or clearing filters resets pagination
to page 1.

Pagination and page-size changes preserve
the active filters and current archive path.

## 11. Security

- Server-only upstream data retrieval
- Validated filter parameters
- Restricted taxonomy syntax
- Positive integer term and brand IDs
- Bounded request parameters
- Existing Zod response validation
- Existing catalog visibility enforcement
- No administrative credentials exposed

## 12. Caching

Existing product, category and brand cache
infrastructure remains in use.

Each normalized product query may create
a separate persistent cache entry.

Relevant webhook events include:

- product.updated
- category.updated
- brand.updated
- stock.updated, where supported

## 13. Testing Evidence

The project owner requested progression
to Phase 8.6 after receiving the Phase 8.5
implementation.

Individual filtered API responses, screenshots,
TypeScript output, ESLint output and production
build logs were not independently inspected.

## 14. Known Limitations

- Collection counts are category-scoped baseline counts.
- Active-filter-dependent counts remain pending.
- Attribute options are retrieved globally.
- One selected term per attribute is supported.
- Native and WoodMart brand compatibility requires
  verification.
- Registered taxonomy membership validation
  requires additional refinement.
- Advanced sorting remains pending.
- Active filter chips remain pending.
- Mobile filter drawer remains pending.
- Production cache cardinality requires review.

## 15. Dependencies

No additional npm packages were required.

## 16. Next Phase

Phase 8.6 — URL-Based Filter Refinement
and Advanced Sorting.