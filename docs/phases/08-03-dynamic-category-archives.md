# Phase 8.3 — Dynamic Category Archive Pages

## Implementation

Provide nested `/product-category/[...slug]` routes with validated hierarchy, category-scoped products, child category cards, breadcrumbs, metadata and active navigation. Share listing and pagination components.

## Source files

- `src/lib/category/types.ts`
- `src/lib/category/paths.ts`
- `src/lib/category/service.ts`
- `src/components/category/CategoryBreadcrumb.tsx`
- `src/components/category/CategoryChildren.tsx`
- `src/app/(storefront)/product-category/[...slug]/page.tsx`
- `src/app/(storefront)/product-category/[...slug]/loading.tsx`
- `src/app/(storefront)/product-category/[...slug]/not-found.tsx`
- `src/lib/shop/service.ts`
- `src/components/shop/ShopSidebar.tsx`
- `src/components/shop/ShopProductListing.tsx`
- `src/app/globals.css`
