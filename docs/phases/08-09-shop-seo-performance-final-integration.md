# Phase 8.9 — Shop SEO, Performance, Security and Final Integration

## Implementation

Finalize shared archive query validation, request memoization, normalized canonicals, robots directives, social metadata and BreadcrumbList JSON-LD. See [archive SEO](../seo/shop-archive-seo.md), [shop QA](../testing/shop-final-qa.md) and [performance baseline](../performance/shop-baseline.md).

## Source files

- `src/lib/seo/config.ts`
- `src/lib/seo/archive-metadata.ts`
- `src/lib/seo/structured-data.ts`
- `src/components/seo/BreadcrumbJsonLd.tsx`
- `src/lib/shop/request-data.ts`
- `src/lib/shop/filters/validate.ts`
- `src/lib/shop/filters/service.ts`
- `src/lib/homepage/brands.ts`
- `src/components/shop/ShopProductListing.tsx`
- `src/app/(storefront)/shop/page.tsx`
- `src/app/(storefront)/product-category/[...slug]/page.tsx`
- `src/app/(storefront)/product-brand/[slug]/page.tsx`
