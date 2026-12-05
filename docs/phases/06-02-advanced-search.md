# Phase 6.2 — Advanced Product Search

## Implementation

Provide debounced product/category suggestions, exact SKU lookup, stock/price thumbnails, accessible keyboard navigation, request cancellation and paginated `/search` results. Validate query length and apply initial process-wide rate limiting. See [API reference](../api-reference.md).

## Source files

- `src/lib/search/schemas.ts`
- `src/lib/search/service.ts`
- `src/types/search.ts`
- `src/lib/security/rate-limit.ts`
- `src/app/api/search/route.ts`
- `src/components/search/SearchSuggestions.tsx`
- `src/components/search/SearchResultForm.tsx`
- `src/app/search/page.tsx`
- `src/app/search/loading.tsx`
- `src/types/woocommerce.ts`
- `src/lib/woocommerce/products.ts`
- `src/lib/woocommerce/categories.ts`
- `src/components/layout/header/HeaderSearch.tsx`
- `src/components/layout/header/MainHeader.tsx`
- `src/app/globals.css`

## Configuration

### Search Configuration

| Configuration | Value |
|---|---|
| Minimum query length | 2 characters |
| Maximum query length | 120 characters |
| Debounce delay | 350ms |
| Product suggestions | Maximum 6 |
| Category suggestions | Maximum 4 |
| Search results per page | 24 |
| Maximum page number | 1000 |
| Initial global API rate limit | 120 requests/minute |
