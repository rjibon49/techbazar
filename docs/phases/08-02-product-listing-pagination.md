# Phase 8.2 — Dynamic Product Listing and Pagination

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

## 1. Objective

Extend the Shop Page with validated URL-based
pagination, dynamic page sizes, product range
information, and reusable navigation components.

## 2. Implemented Features

- Server-side pagination
- URL-based page state
- Previous and next navigation
- Dynamic page number links
- Pagination ellipsis
- Current page highlighting
- Products per page selection
- Validated pagination parameters
- Invalid page handling
- Out-of-range page recovery
- Product range and total count display
- Sequential navigation fallback
- Reusable Shop Toolbar
- Reusable Shop Pagination
- Backward-compatible product retrieval
- Existing WooCommerce cache integration

## 3. Created Files

- src/lib/shop/query.ts
- src/lib/shop/pagination.ts
- src/components/shop/ShopPagination.tsx
- src/components/shop/ShopPageSizeSelector.tsx
- src/components/shop/ShopToolbar.tsx

## 4. Modified Files

- src/lib/shop/config.ts
- src/lib/shop/types.ts
- src/lib/shop/service.ts
- src/components/shop/ShopProductListing.tsx
- src/components/shop/ShopEmptyState.tsx
- src/app/(storefront)/shop/page.tsx
- src/app/globals.css

## 5. Public Route

GET /shop

Supported parameters:

| Parameter | Default | Allowed Values |
|---|---|---|
| page | 1 | 1-500 |
| per_page | 24 | 12, 24, 36, 48 |

## 6. Example URLs

/shop
/shop?page=2
/shop?per_page=48
/shop?page=3&per_page=12

## 7. Architecture

Shop URL
    -> Async Next.js searchParams
    -> Validated ShopQuery
    -> getShopProducts()
    -> Cached WooCommerce product service
    -> Product Toolbar
    -> Product Grid
    -> Pagination

## 8. Pagination Metadata

- total
- totalPages
- page
- perPage
- hasPreviousPage
- hasNextPage
- startIndex
- endIndex

Pagination totals depend on upstream
WooCommerce response headers.

When exact totals are unavailable,
sequential navigation is supported.

## 9. Result Statuses

- ready
- empty
- unavailable
- out_of_range

## 10. Security

- Server-side query validation
- Restricted page number range
- Restricted page size options
- Repeated parameter handling
- Catalog visibility enforcement
- Existing schema validation
- No public administrative credentials

## 11. Caching

The existing WooCommerce product cache
is reused for each normalized product query.

Relevant cache tag:

- techbazar:products

Relevant webhook events:

- product.updated
- product.deleted
- stock.updated

## 12. Responsive Layout

- Desktop: 3 product columns
- Tablet: 3 product columns
- Mobile: 2 product columns

The existing desktop category sidebar
remains unchanged.

## 13. Testing Evidence

The project owner requested progression
to the next development phase.

Individual pagination screenshots,
TypeScript output, ESLint output,
and production build logs were not
independently inspected.

## 14. Known Limitations

- Exact pagination totals depend on API headers.
- Page numbers are limited to 500.
- Upstream invalid page error mapping requires
  verification against the actual HTTP client.
- Advanced sorting and filtering remain pending.
- Category and brand archive pages remain pending.
- Canonical URL policy remains pending.
- Production performance verification is pending.

## 15. Dependencies

No additional npm packages were required.

## 16. Next Phase

Phase 8.3 — Dynamic Category Archive Pages.