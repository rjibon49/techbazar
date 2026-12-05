# Phase 7.5 — Category-wise and Selected Products

## Implementation

Support category-specific and manually selected product collections with validated IDs, automatic category title/link fallback, administrator-defined ordering and reusable product services.

## Source files

- `src/lib/homepage/category-products.ts`
- `src/lib/homepage/selected-products.ts`
- `src/lib/homepage/product-query.ts`
- `src/lib/homepage/products.ts`
- `src/components/homepage/sections/HomepageProductSection.tsx`
- `src/app/test-homepage/page.tsx`

## Configuration

### Configuration Limits

| Configuration | Value |
|---|---|
| Maximum selected products | 48 |
| Default product item limit | 12 |
| Maximum category lookup pages | 10 |
| Category records per request | 100 |
| Maximum category lookup records | 1000 |
| Desktop columns | 6 |
| Tablet columns | 3 |
| Mobile columns | 2 |
