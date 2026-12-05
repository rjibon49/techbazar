# API reference

Backend base: `https://techbazar.com.bd/wp-json/`. Public reads only unless specified.

| Route | Response / purpose |
|---|---|
| `wc/store/v1/products` | Product array; page, per_page, search, slug, category, include, featured, on_sale, catalog_visibility, order, orderby |
| `wc/store/v1/products/{id}` | Product object |
| `wc/store/v1/products/categories` | Category array; parent, hide_empty, page, per_page |
| `wc/v3/products` | Authenticated read-only catalog; server Basic auth |
| `techbazar/v1/health` | status, service |
| `techbazar/v1/settings` | branding, contact, social, announcement |
| `techbazar/v1/menus` | seven menu location arrays |
| `techbazar/v1/menus/{location}` | location, items (nested children) |
| `techbazar/v1/banners` | count, items; optional position and category_id |
| `techbazar/v1/homepage` | schema_version, count, sections; query and columns |
| `techbazar/v1/footer` | schema_version, enabled, branding, appearance, columns, contact, social, newsletter, trust_badges, payment_methods, copyright |

Pagination uses X-WP-Total and X-WP-TotalPages. Product prices are minor-unit strings. Public catalog GET requests use no credentials.

## Next.js endpoints
- GET `/api/health`: liveness
- GET `/api/health/woocommerce`: development-only live connectivity
- GET `/api/health/connector`: development-only connectivity plus schema validation
- POST `/api/revalidate`: authenticated HMAC webhook; JSON fields event, source (`techbazar-headless-connector`), optional object_id. Headers X-TBHC-Signature, X-TBHC-Timestamp, X-TBHC-Event-ID. Never expose the secret.

Events: product.updated, product.deleted, stock.updated, category.updated, brand.updated, settings.updated, menus.updated, banners.updated, homepage.updated, footer.updated, cache.purge_all.

### Product Search API

GET /api/search?q={query}

Purpose:
Returns lightweight product and category suggestions.

Authentication:
Public.

Validation:
Minimum 2 characters and maximum 120 characters.

Rate Limiting:
Initial process-wide limit of 120 requests per minute.

Response Status:

- 200: Successful search
- 400: Invalid search query
- 429: Rate limit exceeded
- 503: Search temporarily unavailable

Caching:
No-store.

Production Note:
Distributed rate limiting and reverse proxy protection
must be implemented before production deployment.


## Shop Page — Phase 8.1

### Public Frontend Route

GET /shop

### Upstream Dependencies

GET /wp-json/wc/store/v1/products

Default parameters:

- page: 1
- per_page: 24
- orderby: date
- order: desc
- catalog_visibility: catalog

GET /wp-json/wc/store/v1/products/categories

Default parameters:

- page: 1
- per_page: 30
- parent: 0
- hide_empty: true

### Data Services

- getShopProducts()
- getShopCategories()

### Security

Upstream requests use the existing server-only
WooCommerce client and response validation.

No additional public proxy endpoint is introduced.

### Limitations

Pagination, sorting, category archives,
brand archives and advanced filters are
implemented in subsequent Phase 8 milestones.

## Category Archives — Phase 8.3

### Public Frontend Route

GET /product-category/[...slug]

### Supported Routes

/product-category/arduino
/product-category/electrical
/product-category/arduino/boards

### Pagination Parameters

- page: Integer between 1 and 500
- per_page: 12, 24, 36, 48

### Upstream API Dependencies

GET /wp-json/wc/store/v1/products/categories

GET /wp-json/wc/store/v1/products

### Category Product Query

- category: Resolved WooCommerce category ID
- page: Validated page number
- per_page: Validated page size
- orderby: date
- order: desc
- catalog_visibility: catalog

### Data Services

- getCategoryArchive(path)
- getCategoryAncestors(category, categories)
- buildCategoryPath(category, categories)
- getShopProducts(query, scope)

### Category Archive Statuses

- ready
- not_found
- unavailable

### Security

Category route segments are validated.

Category descriptions are rendered as plain text.

Product retrieval remains server-side.

Category hierarchy traversal is bounded.

No administrative credentials are exposed.

### Limitations

Advanced category filters remain pending.

Canonical URL handling remains pending.

The shared category catalog currently supports
a maximum of 1000 category records.

Actual HTTP status behavior for streamed
not-found pages requires production verification.


## Advanced Product Filter Data — Phase 8.4

### Upstream Endpoint

GET /wp-json/wc/store/v1/products/collection-data

### Supported Parameters

- category
- catalog_visibility
- calculate_price_range
- calculate_stock_status_counts
- calculate_taxonomy_counts

### Example Request

GET /wp-json/wc/store/v1/products/collection-data?calculate_price_range=true&calculate_stock_status_counts=true&calculate_taxonomy_counts=product_brand

### Additional Dependencies

GET /wp-json/wc/store/v1/products/brands

GET /wp-json/wc/store/v1/products/categories

### Server Services

- getProductCollectionData(query)
- getShopFilterData(scope)

### Filter Data

- Currency-aware price range
- Available brand options
- Category-scoped brand counts
- Stock status counts

### Supported Result Statuses

- ready
- partial
- unavailable

### Caching

Existing product, category and brand
cache tags are reused.

### Security

- Server-only API requests
- Validated category scope
- Zod response validation
- Restricted collection query parameters
- Safe currency conversion
- No new public proxy endpoint

### Limitations

Product filtering controls are not active
until Phase 8.5.

Brand retrieval is currently limited
to the first 100 non-empty native brands.

Attribute-specific filtering remains pending.

Native brand taxonomy compatibility
requires runtime verification.

## Functional Product Filters — Phase 8.5

### Frontend Routes

GET /shop

GET /product-category/[...slug]

### Supported Filter Parameters

| Parameter | Description |
|---|---|
| min_price | Minimum price in currency minor units |
| max_price | Maximum price in currency minor units |
| brand | Comma-separated brand IDs |
| stock | Comma-separated stock statuses |
| on_sale | Sale filter enabled using 1 |
| attr_pa_* | Selected attribute term ID |
| page | Current page number |
| per_page | Products per page |

### Example URLs

/shop?stock=instock

/shop?brand=12,25&on_sale=1

/shop?min_price=50000&max_price=1000000

/shop?attr_pa_voltage=45

### Upstream Dependencies

GET /wp-json/wc/store/v1/products

GET /wp-json/wc/store/v1/products/attributes

GET /wp-json/wc/store/v1/products/attributes/:id/terms

### Services

- getProducts()
- getProductAttributes()
- getProductAttributeTerms()
- getShopAttributeGroups()
- getShopProducts()
- parseShopFilters()
- appendShopFilters()

### Validation

- Maximum 20 selected brand IDs
- Maximum 12 selected attribute groups
- Validated stock status values
- Safe integer minor-unit prices
- Maximum allowed minor-unit price enforced
- Restricted global attribute taxonomy syntax

### Behaviour

Applying filters resets pagination to page 1.

Page navigation preserves selected filters.

Page size changes preserve selected filters
and reset pagination to page 1.

Category archive scope remains intact.

### Limitations

Attribute options are global catalog options.

Category-specific and active-filter-dependent
attribute counts are not yet implemented.

One selected term per attribute is supported.

Advanced sorting and active filter chips
are scheduled for Phase 8.6.

Mobile filter drawer remains pending.

## Advanced Sorting and Filter Refinement — Phase 8.6

### Supported Sorting Values

- latest
- oldest
- price_asc
- price_desc
- popularity
- rating
- name_asc
- name_desc

### Example URLs

/shop?sort=price_asc

/shop?brand=12&sort=price_desc

/shop?page=2&stock=instock&sort=rating

/product-category/arduino?sort=name_asc

### Behaviour

Sorting changes reset pagination to page 1.

Existing product filters and page size
remain active.

Individual active filters can be removed.

Clearing filters preserves sorting,
page size and archive scope.

### Dynamic Collection Data

The Collection Data API accepts the
active product filter parameters.

Additional supported aggregate data:

- Brand counts
- Stock status counts
- Attribute term counts

Baseline price range remains available
for price filter editing.

### Services

- normalizeShopSort()
- getShopSortParameters()
- buildShopFilterChips()
- getCollectionAwareFilters()
- getProductCollectionData()

### Security

Sorting values are allowlisted.

Attribute taxonomies use restricted syntax.

Collection requests are bounded.

Existing server-only request handling
and response validation remain in use.

### Limitations

Facet counts follow WooCommerce semantics.

Unknown taxonomy and term membership
validation requires further refinement.

Canonical URL policy remains pending.

Mobile filter drawer remains pending.

## Mobile Product Filters — Phase 8.7

### Supported Routes

/shop

/product-category/[...slug]

### API Dependencies

The mobile filter drawer reuses existing product,
category, brand, attribute and collection services.

No additional public API endpoint is introduced.

### URL State

Mobile filtering uses the same normalized ShopQuery
as desktop filtering.

Applying filters preserves:

- Current archive scope
- Sorting
- Page size

Pagination resets to page 1.

### Interaction Behaviour

- Apply Filters commits the selected values.
- Reset All removes active filters.
- Closing the drawer without applying discards
  uncommitted selections.
- Category navigation closes the drawer.
- Desktop breakpoint transitions close the drawer.

### Security

Existing server-side query validation,
upstream request handling and caching remain in use.

## Brand Archives — Phase 8.8

### Public Route

GET /product-brand/[slug]

### Upstream Dependencies

GET /wp-json/wc/store/v1/products/brands/:slug

GET /wp-json/wc/store/v1/products

GET /wp-json/wc/store/v1/products/collection-data

### Example URLs

/product-brand/arduino

/product-brand/arduino?page=2

/product-brand/arduino?sort=price_asc

/product-brand/arduino?stock=instock

### Data Services

- getBrandArchive()
- getShopProducts(query, scope)
- getShopFilterData(scope)
- getCollectionAwareFilters(scope, filters)

### Brand Archive Scope

The resolved brand ID is enforced as the
fixed product collection scope.

Conflicting brand selection parameters
cannot override the archive brand.

Price, stock, sale and attribute filters
remain supported.

### Security

- Validated brand route segments
- Server-only WooCommerce requests
- Zod response validation
- Safe brand image handling
- Plain-text brand descriptions
- Fixed brand scope enforcement
- Existing pagination and filter validation

### Limitations

Native WooCommerce Brands API support is required.

Brand and category intersection navigation
is not implemented.

Hierarchical brand archive paths are not
implemented.

Canonical URL policy remains pending.

## Phase 8.9 — Validated Archive Requests and SEO

### Public Frontend Routes

GET /shop

GET /product-category/[...slug]

GET /product-brand/[slug]

### Shared Request Services

getShopRequestProducts(query, scope)

getValidatedShopQuery(query)

getShopFilterData(scope)

getCollectionAwareFilters(scope, filters)

### Internal Collection Service

retrieveCollectionAwareFilters(scope, filters)

The internal service performs collection-aware
filter calculations.

The public wrapper provides normalized,
request-memoized data retrieval.

### Archive Scope

Supported scope properties:

- categoryId
- brandId

Archive scope is resolved server-side.

A fixed brand ID cannot be overridden by
a user-selected brand filter.

### Query Validation

The validation layer handles supported:

- Pagination
- Page size
- Sorting
- Price limits
- Brand identifiers
- Stock statuses
- Sale status
- Attribute taxonomy membership
- Attribute term membership

### Metadata Services

- buildArchiveMetadata()
- buildUnavailableArchiveMetadata()
- isArchiveIndexable()
- absoluteSiteUrl()
- buildBreadcrumbJsonLd()
- serializeJsonLd()

### Caching

Existing persistent WooCommerce caches
remain active.

Request-level memoization is used for:

- Product listing retrieval
- Validated archive queries
- Collection-aware filter retrieval

### Public API Changes

No new public API endpoints are introduced.

### Known Limitations

Production performance metrics are pending.

Complete sitemap and robots.txt integration
remain pending.

HTTP status behavior for streamed invalid
archives requires verification.

## Phase 9.1 — Product Details Foundation

### Public Frontend Route

GET /product/[slug]

### Route Parameters

- slug: Validated WooCommerce product slug

### Upstream Endpoint

GET /wp-json/wc/store/v1/products

### Upstream Parameters

- slug
- page=1
- per_page=1
- catalog_visibility=visible

### Data Service

getProductDetails(slug)

### Supported Result Statuses

- ready
- not_found
- unavailable

### Normalized Product Details

- id
- name
- slug
- href
- type
- sku
- shortDescription
- description
- images
- isInStock
- isOnSale
- isPurchasable
- priceLabel
- product

### Caching

Existing WooCommerce persistent product cache
and React request memoization are reused.

### Security

Product route parameters are validated.

Product descriptions are rendered as plain text.

Exact returned product slug matching is enforced.

No public administrative endpoint is introduced.

### Limitations

Advanced variations, reviews, product attributes,
cart functionality and rich product structured data
remain scheduled for subsequent phases.

## Phase 9.2 — Product Image Gallery

### Public Frontend Route

GET /product/[slug]

### Existing Upstream Endpoint

GET /wp-json/wc/store/v1/products

### Required Product Image Data

The existing WooCommerce product response
provides an images array.

Required normalized image properties:

- id
- src
- alt

### Gallery Data Source

ProductDetails.images

### Gallery Utilities

- normalizeGalleryImages()
- normalizeGalleryIndex()
- getPreviousGalleryIndex()
- getNextGalleryIndex()
- calculateZoomPosition()

### Gallery Limits

Maximum normalized gallery images: 50

Default zoom scale: 2

Swipe threshold: 50 pixels

### API Changes

No additional public or upstream API endpoint
is introduced.

Gallery interaction does not trigger new
WooCommerce product API requests.

### Limitations

Separate thumbnail source URLs and variation-
specific image synchronization remain pending.

## Phase 9.3 — Product Pricing, Inventory and Quantity

### Public Frontend Route

GET /product/[slug]

### Upstream API

Existing WooCommerce Store API product endpoint.

### Product Pricing Data

- prices.price
- prices.regular_price
- prices.sale_price
- prices.currency_code
- prices.currency_minor_unit
- prices.price_range
- on_sale

### Inventory Data

- is_in_stock
- is_purchasable
- is_on_backorder
- low_stock_remaining
- sold_individually

### Quantity Data

- add_to_cart.minimum
- add_to_cart.maximum
- add_to_cart.multiple_of

### Services and Utilities

- parseMinorPrice()
- formatProductAmount()
- calculateProductDiscount()
- getProductPricing()
- getProductInventory()
- getProductQuantityLimits()
- normalizeProductQuantity()
- calculateProductSubtotal()

### API Changes

No new public or upstream API endpoint is introduced.

Quantity selection and estimated subtotal calculations
are handled without additional product API requests.

### Security

Client-side quantity and subtotal values are
not authoritative purchase values.

Final purchase validation will be performed
by WooCommerce Cart and Checkout APIs.

### Limitations

Variable product selection and actual cart
mutation remain outside Phase 9.3.