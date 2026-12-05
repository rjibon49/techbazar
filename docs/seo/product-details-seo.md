# Product details SEO

Use the validated product model for metadata and structured data. Indexing requires production, `ENABLE_SEARCH_INDEXING=true`, and a publicly accessible, non-password-protected product. Invalid/unavailable products receive non-indexing metadata; review temporary outage behavior before launch.

## Metadata and structured data

- Dynamic title, normalized description, canonical `/product/[slug]`, Open Graph and Twitter metadata.
- Product JSON-LD: name, images, SKU and validated price/currency/availability. Simple products use Offer; variable products use AggregateOffer where a valid range exists. AggregateRating is included only when supported by actual ratings. BreadcrumbList reflects visible navigation.
- Server-side safe JSON-LD serialization; no fabricated brand, GTIN, MPN, reviews or merchant policy. Protected products are excluded from Product markup.
- Gallery uses descriptive alt text with product-name fallback, responsive image sizes, reserved layout space and lazy thumbnails; initial primary image has loading priority.

Source: `src/lib/seo/product-metadata.ts`, `src/lib/seo/product-structured-data.ts`, `src/lib/seo/config.ts`, `src/lib/seo/structured-data.ts`, `src/components/seo/ProductJsonLd.tsx`, `src/components/seo/BreadcrumbJsonLd.tsx`, `src/app/(storefront)/product/[slug]/page.tsx`.

## Release verification

Check actual rendered metadata, canonical, HTTP status, image transfer and visible price/stock consistency. Use [Rich Results Test](https://search.google.com/test/rich-results), [Schema Validator](https://validator.schema.org/) and [Search Console](https://search.google.com/search-console/). Valid markup does not guarantee rich results.

Deferred: ProductGroup, variation-specific merchant listing markup, verified identifiers, individual Review markup, merchant return/shipping details and product sitemap integration. See [product QA](../testing/product-details-final-qa.md).
