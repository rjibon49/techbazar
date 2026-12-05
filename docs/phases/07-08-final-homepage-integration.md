# Phase 7.8 — Final Homepage Integration and QA

## Implementation

Integrate all 11 homepage section renderers, independent loading boundaries, section-level client error boundaries and aggregate empty fallback. Use content/loading markers and CSS `:has()` for aggregate fallback. Maintain configuration diagnostics in development. See [homepage QA](../testing/homepage-final-qa.md).

## Source files

- `src/components/homepage/HomepageSectionBoundary.tsx`
- `src/lib/homepage/diagnostics.ts`
- `src/app/(storefront)/error.tsx`
- `src/components/homepage/HomepageRenderer.tsx`
- `src/components/homepage/HomepageFallback.tsx`
- `src/components/homepage/HomepageSectionRenderer.tsx`
- `src/components/homepage/sections/HomepageHeroSection.tsx`
- `src/components/homepage/sections/HomepageProductSection.tsx`
- `src/components/homepage/sections/HomepageCategorySection.tsx`
- `src/components/homepage/sections/HomepageBrandSection.tsx`
- `src/components/homepage/sections/HomepageBannerSection.tsx`
- `src/app/test-homepage/page.tsx`
- `src/app/globals.css`
