# Phase 6.2 — Advanced Product Search

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Backend: https://techbazar.com.bd
- Framework: Next.js 16.4.6
- Language: TypeScript
- Status: Completed — user-confirmed testing
- Completion Date: November 30, 2026

## 1. Objective

Implement a responsive and secure product search system
for the TechBazar headless WooCommerce storefront.

The search system provides live product suggestions,
SKU lookup, category suggestions, and a dedicated
paginated search results page.

## 2. Implemented Features

- Live product search
- AJAX autocomplete suggestions
- Product name search
- Exact SKU lookup
- Category suggestions
- Product thumbnails
- Product price and regular price display
- Product stock status
- 350ms search debounce
- Request cancellation using AbortController
- Keyboard navigation
- Escape key support
- Outside click detection
- Search input clearing
- Search result pagination
- Loading states
- Empty states
- Error handling
- Server-side input validation
- Initial API rate limiting

## 3. Architecture

Browser Search Input
    -> Next.js Search API
    -> Search Validation
    -> Rate Limiting
    -> WooCommerce Search Service
    -> WooCommerce Store API
    -> Lightweight JSON Response
    -> Search Suggestions UI

All WooCommerce requests are performed on the
server side.

Administrative WooCommerce credentials are not
exposed to the browser.

## 4. Created Files

### Search Service

- src/lib/search/schemas.ts
- src/lib/search/service.ts
- src/types/search.ts

### Security

- src/lib/security/rate-limit.ts

### API

- src/app/api/search/route.ts

### Search Components

- src/components/search/SearchSuggestions.tsx
- src/components/search/SearchResultForm.tsx

### Search Pages

- src/app/search/page.tsx
- src/app/search/loading.tsx

## 5. Modified Files

- src/types/woocommerce.ts
- src/lib/woocommerce/products.ts
- src/lib/woocommerce/categories.ts
- src/components/layout/header/HeaderSearch.tsx
- src/components/layout/header/MainHeader.tsx
- src/app/globals.css

## 6. Search Configuration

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

## 7. API Endpoints

### Next.js Search API

GET /api/search?q=arduino

### WooCommerce Product Search

GET /wp-json/wc/store/v1/products?search=arduino

### WooCommerce SKU Search

GET /wp-json/wc/store/v1/products?sku=PRODUCT-SKU

### WooCommerce Category Search

GET /wp-json/wc/store/v1/products/categories?search=arduino

## 8. Search API Response

The search API returns:

- query
- products
- categories
- total
- mode
- partial

Each product suggestion includes:

- Product ID
- Product name
- Product slug
- SKU
- Validated image URL
- Image alternative text
- Formatted price
- Regular price
- Sale status
- Stock status

## 9. Frontend Routes

- /search?q=arduino
- /search?q=arduino&page=2
- /search?q=PRODUCT-SKU&mode=sku

Product and category destination routes will be
completed in subsequent development phases.

## 10. Security Implementation

- Server-only WooCommerce API access
- Zod query validation
- Unicode normalization
- Maximum input length restriction
- Controlled upstream API endpoints
- In-memory rate limiting
- Safe image URL validation
- Safe internal navigation URLs
- No administrative credentials in API responses
- Sanitized public error messages
- No-store response caching

## 11. Performance Strategy

- Debounced autocomplete requests
- Browser-side request cancellation
- Lightweight suggestion payloads
- Parallel product and category retrieval
- No persistent caching of arbitrary autocomplete queries
- Lazy-loaded product thumbnails

## 12. Responsive Design

The full search results page follows the standard
TechBazar responsive product layout:

- Desktop: 6 products per row
- Tablet: 3 products per row
- Mobile: 2 products per row

## 13. SEO

Search result pages use noindex metadata to reduce
unnecessary indexing of arbitrary search query URLs.

## 14. Testing

The project owner confirmed completion of Phase 6.2
testing.

Recommended regression tests:

- Valid search query
- Invalid search query
- Live product suggestions
- SKU lookup
- Category suggestions
- Keyboard navigation
- Search request cancellation
- Mobile responsive layout
- Search result pagination
- Empty result handling
- API error handling
- TypeScript verification
- ESLint verification
- Production build

Individual test logs and production build output
were not independently inspected.

## 15. Known Limitations

- Uses native WooCommerce search.
- Fuzzy search is not implemented.
- Typo correction is not implemented.
- Dedicated brand search is not implemented.
- Rate limiting is process-local and in-memory.
- Global API limits are not suitable as the sole
  production abuse protection.
- Full search page requests require separate
  production rate limiting.
- Product and category destination routes are pending.
- Browser cancellation does not guarantee cancellation
  of upstream WooCommerce requests.
- Header is not yet globally integrated.

## 16. Production Requirements

Before production deployment:

- Implement distributed Redis rate limiting.
- Configure trusted reverse proxy headers.
- Configure Cloudflare WAF and rate limiting.
- Protect both autocomplete and full search routes.
- Monitor search latency and upstream API load.
- Verify SKU and category matching behavior.
- Complete keyboard accessibility testing.

## 17. Dependencies

No additional npm packages were required.

Existing dependencies:

- Next.js
- React
- TypeScript
- Zod
- Tailwind CSS
- Lucide React

## 18. Next Phase

Phase 6.3 — Desktop Mega Menu and Category Navigation.