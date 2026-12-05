# Phase 8.3 — Dynamic Category Archive Pages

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

Implement dynamic WooCommerce category archive
pages with hierarchical routing, category-specific
product listings, breadcrumbs, subcategory navigation,
and reusable pagination.

## 2. Implemented Features

- Dynamic category archive routing
- Catch-all category URL support
- Nested category hierarchy validation
- Category-specific product retrieval
- Dynamic category metadata
- Dynamic category breadcrumbs
- Child category grids
- Active category sidebar highlighting
- Parent category branch expansion
- Category-specific pagination
- Products per page selection
- Invalid category handling
- Category API failure handling
- Plain-text category description rendering
- Shared product listing architecture
- Existing storefront layout integration

## 3. Created Files

- src/lib/category/types.ts
- src/lib/category/paths.ts
- src/lib/category/service.ts
- src/components/category/CategoryBreadcrumb.tsx
- src/components/category/CategoryChildren.tsx
- src/app/(storefront)/product-category/[...slug]/page.tsx
- src/app/(storefront)/product-category/[...slug]/loading.tsx
- src/app/(storefront)/product-category/[...slug]/not-found.tsx

## 4. Modified Files

- src/lib/shop/service.ts
- src/components/shop/ShopSidebar.tsx
- src/components/shop/ShopProductListing.tsx
- src/app/globals.css

## 5. Public Routes

GET /product-category/[...slug]

Supported URL patterns:

/product-category/arduino
/product-category/electrical
/product-category/arduino/boards

Pagination parameters:

- page: 1-500
- per_page: 12, 24, 36, 48

## 6. Upstream API Dependencies

GET /wp-json/wc/store/v1/products/categories

GET /wp-json/wc/store/v1/products

Category product requests use the resolved
WooCommerce category ID.

## 7. Architecture

Category Archive URL
    -> Category path validation
    -> Shared category catalog
    -> Category hierarchy resolution
    -> Category metadata
    -> Shared Shop product service
    -> Product Grid and Pagination

## 8. Category Resolution

Single-slug and nested category URLs are supported.

Nested URLs are checked against the actual
WooCommerce parent-child hierarchy.

Category hierarchy traversal includes
cycle protection and a maximum depth limit.

## 9. Shared Product Listing

The Shop product service supports an optional
category scope.

Existing Shop components are reused:

- ProductGrid
- ShopToolbar
- ShopPageSizeSelector
- ShopPagination
- ShopEmptyState
- ShopSidebar

## 10. TypeScript Issue and Resolution

The original CategoryArchiveResult type grouped
not_found and unavailable into a single union member.

This caused TypeScript error TS2339 when accessing
category, ancestors, and children.

The issue was resolved by defining three distinct
discriminated union members:

- ready
- not_found
- unavailable

An additional ready-status guard was introduced
before destructuring category properties.

The project owner confirmed that the corrected
implementation was working.

## 11. Security

- Server-only upstream data retrieval
- Validated category URL segments
- Bounded category hierarchy traversal
- Circular hierarchy protection
- Plain-text category descriptions
- Existing Zod response validation
- Existing catalog visibility enforcement
- No administrative credentials exposed

## 12. Caching

Existing WooCommerce product and category
cache services are reused.

Relevant cache tags:

- techbazar:categories
- techbazar:products

Relevant webhook events:

- category.updated
- product.updated
- homepage.updated

No additional persistent category archive
cache was introduced.

## 13. Testing Evidence

The project owner reported TypeScript error TS2339.

Corrected discriminated union definitions and
a defensive type guard were provided.

The project owner subsequently confirmed
that the implementation was working correctly.

Individual production build logs and complete
responsive regression results were not
independently inspected.

## 14. Known Limitations

- Advanced product filters remain pending.
- Brand archive pages remain pending.
- Category canonical URL policy remains pending.
- Shared category catalog is limited to 1000 records.
- Parent category product inclusion behavior
  depends on the upstream WooCommerce API.
- Streamed not-found HTTP status behavior
  requires production verification.

## 15. Dependencies

No additional npm packages were required.

## 16. Next Phase

Phase 8.4 — Advanced Product Filter Sidebar.