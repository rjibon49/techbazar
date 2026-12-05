# Phase 9.1 — Product Details Foundation and Dynamic Routing

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Frontend Domain: https://techbazar.com.bd
- Backend: WooCommerce
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Implementation Date: December 3, 2026
- Status: Implementation provided
- Runtime Verification: Pending

## 1. Objective

Establish the dynamic Product Details route,
server-side product retrieval, responsive product
layout, basic product information, and foundational
SEO metadata.

## 2. Implemented Features

- Dynamic product routing
- Product slug validation
- Internal product URL generation
- Exact product slug matching
- Server-side WooCommerce product retrieval
- Product response normalization
- Request-level product memoization
- Existing persistent cache reuse
- Primary product image rendering
- Product image fallback
- Product title display
- Basic currency-aware price display
- Basic variable product price range
- Basic product stock information
- Product SKU display
- Product type display
- Plain-text product overview
- Responsive product details layout
- Product breadcrumb
- BreadcrumbList JSON-LD
- Dynamic product metadata
- Product canonical URL
- Open Graph metadata
- Twitter card metadata
- Product loading skeleton
- Product not-found handling
- Temporary API failure recovery

## 3. Created Files

### Data Layer

- src/lib/product-details/types.ts
- src/lib/product-details/paths.ts
- src/lib/product-details/service.ts

### Presentation Layer

- src/components/product-details/ProductDetailsBreadcrumb.tsx
- src/components/product-details/ProductPrimaryImage.tsx
- src/components/product-details/ProductDetailsSummary.tsx
- src/components/product-details/ProductDetailsLayout.tsx
- src/components/product-details/ProductDetailsLoading.tsx
- src/components/product-details/ProductDetailsUnavailable.tsx

### Routes

- src/app/(storefront)/product/[slug]/page.tsx
- src/app/(storefront)/product/[slug]/loading.tsx
- src/app/(storefront)/product/[slug]/not-found.tsx

### Documentation

- docs/phases/09-01-product-details-foundation.md
- docs/seo/product-details-seo.md

## 4. Modified Files

- src/app/globals.css
- src/components/product/ProductCard.tsx
  (URL integration where required)
- docs/README.md
- docs/roadmap.md

## 5. Public Route

GET /product/[slug]

Example routes:

/product/arduino-uno-r3

/product/digital-multimeter

/product/schneider-circuit-breaker

Actual product slugs are retrieved from WooCommerce.

## 6. Upstream API

GET /wp-json/wc/store/v1/products

Product query parameters:

- slug: Validated product slug
- page: 1
- per_page: 1
- catalog_visibility: visible

No additional public proxy endpoint is introduced.

## 7. Data Services

- normalizeProductSlug()
- buildProductPath()
- getProductDetails()

Internal normalization functions handle:

- Product text
- Product images
- Product price
- Product details

The original validated WooProduct object is retained
for future product details components.

## 8. Result Statuses

### ready

The requested product is available and its response
has been normalized successfully.

### not_found

The slug is invalid or no matching visible product
was returned by the WooCommerce product query.

### unavailable

The upstream request or product normalization failed.

## 9. Architecture

ProductCard
    -> Internal product URL
    -> Dynamic Product Route
    -> Product Slug Validation
    -> getProductDetails()
    -> Existing WooCommerce getProducts()
    -> Zod-Validated Product Data
    -> Product Details Normalization
    -> Product Details Components

The metadata and rendering layers share the
same request-memoized product service.

## 10. Caching

Existing WooCommerce persistent product caching
remains in use.

Relevant cache tag:

- CACHE_TAGS.PRODUCTS

React request memoization is used for product
details retrieval.

No independent persistent product details cache
has been introduced.

Actual product webhook invalidation requires
runtime verification.

## 11. Product Visibility

The product details query uses:

catalog_visibility=visible

This is a conservative public storefront policy.

Catalog-only and search-only product visibility
requires further compatibility review.

WooCommerce remains responsible for publication
and public Store API access restrictions.

## 12. Product Information

Phase 9.1 supports basic:

- Product title
- Product type
- SKU
- Price
- Price range
- Sale status
- Stock status
- Primary image
- Short description
- Product overview

Advanced pricing and purchase eligibility are
scheduled for subsequent phases.

## 13. Responsive Layout

| Viewport | Layout |
|---|---|
| Below 768px | Stacked product image and summary |
| 768px and above | Two-column product layout |
| 1280px and above | Expanded spacing |

The product image uses a reserved square aspect
ratio to reduce layout movement.

## 14. SEO

The product page reuses the existing centralized
SEO configuration.

Implemented metadata:

- Dynamic title
- Meta description
- Canonical URL
- Robots directive
- Open Graph metadata
- Twitter metadata

BreadcrumbList structured data is implemented.

Product, Offer and AggregateRating structured
data remain scheduled for Phase 9.8.

## 15. Security

- Server-only WooCommerce requests
- Validated product slug
- Rejection of multiple-slug query injection
- Exact product slug matching
- Conservative catalog visibility policy
- Existing Zod response validation
- Safe product image URL handling
- Plain-text product description rendering
- Escaped breadcrumb structured data
- No administrative credentials exposed

## 16. Purchase Controls

Add to Cart and Add to Wishlist controls are
intentionally disabled.

Actual cart and wishlist functionality will
be introduced during Phase 10.

Variable product selection is not enabled
during Phase 9.1.

## 17. Testing Evidence

Implementation instructions and complete
replacement code for new files were provided.

The project owner previously confirmed remediation
of the critical cross-spawn dependency vulnerability.

The final audit output was not independently inspected.

Phase 9.1 compilation, ESLint verification,
production build and runtime behaviour have
not yet been verified.

## 18. Known Limitations

- Full image gallery remains pending.
- Image zoom and lightbox remain pending.
- Advanced price display remains pending.
- Detailed stock and backorder handling remains pending.
- Product variation selection remains pending.
- Rich HTML descriptions remain pending.
- Technical specifications remain pending.
- Reviews and ratings remain pending.
- Related products remain pending.
- Product rich-result structured data remains pending.
- Cart and wishlist remain disabled.
- Existing WooProduct schema compatibility
  requires local TypeScript verification.
- Search-only and catalog-only product access
  requires visibility policy review.
- Password-protected product behaviour requires review.
- Temporary API outage indexing policy requires review.
- Actual streamed not-found HTTP status
  requires production verification.
- Production performance remains unmeasured.

## 19. Dependencies

No additional npm packages are required.

## 20. Verification Checklist

- [ ] Product API returns expected product fields
- [ ] TypeScript verification passes
- [ ] ESLint verification passes
- [ ] Valid product route opens
- [ ] Invalid product shows not-found UI
- [ ] Product name displays correctly
- [ ] Product price displays correctly
- [ ] Product stock information displays
- [ ] Primary image displays
- [ ] Image fallback works
- [ ] ProductCard navigation works
- [ ] Mobile layout works
- [ ] Desktop layout works
- [ ] Product breadcrumb works
- [ ] Canonical URL is correct
- [ ] Breadcrumb JSON-LD is present
- [ ] Purchase controls remain disabled
- [ ] Production build passes
- [ ] Dependency security audit reviewed

## 21. Next Phase

Phase 9.2 — Product Image Gallery and Zoom.