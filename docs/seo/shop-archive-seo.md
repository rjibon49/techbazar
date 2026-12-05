# Shop and archive SEO

Canonical storefront origin: `NEXT_PUBLIC_SITE_URL` (SITE_URL in SEO configuration), production `https://techbazar.com.bd`. Do not derive canonical URLs from the CMS origin.

| Route / condition | Canonical | Robots policy in index-enabled production |
|---|---|---|
| Valid `/shop`, category or brand archive | Normalized self | index, follow |
| Normal valid pagination | Self, including page number | index, follow |
| Filters, alternate sorting or non-default page size | Normalized self | noindex, follow |
| Empty, invalid or unavailable collections | Unavailable/normalized metadata as appropriate | noindex |
| Development/staging | Environment policy | noindex |

Metadata: title, description, canonical, Open Graph and Twitter cards. Use `src/lib/seo/archive-metadata.ts`, `src/lib/seo/config.ts`, `src/lib/seo/structured-data.ts` and `src/components/seo/BreadcrumbJsonLd.tsx`. BreadcrumbList matches visible Shop/category hierarchy or Shop/brand. Pagination links are crawlable. Page 2 must not canonicalize to page 1.

Query parameters and validation are documented in [API reference](../api-reference.md). Filter noindex does not eliminate crawl traffic; monitor faceted crawling and actual HTTP statuses for invalid/out-of-range or unavailable archives.

Future sitemap: include homepage, shop and valid indexable categories, brands and products; exclude filtered/sorted listings, internal search, cart, wishlist, checkout, dashboard, test routes and APIs. Sitemap integration and production Search Console monitoring remain pending.

Verification: [Shop QA](../testing/shop-final-qa.md).
