# Architecture

Next.js App Router + TypeScript + Tailwind CSS v4 → server-only clients → WordPress custom REST API and WooCommerce Store/REST APIs → existing WordPress database. WordPress remains the source of truth for catalog, stock, orders and configuration. Current plugin target v1.5.0. No new frontend database established. Public backend currently uses main domain; before cutover establish separate CMS origin to prevent frontend API loops and preserve existing URLs.

## Directory conventions
- `src/app/`: routes, diagnostic pages and API handlers
- `src/components/`: reusable UI, product, layout and providers
- `src/lib/woocommerce/`: validated catalog services
- `src/lib/wordpress/`: connector services
- `src/lib/cache/`, `src/lib/security/`: invalidation and verification
- `src/config/`, `src/types/`: configuration and types
- `wordpress-plugin/techbazar-headless-connector/`: PHP plugin source; includes, admin, assets
- `scripts/`: local webhook test
- `docs/`: engineering documentation

## Environment
`APP_ENV`, `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_SITE_URL`, `WORDPRESS_URL`, `WOOCOMMERCE_CONSUMER_KEY`, `WOOCOMMERCE_CONSUMER_SECRET`, `ENABLE_SEARCH_INDEXING`, `TECHBAZAR_WEBHOOK_SECRET`. Store real values only in server environment / ignored `.env.local`. WordPress constants: `TBHC_WEBHOOK_ENABLED`, `TBHC_WEBHOOK_URL`, `TBHC_WEBHOOK_SECRET`. No shared caching for personal data, cart, orders or checkout.

## Cache policy (seconds: stale/revalidate/expire)
Products 60/300/600; categories 300/1800/3600; settings, menus, footer 300/3600/7200; homepage 60/300/600; banners 30/60/120. Footer depends on settings and menu tags. Cache prefix `techbazar:`. Production delivery and distributed replay protection pending.

### Upstream WordPress REST API Cache Policy

The WordPress origin uses LiteSpeed.

During Phase 6.6, stale LiteSpeed REST API responses
caused assigned navigation menus to appear empty.

REST API caching must remain disabled unless a
deliberate and tested upstream invalidation strategy
is introduced.

Recommended URI exclusions:

- ^/wp-json/techbazar/v1/
- ^/wp-json/wc/

Next.js Cache Components and cache tags remain
responsible for controlled storefront data caching.

Cloudflare must not cache customer-specific cart,
checkout, authentication, or account responses.

Static asset and ordinary WordPress page caching
may remain enabled.


## Shared Product Listing Architecture

Shop Route
    -> ShopQuery
    -> ShopProductListing
    -> getShopProducts()

Category Archive Route
    -> Category Path Validation
    -> Shared Category Catalog
    -> Category Metadata and Hierarchy
    -> ShopQuery + Category Scope
    -> ShopProductListing
    -> getShopProducts()

Shared listing components:

- ProductGrid
- ShopToolbar
- ShopPageSizeSelector
- ShopPagination
- ShopEmptyState
- ShopSidebar

Category archives reuse existing product
retrieval, schema validation, caching,
and responsive component infrastructure.

## Shop Filter Architecture

Shop Sidebar
    -> Category Navigation
    -> Independent Filter Suspense Boundary
    -> getShopFilterData()
    -> Product Collection Data API
    -> Native WooCommerce Brands API
    -> Validated ShopFilterData
    -> Reusable Filter Groups

Filter availability data is retrieved
independently of paginated product listings.

Category archive pages pass the resolved
category ID as the collection scope.

Actual URL-based product filtering
is introduced in subsequent phases.

## Functional Product Filter Architecture

ShopFilterForm
    -> Validated filter URL
    -> parseShopQuery()
    -> ShopQuery
    -> getShopProducts(query, scope)
    -> Cached WooCommerce getProducts()
    -> Validated product response
    -> Product Grid and Pagination

The URL represents committed filter state.

Local client state represents unapplied
filter selections.

Price conversion uses WooCommerce currency
minor-unit metadata.

Product filtering is performed upstream,
not against the current paginated result.

## Advanced Shop Query State

The URL stores committed shop state:

- Pagination
- Page size
- Sorting
- Price filters
- Brand filters
- Stock filters
- Sale filters
- Attribute filters

The same normalized ShopQuery is shared
by the product listing and filter sidebar.

Product queries and collection aggregate
queries are handled independently.

Active filter chips generate new normalized
URLs without modifying unrelated filters.

Persistent WooCommerce caches and request
memoization remain in use.

## Responsive Shop Filter Architecture

Desktop Sidebar
    -> Shared ShopSidebar
    -> ShopFilterForm

Mobile Filter Drawer
    -> FilterDrawerProvider
    -> Shared ShopSidebar
    -> ShopFilterForm

Both interfaces use the same validated URL state
and existing WooCommerce data services.

FilterDrawerContext provides optional mobile
drawer closing behavior without passing callbacks
across the Server Component boundary.

Desktop filtering remains independent of
mobile drawer state.

## Shared Archive Listing Architecture

Shop Route
    -> Unrestricted catalog scope

Category Archive
    -> Validated category ID

Brand Archive
    -> Validated brand ID

All three routes share:

- ShopQuery
- ShopProductListing
- ProductGrid
- ShopToolbar
- ShopPagination
- ShopActiveFilters
- ShopFilterForm
- WooCommerce product service
- Collection data service

Fixed archive scope is enforced independently
of user-selected product filters.

Mobile interfaces reuse the shared
ShopFilterDrawer and FilterDrawerContext.

## Phase 8.9 — Shared Archive SEO and Query Architecture

### Route Layer

- Shop
- Category Archive
- Brand Archive

### Query Layer

- parseShopQuery()
- getValidatedShopQuery()
- validateShopQuery()
- buildShopUrl()

### Archive Scope Layer

- Resolved category ID
- Resolved brand ID

### Request Data Layer

- getShopRequestProducts()
- getShopFilterData()
- getCollectionAwareFilters()

### WooCommerce Integration Layer

- getProducts()
- getProductCollectionData()
- getBrands()
- getProductAttributes()
- getProductAttributeTerms()

### Presentation Layer

- ShopProductListing
- ShopToolbar
- ShopPagination
- ShopActiveFilters
- ShopSidebar
- BrandSidebar
- ShopFilterDrawer
- ShopFilterForm

### SEO Layer

- Centralized frontend origin
- Dynamic archive metadata
- Canonical URL generation
- Robots indexing policy
- Open Graph metadata
- Breadcrumb structured data

### Architectural Principles

The same validated query is shared by
metadata and page content.

Archive scope is enforced independently
of user-selected filters.

Server-side services handle upstream requests.

Client components manage only necessary
interactive interface state.

Request memoization and persistent caches
are maintained as separate optimization layers.

Production security and performance claims
require observed testing evidence.

## Phase 9.1 — Product Details Architecture

### Routing Layer

src/app/(storefront)/product/[slug]/page.tsx

### Product Details Data Layer

src/lib/product-details/types.ts
src/lib/product-details/paths.ts
src/lib/product-details/service.ts

### WooCommerce Integration

Existing getProducts() service

Existing server-only WooCommerce client

Existing Zod product response schemas

Existing product persistent cache

### Presentation Layer

- ProductDetailsBreadcrumb
- ProductPrimaryImage
- ProductDetailsSummary
- ProductDetailsLayout
- ProductDetailsLoading
- ProductDetailsUnavailable

### SEO Layer

- Existing SEO_CONFIG
- Existing absoluteSiteUrl()
- Dynamic product metadata
- BreadcrumbJsonLd

### Data Flow

ProductCard
    -> Product URL
    -> Validated slug
    -> Request-memoized product service
    -> Cached WooCommerce product query
    -> Normalized ProductDetails
    -> Metadata and product presentation

### Architectural Principles

Product-specific components are separated from
reusable product listing components.

Server components perform upstream retrieval.

Client components are used only where interactive
image or interface state is required.

The normalized product model retains the original
validated WooCommerce data for future extensions.

## Phase 9.2 — Product Image Gallery Architecture

### Data Layer

Existing getProductDetails() service

Existing normalized ProductDetailsImage model

Existing WooCommerce product cache

### Utility Layer

src/lib/product-details/gallery.ts

### Presentation Layer

- ProductGallery
- ProductGalleryImage
- ProductGalleryThumbnails
- ProductGalleryLightbox

### State Layer

Local React component state manages:

- Selected image index
- Hover zoom state
- Zoom position
- Lightbox open state

Refs manage touch gesture information.

No global gallery state is required.

### Component Flow

ProductDetailsLayout
    -> ProductGallery
    -> ProductGalleryImage
    -> ProductGalleryThumbnails
    -> ProductGalleryLightbox

### Shared State

The main gallery and lightbox share
the active image selection.

Thumbnail navigation is reused in
both gallery presentations.

### Security

Existing image URL validation is preserved.

### Performance

Gallery interactions do not require additional
WooCommerce product data requests.

Image optimization depends on the existing
Next.js and WordPress CDN configuration.

Runtime performance measurement remains pending.

## Phase 9.3 — Product Purchase Presentation Architecture

### Data Layer

Existing ProductDetails model

Existing validated WooProduct

### Derived Model Layer

src/lib/product-details/pricing.ts

src/lib/product-details/inventory.ts

src/lib/product-details/quantity.ts

### Presentation Layer

ProductDetailsSummary
    -> ProductDetailsPrice
    -> ProductDetailsStock
    -> ProductDetailsSku
    -> ProductPurchasePanel

### Interactive State

ProductPurchasePanel maintains local
selected quantity state.

The estimated subtotal is derived from
the normalized unit price and quantity.

ProductDetailsSku manages temporary
clipboard interaction state.

### Architectural Principles

Original validated product data is preserved.

Pricing and inventory logic remain separate
from presentation components.

Integer minor units are used for subtotal
calculation.

Quantity controls are bounded.

No global purchase state is introduced.

No cart mutation is enabled.

The architecture will be extended for
variation selection during Phase 9.4.