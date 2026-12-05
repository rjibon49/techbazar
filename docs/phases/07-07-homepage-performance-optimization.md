# Phase 7.7 — Homepage Performance Optimization

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Backend: https://techbazar.com.bd
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Status: Implementation stage completed
- Measured performance verification: Pending

## 1. Objective

Optimize homepage data retrieval, image loading,
navigation behavior, and caching while preserving
existing storefront functionality.

## 2. Implementation Scope

- React request-level banner memoization
- Shared homepage category catalog
- Bounded parallel category pagination
- Shared category metadata retrieval
- First hero image loading priority
- Deferred inactive hero image rendering
- Selective product link prefetch control
- Existing persistent cache preservation
- Homepage cache event audit
- Image optimization recommendations
- Lighthouse performance baseline template

## 3. Created Files

- src/lib/homepage/category-catalog.ts
- docs/performance/homepage-baseline.md

## 4. Modified Files

- src/lib/homepage/categories.ts
- src/lib/homepage/category-products.ts
- src/lib/homepage/banners.ts
- src/components/homepage/banners/HeroSlider.tsx
- src/components/homepage/sections/HomepageHeroSection.tsx
- src/components/homepage/HomepageRenderer.tsx
- src/components/homepage/HomepageSectionRenderer.tsx
- src/components/product/ProductCard.tsx
- src/app/test-homepage/page.tsx

BannerImage and BannerSlide loading properties
were included in the verification scope.

## 5. Data Retrieval Optimization

React cache() provides request-level memoization.

Existing Next.js persistent caching remains
responsible for reuse across requests.

The shared category catalog supports:

- Selected category lookup
- Category metadata lookup
- Duplicate category ID removal
- Administrator-defined ordering
- Maximum 1000 category records
- Maximum three concurrent pagination requests

## 6. Image Loading Strategy

The first hero image receives high loading
priority when the hero is the first section.

Other images use lazy or deferred loading.

Desktop and mobile image sources remain
independently configurable.

## 7. Recommended Image Targets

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

## 8. Performance Targets

- Lighthouse Performance: 90+
- LCP: <= 2.5 seconds
- CLS: <= 0.1
- INP: <= 200 milliseconds

Actual deployed website performance must be
measured independently.

## 9. Security

- Existing server-only data services preserved
- Restricted image source handling preserved
- Bounded upstream API requests
- Existing schema validation preserved
- Existing webhook authentication preserved
- No administrative credentials exposed

## 10. Testing Evidence

The project owner requested progression to the
next development phase.

No Lighthouse screenshots, measured network
transfer sizes, production build output, or
individual regression test logs were supplied.

Performance improvements are therefore not
represented as independently measured results.

## 11. Known Limitations

- Production Core Web Vitals are not measured.
- Lighthouse baseline results remain pending.
- Deferred hero image transitions require testing.
- Exact scheduled banner activation is subject
  to cache behavior.
- Product navigation latency may increase when
  automatic prefetching is disabled.
- Production cache invalidation requires testing.
- WoodMart-specific brand compatibility requires
  verification.
- Aggregate homepage empty-state handling remains
  pending.

## 12. Dependencies

No additional npm packages were required.

## 13. Next Phase

Phase 7.8 — Final Homepage Integration
and Quality Assurance.