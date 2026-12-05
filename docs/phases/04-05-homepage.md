# Phase 4.5 — Homepage Builder

## Scope
v1.3.0; private CPT tbhc_home_section; configurable ordered sections.

## Files
- `includes/class-homepage.php`
- `admin/homepage-fields.php`
- `includes/class-admin.php`

## Implementation
Meta _tbhc_home_section_settings; hero, latest_products, featured_products, best_selling, top_rated, sale_products, category_products, selected_products, categories, brands, banners. Grid/carousel, item limit 1–48, view-all link and responsive columns. API returns query configuration, not full catalog.

## Verification and evidence
Implementation supplied; user proceeded to next phase; individual API output not supplied.

## Limitations / follow-up
Manual IDs rather than picker; product_brand taxonomy required. Tablet default later changed to 3; saved sections must be edited separately.

## Regression commands
```cmd
npx tsc --noEmit
npx eslint .
npm run build
npm audit
```
