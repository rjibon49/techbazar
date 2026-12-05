# TechBazar engineering documentation

Updated: 2026-12-05 | Developer: Dakpion | Frontend: https://techbazar.com.bd | Local project: `D:\daktech\techbazar`

Headless WooCommerce storefront using Next.js App Router, TypeScript, Tailwind CSS, Zod and Zustand. WordPress and the TechBazar Headless Connector manage catalog and storefront configuration.

## Start here

- [Architecture and configuration](architecture.md)
- [API contracts](api-reference.md)
- [Development roadmap](roadmap.md)
- [Testing and deployment](testing-deployment.md)
- [Phase documentation template](phase-template.md)

## Development status

Phase 1–9: implemented according to supplied records and owner progression. Phase 10.1–10.8: owner accepted. Phase 10.9: documentation delivered; final source/build/live release verification outstanding. Next development milestone: **Phase 11 — Customer Authentication**.

## Phase index

### Phase 1

- [Phase 1 — Initialization](phases/01-initialization.md)

### Phase 2

- [Phase 2 — Foundation & Security](phases/02-foundation.md)

### Phase 3

- [Phase 3 — WooCommerce API](phases/03-woocommerce.md)

### Phase 4

- [Phase 4.1 — Plugin Core](phases/04-01-core.md)
- [Phase 4.2 — Branding](phases/04-02-branding.md)
- [Phase 4.3 — Navigation](phases/04-03-navigation.md)
- [Phase 4.4 — Banners](phases/04-04-banners.md)
- [Phase 4.5 — Homepage Builder](phases/04-05-homepage.md)
- [Phase 4.6 — Footer](phases/04-06-footer.md)
- [Phase 4.7 — Cache & Webhooks](phases/04-07-cache-webhooks.md)
- [Phase 4.8 — Next.js Connector](phases/04-08-connector.md)

### Phase 5

- [Phase 5.1 — Global Design](phases/05-01-design.md)
- [Phase 5.2–5.3 — Product Components](phases/05-02-05-03-products.md)
- [Phase 5.4 — Advanced UI](phases/05-04-advanced-ui.md)

### Phase 6

- [Phase 6.1 — Header Foundation](phases/06-01-header-foundation.md)
- [Phase 6.2 — Advanced Product Search](phases/06-02-advanced-search.md)
- [Phase 6.3 — Desktop Mega Menu](phases/06-03-desktop-mega-menu.md)
- [Phase 6.4 — Mobile Header and Navigation](phases/06-04-mobile-navigation.md)
- [Phase 6.5 — Header Actions and Global UI State](phases/06-05-header-actions.md)
- [Phase 6.6 — Dynamic Footer Development](phases/06-06-dynamic-footer.md)
- [Phase 6.7 — Global Storefront Integration](phases/06-07-global-storefront-integration.md)

### Phase 7

- [Phase 7.1 — Homepage Data Service and Section Renderer](phases/07-01-homepage-section-renderer.md)
- [Phase 7.2 — Hero Slider and Promotional Banners](phases/07-02-hero-promotional-banners.md)
- [Phase 7.3 — Dynamic Product Categories](phases/07-03-dynamic-product-categories.md)
- [Phase 7.4 — Homepage Product Section Refinement](phases/07-04-product-section-refinement.md)
- [Phase 7.5 — Category-wise and Selected Products](phases/07-05-category-selected-products.md)
- [Phase 7.6 — Dynamic Brand Grid and Carousel](phases/07-06-dynamic-brand-carousel.md)
- [Phase 7.7 — Homepage Performance Optimization](phases/07-07-homepage-performance-optimization.md)
- [Phase 7.8 — Final Homepage Integration and QA](phases/07-08-final-homepage-integration.md)

### Phase 8

- [Phase 8.1 — Shop Page Foundation and Routing](phases/08-01-shop-page-foundation.md)
- [Phase 8.2 — Dynamic Product Listing and Pagination](phases/08-02-product-listing-pagination.md)
- [Phase 8.3 — Dynamic Category Archive Pages](phases/08-03-dynamic-category-archives.md)
- [Phase 8.4 — Advanced Product Filter Sidebar](phases/08-04-advanced-filter-sidebar.md)
- [Phase 8.5 — Functional Product Filters](phases/08-05-functional-product-filters.md)
- [Phase 8.6 — URL-Based Filter Refinement and Sorting](phases/08-06-url-filter-refinement-sorting.md)
- [Phase 8.7 — Mobile Product Filter Drawer](phases/08-07-mobile-filter-drawer.md)
- [Phase 8.8 — Dynamic Brand Archive Pages](phases/08-08-dynamic-brand-archives.md)
- [Phase 8.9 — Shop SEO, Performance, Security and Final Integration](phases/08-09-shop-seo-performance-final-integration.md)

### Phase 9

- [Phase 9.1 — Product Details Foundation and Dynamic Routing](phases/09-01-product-details-foundation.md)
- [Phase 9.2 — Product Image Gallery, Zoom and Fullscreen Lightbox](phases/09-02-product-image-gallery-zoom.md)
- [Phase 9.3 — Product Pricing, Stock, SKU and Quantity Selection](phases/09-03-product-pricing-stock-sku.md)
- [Phase 9.4 — Variable Products and Variation Selection](phases/09-04-variable-products-variation-selection.md)
- [Phase 9.5 — Product Description and Technical Specifications](phases/09-05-product-description-technical-specifications.md)
- [Phase 9.6 — Product Reviews and Ratings](phases/09-06-product-reviews-ratings.md)
- [Phase 9.7 — Related Products, Upsells and Cross-sells](phases/09-07-related-products-upsells-cross-sells.md)
- [Phase 9.8 — Product SEO and Structured Data](phases/09-08-product-seo-structured-data.md)
- [Phase 9.9 — Product Details Final Integration](phases/09-09-product-details-final-integration.md)

### Phase 10

- [Phase 10.1 — Cart API and Session Foundation](phases/10-01-cart-api-session.md)
- [Phase 10.2 — Cart Store and Mutations](phases/10-02-cart-store-mutations.md)
- [Phase 10.3 — Product Add to Cart Integration](phases/10-03-product-add-to-cart.md)
- [Phase 10.4 — Cart Drawer and Header Integration](phases/10-04-cart-drawer-header.md)
- [Phase 10.5 — Shopping Cart Page](phases/10-05-shopping-cart-page.md)
- [Phase 10.6 — Coupons and Cart Cross-sells](phases/10-06-coupons-cross-sells.md)
- [Phase 10.7 — Wishlist Foundation](phases/10-07-wishlist-foundation.md)
- [Phase 10.8 — Wishlist Page and UI Integration](phases/10-08-wishlist-page-ui.md)
- [Phase 10.9 — Cart and Wishlist Final Integration](phases/10-09-final-integration.md)

## QA, SEO and performance

- [Homepage QA](testing/homepage-final-qa.md)
- [Shop QA](testing/shop-final-qa.md)
- [Product details QA](testing/product-details-final-qa.md)
- [Cart and wishlist QA](testing/cart-wishlist-final-qa.md)
- [Shop and archive SEO](seo/shop-archive-seo.md)
- [Product SEO](seo/product-details-seo.md)
- [Homepage performance baseline](performance/homepage-baseline.md)
- [Shop performance baseline](performance/shop-baseline.md)

## Maintenance

Keep phase files concise. Centralize common architecture, API and testing policy; preserve configuration and source references. Record actual test evidence separately from implementation status. Never include real secrets.
