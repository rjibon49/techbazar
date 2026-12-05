# Phase 7.3 — Dynamic Product Categories

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Backend: https://techbazar.com.bd
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Completion Date: December 1, 2026
- Status: Completed — user-confirmed

## 1. Objective

Implement reusable product category components
and dynamic homepage category sections controlled
by the WordPress Homepage Builder.

## 2. Implemented Features

- Dynamic category data retrieval
- Automatic top-level category selection
- Parent category filtering
- Manually selected category IDs
- Administrator-defined category ordering
- Category image validation
- Missing category image fallback
- Category product counts
- Responsive category cards
- Category grid layout
- Category carousel layout
- Dynamic section headings and subtitles
- Configurable View All links
- Category loading skeletons
- Empty section handling
- Homepage section renderer integration

## 3. Created Files

- src/lib/homepage/categories.ts
- src/components/category/CategoryCard.tsx
- src/components/category/CategoryGrid.tsx
- src/components/category/CategorySkeleton.tsx
- src/components/homepage/sections/HomepageCategorySection.tsx

## 4. Modified Files

- src/lib/homepage/types.ts
- src/components/homepage/HomepageSectionRenderer.tsx
- src/app/test-homepage/page.tsx
- src/app/globals.css

## 5. API Dependencies

GET /wp-json/techbazar/v1/homepage

GET /wp-json/wc/store/v1/products/categories

The existing cached WooCommerce category service
is reused.

No new public API endpoint was required.

## 6. Architecture

WordPress Homepage Builder
    -> Homepage Connector API
    -> Homepage Section Renderer
    -> Homepage Category Data Service
    -> WooCommerce Categories API
    -> Category Grid or Carousel

## 7. Category Selection Priority

1. Manually selected category IDs.
2. Children of the configured parent category.
3. Automatic non-empty top-level categories.

Manually selected categories preserve the
administrator-defined ordering.

Duplicate category IDs are removed.

## 8. Configuration

| Configuration | Value |
|---|---|
| Default item limit | 12 |
| Maximum item limit | 48 |
| Default desktop columns | 6 |
| Default tablet columns | 3 |
| Default mobile columns | 2 |
| Maximum category pages scanned | 10 |
| Categories per request | 100 |
| Maximum category scan | 1000 |

## 9. Category Image Handling

Category images are retrieved from WooCommerce.

Existing image URL validation and ProductImage
components are reused.

Missing images display a category icon.

Recommended category thumbnail:

- Dimensions: 400x400 pixels
- Aspect ratio: 1:1
- Format: WebP
- Target file size: Below 50KB

## 10. Security

- Server-only category retrieval
- Existing API response validation
- Validated category IDs
- Restricted image URL sources
- Validated category navigation links
- Controlled pagination limits
- No administrative credentials exposed

## 11. Caching

Relevant cache tags:

- techbazar:homepage
- techbazar:categories

Relevant webhook events:

- homepage.updated
- category.updated

Existing LiteSpeed REST API cache exclusions
must remain in effect.

## 12. Testing Evidence

The project owner provided screenshots of the
WordPress Homepage Builder configuration and
WooCommerce product category administration.

The WooCommerce administration screenshot
displayed 169 product categories.

The Shop by Category section was configured with:

- Section type: Product Category Grid
- Display order: 7
- Layout: Carousel
- Item limit: 12
- Desktop columns: 6
- Tablet columns: 3
- Mobile columns: 2

The project owner subsequently confirmed that
the category section was working correctly.

Individual build logs and the final rendered
category screenshot were not independently inspected.

## 13. Supported Homepage Renderers

Implemented section types:

- hero
- banners
- categories
- latest_products
- featured_products
- best_selling
- top_rated
- sale_products
- category_products
- selected_products

Pending section type:

- brands

## 14. Known Limitations

- Category destination pages remain pending.
- Selected category retrieval uses bounded pagination
  instead of a direct include query.
- Category-specific image optimization remains pending.
- Category product counts follow WooCommerce API data.
- Full accessibility regression testing remains pending.
- Promotional banner rendering verification from
  Phase 7.2 has not been separately confirmed.

## 15. Dependencies

No additional npm packages were required.

## 16. Next Phase

Phase 7.4 — Homepage Product Section Refinement.