# Phase 7.1 — Homepage Data Service and Section Renderer

## Implementation

Retrieve CMS homepage configuration and dispatch ordered, deduplicated section IDs to independent renderers. Support section limits, responsive grids/carousels, headings, View All links, fallbacks and section-specific Suspense.

## Source files

- `src/lib/homepage/types.ts`
- `src/lib/homepage/config.ts`
- `src/lib/homepage/service.ts`
- `src/lib/homepage/products.ts`
- `src/components/homepage/HomepageRenderer.tsx`
- `src/components/homepage/HomepageSectionRenderer.tsx`
- `src/components/homepage/HomepageSectionSkeleton.tsx`
- `src/components/homepage/HomepageFallback.tsx`
- `src/components/homepage/sections/HomepageProductSection.tsx`
- `src/app/test-homepage/page.tsx`
- `src/app/(storefront)/page.tsx`
