# Phase 7.4 — Homepage Product Section Refinement

## Implementation

Centralize homepage product query construction, sorting, visibility and item limits. Deduplicate products within each section; preserve selected-product order. Carousel navigation responds to overflow, scroll boundaries, ResizeObserver and MutationObserver.

## Source files

- `src/lib/homepage/product-query.ts`
- `src/lib/homepage/products.ts`
- `src/components/layout/Section.tsx`
- `src/components/product/ProductCarousel.tsx`
- `src/components/homepage/sections/HomepageProductSection.tsx`
- `src/components/homepage/sections/HomepageCategorySection.tsx`
- `src/app/test-homepage/page.tsx`
- `src/app/globals.css`
