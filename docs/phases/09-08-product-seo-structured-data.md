# Phase 9.8 — Product SEO and Structured Data

## 1. Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Framework: Next.js App Router
- Backend: WooCommerce
- Status: Implementation accepted by the project owner
- Independent inspection of updated local files: Pending

## 2. Objective

Improve product search visibility through consistent
product metadata, indexing controls and structured data.

Reuse validated WooCommerce product information without
introducing additional product API requests.

## 3. Implemented Scope

- Dynamic product title
- Normalized meta description
- Canonical product URL
- Open Graph metadata
- Twitter card metadata
- Environment-aware indexing
- Password-protected product indexing restrictions
- Product JSON-LD
- Simple product Offer
- Variable product AggregateOffer
- AggregateRating
- Product image array
- SKU
- Currency and availability
- Existing BreadcrumbList preservation

## 4. Created Files

- src/lib/seo/product-metadata.ts
- src/lib/seo/product-structured-data.ts
- src/components/seo/ProductJsonLd.tsx

## 5. Modified Files

- src/app/(storefront)/product/[slug]/page.tsx

The Phase 9.8 implementation was provided as complete
copy-paste source files.

The project owner subsequently confirmed that the
implementation was working.

## 6. Metadata Architecture

Validated ProductDetails
    -> buildProductMetadata()
    -> Next.js generateMetadata()
    -> Search metadata and social previews

Unavailable product metadata is handled separately.

The configured SITE_URL remains the canonical origin.

## 7. Indexing Policy

Product indexing requires:

- APP_ENV is production
- ENABLE_SEARCH_INDEXING is enabled
- Product is not password-protected

Development and staging environments must remain
non-indexable.

Unavailable and invalid product responses receive
non-indexing metadata.

Temporary outage indexing behavior requires additional
production review to avoid unwanted deindexing.

## 8. Structured Data Architecture

Validated ProductDetails
    -> Existing pricing utilities
    -> Existing inventory utilities
    -> buildProductJsonLd()
    -> serializeJsonLd()
    -> ProductJsonLd
    -> application/ld+json script

The existing safe JSON-LD serialization utility is reused.

## 9. Product Schema

Supported properties include:

- @context
- @type
- @id
- name
- url
- description
- image
- sku
- offers
- aggregateRating

Optional properties are omitted when verified values
are unavailable.

## 10. Offer Configuration

Simple products use Offer when price, currency and
availability information is valid.

Variable products use AggregateOffer when a valid
minimum and maximum price are available.

Unsupported product types do not receive fabricated
offer data.

Current sale prices are used where applicable.

## 11. Price Handling

WooCommerce prices are represented in minor units.

The existing currency configuration determines decimal
conversion.

Invalid, negative or unsupported monetary values are
excluded from structured data.

Zero-price products remain distinguishable from missing
price data.

## 12. Availability

Supported structured data mappings:

| Internal Status | Schema.org Value |
|---|---|
| in_stock | InStock |
| low_stock | InStock |
| out_of_stock | OutOfStock |
| backorder | BackOrder |

Unavailable inventory states do not receive invented
availability values.

## 13. Rating Handling

AggregateRating requires:

- A valid average rating between 1 and 5
- A positive integer review count

Products without valid reviews omit AggregateRating.

Individual review structured data is not implemented
in this phase.

## 14. Security

- Server-only metadata utilities
- Server-only structured data generation
- Safe JSON-LD serialization
- Validated canonical origin
- Protected product structured data exclusion
- No fabricated product identifiers
- No administrative credentials exposed

## 15. API and Dependencies

No new WooCommerce API endpoints are required.

No additional npm dependencies are introduced.

Existing product, price and inventory data are reused.

## 16. Known Limitations

- ProductGroup and variation-specific merchant listing
  markup are not implemented.
- AggregateOffer does not replace complete variant markup.
- GTIN, MPN and brand markup require verified source data.
- Merchant return and shipping policy markup is deferred.
- Product sitemap integration remains a future task.
- Google rich result display is not guaranteed.
- Production indexing and rich result validation are pending.

## 17. Verification Evidence

The project owner accepted the Phase 9.8 implementation.

Updated local source files and independent command outputs
were not available during the final source review.

The implementation is therefore recorded as user-accepted,
not independently production-verified.

### Regression Checklist

- [ ] Product metadata is correct
- [ ] Canonical URL is correct
- [ ] Open Graph image is correct
- [ ] Twitter metadata is correct
- [ ] Development indexing is disabled
- [ ] Production indexing follows configuration
- [ ] Simple product Offer is correct
- [ ] Variable product AggregateOffer is correct
- [ ] Sale price matches visible price
- [ ] Stock availability matches visible stock
- [ ] AggregateRating matches WooCommerce
- [ ] Protected product schema is omitted
- [ ] BreadcrumbList remains valid
- [ ] Google Rich Results Test reviewed
- [ ] Schema.org validator reviewed

## 18. Next Phase

Phase 9.9 — Product Details Final Integration.
