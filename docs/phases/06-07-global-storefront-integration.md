# Phase 6.7 — Global Storefront Integration

## Implementation

Mount shared header/footer and drawers in the storefront route group, with sticky header, skip link, independent Suspense boundaries and skeletons. Keep development preview routes separate from public storefront routes.

## Source files

- `src/app/(storefront)/layout.tsx`
- `src/components/layout/storefront/StorefrontLayout.tsx`
- `src/components/layout/storefront/HeaderSkeleton.tsx`
- `src/components/layout/storefront/FooterSkeleton.tsx`
- `src/app/page.tsx`
- `src/app/search/page.tsx`
- `src/app/search/loading.tsx`
- `src/app/(storefront)/page.tsx`
- `src/app/(storefront)/search/page.tsx`
- `src/app/(storefront)/search/loading.tsx`
- `src/app/globals.css`
- `src/components/layout/footer/Footer.tsx`
- `src/components/layout/footer/FooterLinks.tsx`
