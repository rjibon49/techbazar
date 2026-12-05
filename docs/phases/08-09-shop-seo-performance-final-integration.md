# Phase 8.9 — Shop SEO, Performance, Security and Final Integration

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
- Status: Implementation provided — final verification pending

## 1. Objective

Finalize the Shop module through centralized SEO
metadata, canonical URL management, structured data,
server-side filter validation, request memoization,
and shared archive integration.

## 2. Supported Routes

- /shop
- /product-category/[...slug]
- /product-brand/[slug]

All supported routes reuse the existing shared
product listing and filter architecture.

## 3. Implemented SEO Features

- Dynamic archive metadata
- Dynamic page titles
- Dynamic meta descriptions
- Pagination-aware titles
- Absolute canonical URLs
- Filter URL indexing policy
- Sorting URL indexing policy
- Page-size indexing policy
- Empty collection indexing policy
- Open Graph metadata
- Twitter card metadata
- BreadcrumbList structured data
- Invalid archive metadata fallback
- Internal brand archive URL normalization

## 4. Created Files

### SEO Services

- src/lib/seo/config.ts
- src/lib/seo/archive-metadata.ts
- src/lib/seo/structured-data.ts

### SEO Components

- src/components/seo/BreadcrumbJsonLd.tsx

### Shop Services

- src/lib/shop/request-data.ts
- src/lib/shop/filters/validate.ts

### Documentation

- docs/testing/shop-final-qa.md
- docs/performance/shop-baseline.md
- docs/seo/shop-archive-seo.md
- docs/phases/08-09-shop-seo-performance-final-integration.md

## 5. Modified Files

- src/lib/shop/filters/service.ts
- src/lib/homepage/brands.ts
- src/components/shop/ShopProductListing.tsx
- src/app/(storefront)/shop/page.tsx
- src/app/(storefront)/product-category/[...slug]/page.tsx
- src/app/(storefront)/product-brand/[slug]/page.tsx

## 6. Environment Configuration

SITE_URL defines the canonical frontend origin.

Production configuration:

SITE_URL=https://techbazar.com.bd

The frontend canonical origin is managed separately
from the WordPress backend URL.

Environment files containing credentials must not
be committed to source control.

## 7. Canonical URL Policy

Normal archive pages use normalized self-referencing
canonical URLs.

Normal paginated pages retain their page number.

Filtered and alternatively sorted pages use
normalized self-referencing canonical URLs and
a noindex, follow directive.

Default pagination and sorting parameters are
omitted from generated URLs where appropriate.

Incoming URL redirects remain a separate concern.

## 8. Indexing Policy

| Page Type | Robots Policy |
|---|---|
| Normal Shop | index, follow |
| Normal Category | index, follow |
| Normal Brand | index, follow |
| Normal Pagination | index, follow |
| Filtered Listing | noindex, follow |
| Alternative Sorting | noindex, follow |
| Alternative Page Size | noindex, follow |
| Empty Collection | noindex, follow |
| Out-of-Range Collection | noindex, follow |
| Unavailable Collection | noindex, follow |
| Invalid Archive | noindex |

The index directive represents eligibility
for indexing, not an indexing guarantee.

Temporary API failure handling requires further
production review to avoid unnecessary deindexing.

## 9. Structured Data

BreadcrumbList JSON-LD is generated for:

- Shop
- Category archives
- Brand archives

Structured data follows the visible navigation
hierarchy.

HTML-sensitive characters are escaped during
JSON-LD serialization.

Product and Offer structured data will be
introduced with the Product Details module.

## 10. Query Validation

The following validations remain active:

- Maximum page number
- Allowed page sizes
- Allowed sorting values
- Positive brand IDs
- Valid stock statuses
- Safe integer price values
- Attribute taxonomy syntax
- Supported attribute membership
- Supported attribute term membership

Attribute membership validation is limited
to the storefront-exposed attribute catalog.

## 11. Fixed Archive Scope

Category archives enforce the resolved
WooCommerce category ID.

Brand archives enforce the resolved
WooCommerce brand ID.

Conflicting brand parameters are removed
from fixed brand archive queries.

The same validated query is used for:

- SEO metadata
- Product listing
- Desktop sidebar
- Mobile filter drawer
- Pagination
- Active filter chips

## 12. Request Memoization

The following shared services are introduced
or updated:

- getShopRequestProducts()
- getValidatedShopQuery()
- getCollectionAwareFilters()

Normalized query strings and archive identifiers
are used as stable request memoization keys.

Sorting and pagination are excluded from
collection-filter memoization keys when they
do not affect aggregate filter data.

Existing Next.js persistent caching remains active.

## 13. Collection Filter Service Corrections

The previous integration contained duplicate
getCollectionAwareFilters declarations.

The internal implementation is now named:

retrieveCollectionAwareFilters()

The public exported function remains:

getCollectionAwareFilters()

The public wrapper delegates to the request-
memoized internal collection service.

Fixed brand archives no longer retrieve
alternative native brand options unnecessarily.

Baseline price ranges and dynamic stock and
attribute counts remain supported.

## 14. Brand Archive Corrections

The previous Brand Archive implementation
validated metadata queries but retained a
separate unvalidated page-content query.

A shared resolveBrandQuery() function is now
used by both generateMetadata() and
BrandPageContent().

This preserves consistent product queries,
filter state, canonical URLs and metadata.

A dedicated brand page loading skeleton has
also been provided.

## 15. Homepage Brand Navigation

Homepage brand links use internal storefront URLs:

/product-brand/[slug]

Brand IDs, slugs and product counts are validated.

Duplicate brand IDs and slugs are excluded.

Percent-encoded slugs are normalized before
generating internal archive URLs.

Existing brand images and responsive components
remain supported.

## 16. Security

- Server-only upstream API requests
- Validated archive identifiers
- Allowlisted sorting options
- Bounded pagination
- Bounded filter parameters
- Supported attribute membership validation
- Fixed archive scope enforcement
- Safe canonical origin validation
- Safe JSON-LD serialization
- Existing Zod response validation
- No additional public proxy endpoint
- No administrative credentials exposed

## 17. Performance

Implemented optimizations:

- Product request memoization
- Validated query memoization
- Collection filter memoization
- Existing persistent WooCommerce caching
- Bounded attribute discovery
- Bounded product page sizes
- Removal of unnecessary brand list retrieval
  within fixed brand archives

Performance improvements have not yet been
quantified through production benchmarks.

## 18. Responsive Behaviour

- Desktop product columns: 3
- Tablet product columns: 3
- Mobile product columns: 2
- Desktop sidebar breakpoint: 1024px
- Mobile filter drawer maximum width: 360px

Homepage responsive columns remain unchanged.

## 19. Testing Evidence

The project owner supplied the current
Brand Archive Page and Shop Filter Service
source code after encountering integration errors.

Static source inspection identified:

- Duplicate collection filter function declarations
- Missing internal collection retrieval function
- Inconsistent metadata and page-content validation

Complete replacement implementations were
provided for both affected files.

Final TypeScript, ESLint, production build,
SEO output and runtime verification are pending.

## 20. Known Limitations

- Complete sitemap generation remains pending.
- Existing robots.txt requires production review.
- Incoming duplicate URL redirects remain pending.
- Streamed not-found HTTP status requires verification.
- Temporary upstream outage indexing requires review.
- Attribute validation is limited to exposed metadata.
- Duplicate desktop and mobile rendering remains possible.
- Cache resource usage and cardinality are unmeasured.
- Production Core Web Vitals are unmeasured.
- Product Details routes remain pending.

## 21. Dependencies

No additional npm packages are required.

## 22. Final Verification

Run:

npx tsc --noEmit

npx eslint .

npm run build

npm audit

Record actual results in:

docs/testing/shop-final-qa.md

Record performance measurements in:

docs/performance/shop-baseline.md

## 23. Next Phase

Phase 9.1 — Product Details Foundation
and Dynamic Routing.

### ESLint Verification — December 3, 2026

Initial ESLint verification returned:

- Errors: 0
- Warnings: 3
- Automatically fixable warnings: 1

Affected files:

- src/components/homepage/HomepageSectionBoundary.tsx
- src/components/homepage/banners/BannerImage.tsx

Identified issues:

- Unused Error Boundary method parameters
- Unnecessary ESLint suppression directive

Corrective instructions were provided.

Final verification:

- ESLint recheck: Pending
- TypeScript verification: Pending
- Production build: Pending
- Dependency security audit: Pending

### Dependency Security Audit — December 3, 2026

The npm audit identified one critical vulnerability.

- Package: cross-spawn
- Reported affected versions: 7.0.0–7.0.6
- Severity: Critical
- CVSS Score: 9.2
- CVE: CVE-2026-137199
- Advisory: GHSA-ghv9-86vm-4v8m
- Vulnerability: Windows Command Injection
- Patched version for 7.x: 7.1.0

Official advisory:
https://github.com/advisories/GHSA-ghv9-86vm-4v8m

#### Remediation

Recommended command:

npm audit fix

Forced dependency upgrades are avoided to
minimize breaking changes.

#### Verification

- [ ] Dependency tree inspected
- [ ] Security patch installed
- [ ] npm audit reports zero vulnerabilities
- [ ] TypeScript verification passed
- [ ] ESLint verification passed
- [ ] Production build passed
- [ ] Package lockfile changes reviewed

Status: Remediation and verification pending.