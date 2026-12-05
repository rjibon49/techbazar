# TechBazar Product Details SEO

## 1. Current Implementation

Phase 9.1 — Product Details Foundation.

## 2. Canonical Product Route

/product/[slug]

Example:

https://techbazar.com.bd/product/arduino-uno-r3

Canonical URLs use the configured SITE_URL.

Product links are generated from validated
WooCommerce product slugs.

## 3. Dynamic Metadata

The Product Details route generates:

- Product title
- Meta description
- Canonical URL
- Robots directive
- Open Graph title
- Open Graph description
- Open Graph image
- Twitter card metadata

Descriptions use normalized product text.

## 4. Indexing Policy

Valid publicly visible product pages:

index, follow

Invalid product pages:

noindex, follow

Temporarily unavailable product responses:

Current implementation uses noindex.

Temporary outage indexing policy must be reviewed
before production deployment to avoid deindexing
otherwise valid product pages.

## 5. Breadcrumb Structured Data

Schema type:

BreadcrumbList

Current hierarchy:

Home > Shop > Product

Structured data matches visible breadcrumbs.

Primary category breadcrumb integration remains
a future SEO enhancement.

## 6. Product Images

Product images use existing image URL validation.

Alternative text is retrieved from WooCommerce.

Product name is used as a fallback alternative text.

The primary image uses a reserved aspect ratio.

## 7. Future Product Structured Data

Scheduled for Phase 9.8:

- Product
- Offer
- AggregateOffer, where applicable
- AggregateRating, where supported
- Review, where supported
- SKU
- Brand
- Currency
- Availability
- Product images
- Product canonical URL

Only verified product data should be included.

## 8. Sitemap

Product sitemap generation remains pending.

Only valid, publicly indexable product URLs
should be included.

## 9. Verification

| SEO Item | Status |
|---|---|
| Dynamic title | Pending |
| Meta description | Pending |
| Canonical URL | Pending |
| Open Graph metadata | Pending |
| Breadcrumb JSON-LD | Pending |
| Product image alt text | Pending |
| Invalid product noindex | Pending |
| Actual HTTP status | Pending |
| Product structured data | Future phase |
| Product sitemap | Future integration |

## Phase 9.2 — Product Image Gallery SEO

### Product Gallery

The Product Details Page supports multiple
WooCommerce product images.

Gallery images use normalized alternative text.

The product name is used when the original
alternative text is missing.

### Primary Image

The initial primary image uses eager loading
and high fetch priority.

A square gallery stage reserves image space
to reduce layout movement.

### Responsive Image Sizes

The main gallery supplies responsive sizes
through the existing Next.js Image component.

Thumbnail images are lazy-loaded.

The fullscreen lightbox loads its selected
image when opened.

### Image Security

Existing remote image URL validation is preserved.

Invalid image URLs are rejected.

Broken images display a fallback.

### Image Optimization

Separate WooCommerce thumbnail URLs are not
currently retained by ProductDetailsImage.

Optimized Next.js image renditions may reduce
thumbnail transfer sizes.

Unoptimized WordPress CDN images may use the
original source resource.

Actual image transfer sizes must be measured.

### Recommended Image Metadata

Product images should have descriptive
alternative text corresponding to their
actual visual content.

Avoid repetitive keyword stuffing.

### Structured Data

Product image arrays will be included in
Product structured data during Phase 9.8.

No unsupported Product or Offer structured
data is introduced in Phase 9.2.

### Verification

- [ ] Image alternative text verified
- [ ] Primary image loading verified
- [ ] Thumbnail loading verified
- [ ] Responsive image sizes verified
- [ ] Image layout stability measured
- [ ] Image network payload reviewed
- [ ] Existing canonical metadata preserved
- [ ] Existing Open Graph image preserved

Status: Runtime verification pending.

## Phase 9.3 — Product Pricing and Availability SEO

### Visible Product Information

The Product Details Page displays validated:

- Current price
- Regular price
- Sale savings
- Currency
- Product price range
- Stock availability
- SKU
- Existing rating summary

### Currency Handling

WooCommerce minor-unit amounts are converted
using the supplied currency configuration.

Zero-price products and missing prices are
handled as separate conditions.

### Availability

Product availability follows the normalized
WooCommerce inventory model.

Supported states include in-stock, low-stock,
out-of-stock, backorder and unavailable.

### Structured Data Policy

Product and Offer structured data are not
introduced during Phase 9.3.

Variation-specific pricing and availability
must be completed before comprehensive
Offer and AggregateOffer markup is generated.

### Metadata

Existing product canonical URLs, titles,
descriptions and Open Graph metadata
remain unchanged.

### Verification

- [ ] Visible product price matches WooCommerce
- [ ] Currency matches WooCommerce
- [ ] Sale information is accurate
- [ ] Availability matches WooCommerce
- [ ] SKU is accurate
- [ ] Existing canonical URL preserved

Status: Runtime verification pending.

---

## Phase 9.8 — Product SEO and Structured Data

### Current Implementation

The Product Details SEO implementation now includes
product-specific metadata and Product JSON-LD.

The project owner has accepted the implementation.

### Relevant Source Files

- src/lib/seo/product-metadata.ts
- src/lib/seo/product-structured-data.ts
- src/lib/seo/config.ts
- src/lib/seo/structured-data.ts
- src/components/seo/ProductJsonLd.tsx
- src/components/seo/BreadcrumbJsonLd.tsx
- src/app/(storefront)/product/[slug]/page.tsx

### Metadata

- Dynamic product title
- Normalized meta description
- Canonical product URL
- Open Graph metadata
- Twitter card metadata
- Environment-aware indexing

### Indexing Policy

Indexing requires a production environment,
ENABLE_SEARCH_INDEXING enabled and a product that
is not password-protected.

Development and staging environments remain non-indexable.

Invalid and unavailable product responses receive
non-indexing metadata.

Temporary outage behavior requires production review.

### Structured Data

Supported schema types:

- Product
- Offer
- AggregateOffer
- AggregateRating
- BreadcrumbList

Simple products use validated current price and availability.

Variable products use validated price ranges.

Structured data must match visible product information.

Unverified product identifiers, brands, ratings and
merchant policies must not be fabricated.

### Security

Product JSON-LD is generated on the server.

The existing safe serialization utility is reused.

Password-protected products are excluded from Product
structured data generation.

### Deferred SEO Features

- ProductGroup
- Full variation-specific merchant listing markup
- Verified brand, GTIN and MPN integration
- Individual Review structured data
- Merchant return policy
- Merchant shipping details
- Product sitemap generation
- Production Search Console monitoring

These features remain part of future SEO work.

---

## Phase 9.9 — Final Product SEO Integration

### Verification Status

| SEO Item | Implementation Status |
|---|---|
| Dynamic title | Implemented |
| Meta description | Implemented |
| Canonical URL | Implemented |
| Open Graph metadata | Implemented |
| Twitter metadata | Implemented |
| BreadcrumbList | Implemented |
| Product JSON-LD | User accepted |
| Offer | User accepted |
| AggregateOffer | User accepted |
| AggregateRating | User accepted |
| Environment indexing | User accepted |
| Google Rich Results validation | Pending |
| Production indexing validation | Pending |
| Product sitemap | Deferred |

### Validation Tools

- https://search.google.com/test/rich-results
- https://validator.schema.org/
- https://search.google.com/search-console/

### Production Requirements

Verify canonical URLs, indexing configuration, visible
prices, stock availability and customer rating consistency.

Monitor product indexing and structured data warnings
after production deployment.

Rich result appearance is not guaranteed by valid markup.

### Final Status

Phase 9 SEO implementation has been accepted by the
project owner.

Independent production verification remains outstanding.

Further site-wide SEO improvements are scheduled for
Phase 14.
