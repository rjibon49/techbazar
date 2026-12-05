# Phase 8.8 — Dynamic Brand Archive Pages

## Implementation

Provide `/product-brand/[slug]` with native brand lookup, logo/text fallback, description, breadcrumbs and fixed brand scope. Reuse validated sorting, filtering, pagination and mobile drawer.

## Source files

- `src/lib/brand/types.ts`
- `src/lib/brand/service.ts`
- `src/components/brand/BrandBreadcrumb.tsx`
- `src/components/brand/BrandHeader.tsx`
- `src/components/brand/BrandSidebar.tsx`
- `src/app/(storefront)/product-brand/[slug]/page.tsx`
- `src/app/(storefront)/product-brand/[slug]/loading.tsx`
- `src/app/(storefront)/product-brand/[slug]/not-found.tsx`
- `src/lib/woocommerce/collection-data.ts`
- `src/lib/shop/service.ts`
- `src/lib/shop/filters/types.ts`
- `src/lib/shop/filters/service.ts`
- `src/components/shop/ShopProductListing.tsx`
- `src/components/shop/ShopActiveFilters.tsx`
- `src/components/shop/filters/ShopFilters.tsx`
- `src/components/shop/filters/ShopFilterForm.tsx`
- `src/app/globals.css`
