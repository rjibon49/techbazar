# Phase 7.7 — Homepage Performance Optimization

## Implementation

Optimize homepage data retrieval with request-level memoization, shared bounded category catalog and existing persistent caches. Prioritize the initial hero image, defer inactive slides and control product prefetch. See [performance baseline](../performance/homepage-baseline.md).

## Source files

- `src/lib/homepage/category-catalog.ts`
- `src/lib/homepage/categories.ts`
- `src/lib/homepage/category-products.ts`
- `src/lib/homepage/banners.ts`
- `src/components/homepage/banners/HeroSlider.tsx`
- `src/components/homepage/sections/HomepageHeroSection.tsx`
- `src/components/homepage/HomepageRenderer.tsx`
- `src/components/homepage/HomepageSectionRenderer.tsx`
- `src/components/product/ProductCard.tsx`
- `src/app/test-homepage/page.tsx`

## Configuration

### Recommended Image Targets

| Image | Dimensions | Target Size |
|---|---|---|
| Desktop Hero | 1600x600 | <= 250KB |
| Mobile Hero | 800x600 | <= 150KB |
| Promotional | 800x400 | <= 100KB |
| Product Thumbnail | Responsive | <= 60KB |
| Category Thumbnail | 400x400 | <= 50KB |
| Brand Logo | 400x200 | <= 30KB |

These are optimization targets, not measured
existing image file sizes.
