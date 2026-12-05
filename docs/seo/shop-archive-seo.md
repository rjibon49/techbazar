# TechBazar Shop and Archive SEO Architecture

## 1. Purpose

Document the technical SEO policy for the
TechBazar headless WooCommerce storefront.

## 2. Canonical Domain

Production storefront:

https://techbazar.com.bd

The canonical origin is configured using SITE_URL.

WordPress backend URLs must not be used
automatically as frontend canonical URLs.

## 3. Supported Archive Routes

| Route | Purpose |
|---|---|
| /shop | Main product catalog |
| /product-category/[...slug] | Category archives |
| /product-brand/[slug] | Brand archives |

Product Details routes will be introduced
during Phase 9.

## 4. URL Structure

Preferred generated URLs:

/shop

/shop?page=2

/product-category/arduino

/product-category/arduino?page=2

/product-brand/arduino

/product-brand/arduino?page=2

Brand archive links are generated internally.

Actual category and brand slugs are retrieved
from WooCommerce.

## 5. Supported Query Parameters

| Parameter | Purpose |
|---|---|
| page | Pagination |
| per_page | Product page size |
| sort | Product sorting |
| min_price | Minimum price |
| max_price | Maximum price |
| brand | Brand selection |
| stock | Stock availability |
| on_sale | Sale products |
| attr_pa_* | Product attribute selection |

Price parameters use WooCommerce currency
minor units.

## 6. Canonical URL Rules

### Normal Archive

URL:

https://techbazar.com.bd/shop

Canonical:

https://techbazar.com.bd/shop

Robots:

index, follow

### Normal Pagination

URL:

https://techbazar.com.bd/shop?page=2

Canonical:

https://techbazar.com.bd/shop?page=2

Robots:

index, follow

### Filtered Listing

URL:

https://techbazar.com.bd/shop?stock=instock

Canonical:

https://techbazar.com.bd/shop?stock=instock

Robots:

noindex, follow

### Alternative Sorting

URL:

https://techbazar.com.bd/shop?sort=price_asc

Canonical:

https://techbazar.com.bd/shop?sort=price_asc

Robots:

noindex, follow

### Category Archive

URL:

https://techbazar.com.bd/product-category/arduino

Canonical:

https://techbazar.com.bd/product-category/arduino

Robots:

index, follow

### Brand Archive

URL:

https://techbazar.com.bd/product-brand/arduino

Canonical:

https://techbazar.com.bd/product-brand/arduino

Robots:

index, follow

These examples assume a valid non-empty collection
with default sorting and page size.

## 7. Dynamic Metadata

Metadata is generated using:

src/lib/seo/archive-metadata.ts

Supported metadata:

- Title
- Description
- Canonical URL
- Robots directive
- Open Graph title
- Open Graph description
- Open Graph URL
- Open Graph image, when available
- Twitter card metadata

Category and brand descriptions are retrieved
from WooCommerce.

Descriptions are normalized and shortened
for metadata usage.

## 8. Pagination SEO

Each valid normal paginated archive retains
its own canonical URL.

Page 2 and subsequent pages are not
canonicalized to Page 1.

Pagination links remain crawlable Next.js links.

Pagination URL parameters are validated.

Out-of-range pages require production HTTP
status and indexing verification.

## 9. Filter URL Policy

Filtered and alternatively sorted archive URLs
are not intended for search indexing.

They remain available to customers for
product browsing.

Current policy:

- noindex
- follow
- normalized self-referencing canonical

This policy reduces duplicate indexing risks
but does not by itself eliminate crawler traffic.

Large-scale faceted crawling requires additional
production monitoring and crawl management.

## 10. Breadcrumb Structured Data

Schema type:

BreadcrumbList

Shop hierarchy:

Home > Shop

Category hierarchy:

Home > Shop > Parent Category > Category

Brand hierarchy:

Home > Shop > Brand

Implementation files:

- src/lib/seo/structured-data.ts
- src/components/seo/BreadcrumbJsonLd.tsx

Structured data must match visible breadcrumbs.

## 11. Sitemap Policy

Include:

- Homepage
- Main Shop
- Valid indexable categories
- Valid indexable brands
- Valid indexable product pages, after Phase 9

Exclude:

- Filtered listings
- Alternative sorting URLs
- Internal search results
- Cart
- Checkout
- Customer dashboard
- Development test routes
- API endpoints
- Invalid archives

Sitemap generation is scheduled for a
subsequent integration milestone.

## 12. Robots.txt Policy

Do not block filtered URLs indiscriminately
while relying on their noindex directives.

Search engines must be able to retrieve
the page to observe its noindex directive.

Final production robots.txt rules must be
reviewed alongside crawl statistics.

## 13. Error Handling

Invalid archives should return a not-found
experience and remain excluded from indexing.

Streaming may affect the HTTP status code.

Temporary upstream service failures must not
be confused with permanently removed content.

Production outage behavior and HTTP status
handling require further verification.

## 14. Security

- Trusted canonical origin
- Safe internal URL validation
- No credential exposure in metadata
- Plain-text taxonomy descriptions
- Escaped JSON-LD serialization
- Validated product filter parameters
- Fixed category and brand scope

## 15. Verification Matrix

| Item | Status |
|---|---|
| Shop canonical | Pending |
| Category canonical | Pending |
| Brand canonical | Pending |
| Pagination canonical | Pending |
| Filter noindex | Pending |
| Sorting noindex | Pending |
| Empty collection noindex | Pending |
| Dynamic titles | Pending |
| Meta descriptions | Pending |
| Open Graph metadata | Pending |
| Breadcrumb JSON-LD | Pending |
| Invalid archive HTTP status | Pending |
| Production sitemap | Pending |
| Production robots.txt | Pending |
| Google Search Console validation | Pending |

## 16. Future SEO Development

- Product structured data
- Product Offer structured data
- Product review structured data
- Product canonical URLs
- Product image SEO
- Product availability metadata
- Dynamic XML sitemaps
- Product migration redirect mapping
- Core Web Vitals monitoring
- Search Console integration
- Merchant Center integration
- Structured data validation