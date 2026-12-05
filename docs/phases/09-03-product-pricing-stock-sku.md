# Phase 9.3 — Product Pricing, Stock, SKU and Quantity Selection

## Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Developer Website: https://dakpion.com/
- Frontend Domain: https://techbazar.com.bd
- Backend: WooCommerce
- Framework: Next.js 16.4.6
- Language: TypeScript
- Plugin: TechBazar Headless Connector v1.5.0
- Status: Implementation provided
- Runtime Verification: Pending

## 1. Objective

Improve the Product Details Page with advanced
currency-aware pricing, sale information, inventory
states, SKU copying, quantity selection and
estimated product subtotal calculations.

Establish the presentation foundation for
variable products and future cart integration.

## 2. Implemented Features

- Currency minor-unit price parsing
- Current product price formatting
- Regular price display
- Sale price presentation
- Discount percentage calculation
- Customer savings calculation
- Variable product price range handling
- Zero-price product handling
- Missing price fallback
- In-stock status
- Out-of-stock status
- Low-stock availability
- Backorder availability
- Unavailable product status
- SKU display and clipboard copying
- Existing product rating summary
- Product quantity controls
- API quantity limit handling
- Quantity increment validation
- Individually sold product handling
- Estimated product subtotal
- Disabled purchase actions
- Responsive purchase panel
- Accessible quantity controls

## 3. Created Files

### Utilities

- src/lib/product-details/pricing.ts
- src/lib/product-details/inventory.ts
- src/lib/product-details/quantity.ts

### Components

- src/components/product-details/ProductDetailsPrice.tsx
- src/components/product-details/ProductDetailsStock.tsx
- src/components/product-details/ProductDetailsSku.tsx
- src/components/product-details/ProductPurchasePanel.tsx

### Documentation

- docs/phases/09-03-product-pricing-stock-sku.md

## 4. Modified Files

- src/lib/product-details/types.ts
- src/components/product-details/ProductDetailsSummary.tsx
- src/app/globals.css
- src/lib/woocommerce/schemas.ts
  where required
- src/types/woocommerce.ts
  where manual type updates are required
- docs/seo/product-details-seo.md
- docs/README.md
- docs/roadmap.md

## 5. Preserved Components

- ProductGallery
- ProductGalleryImage
- ProductGalleryThumbnails
- ProductGalleryLightbox
- ProductDetailsLayout
- ProductDetailsBreadcrumb
- Existing Product Details route
- Existing product metadata generation
- Existing WooCommerce product service
- Existing ProductCard components

## 6. Product Pricing Architecture

WooCommerce Product Prices
    -> Validated WooProduct
    -> getProductPricing()
    -> ProductPricing
    -> ProductDetailsPrice
    -> ProductPurchasePanel

Currency amounts are parsed using integer
minor units.

The currency minor-unit configuration is
retrieved from WooCommerce.

Invalid prices are treated as unavailable.

A valid zero price remains distinguishable
from an unavailable price.

Exact savings and percentage discounts
are limited to simple products with a
validated regular and current price.

Variable products may display price ranges.

## 7. Inventory Architecture

WooCommerce Product Inventory
    -> getProductInventory()
    -> ProductInventory
    -> ProductDetailsStock

Supported inventory statuses:

- in_stock
- low_stock
- out_of_stock
- backorder
- unavailable

Stock quantities are not fabricated.

Low-stock quantities are displayed only
when provided by the API.

Backorder delivery dates are not estimated
without supporting data.

## 8. Quantity Architecture

WooCommerce add_to_cart quantity limits
    -> getProductQuantityLimits()
    -> ProductQuantityLimits
    -> normalizeProductQuantity()
    -> ProductPurchasePanel

Supported quantity fields:

- minimum
- maximum
- multiple_of
- sold_individually

Quantity values are validated as integers.

Quantity values are constrained by minimum,
maximum and supported increment values.

## 9. Quantity Configuration

| Configuration | Value |
|---|---|
| UI fallback maximum | 99 |
| Absolute UI maximum | 9999 |
| Default fallback minimum | 1 |
| Default fallback step | 1 |

The fallback maximum is a UI safeguard.

It does not represent confirmed inventory
or final purchase authorization.

Unsupported fractional quantity limits
disable the current integer selector.

Final quantity validation will be performed
by the WooCommerce Cart API during Phase 10.

## 10. Product Subtotal

Estimated subtotal is calculated as:

Current unit price in minor units
multiplied by selected quantity.

The result is formatted using the product
currency configuration.

Subtotal is an estimate and does not
include independently calculated shipping,
coupons or additional checkout adjustments.

## 11. Product Purchase State

Actual Add to Cart and Add to Wishlist
controls remain disabled.

Simple product quantity selection is supported.

Variable product quantity selection remains
dependent on future variation selection.

Grouped and external product purchasing
remain outside the current implementation.

No cart mutation request is performed.

## 12. SKU Functionality

SKU information is displayed when available.

The existing browser Clipboard API is used
to copy the SKU.

Copy success and failure states are displayed.

Clipboard compatibility depends on browser
permissions and secure-context requirements.

## 13. Required WooCommerce Fields

Existing fields:

- type
- sku
- prices
- on_sale
- is_in_stock
- is_purchasable
- has_options
- average_rating
- review_count

Additional optional fields:

- is_on_backorder
- low_stock_remaining
- sold_individually
- add_to_cart.minimum
- add_to_cart.maximum
- add_to_cart.multiple_of

The existing response schema must preserve
these fields when available.

## 14. API Changes

No new public API endpoint is introduced.

No new product data request is required.

The existing Product Details service provides
the validated WooProduct model.

Quantity changes are handled locally.

## 15. Caching

Existing WooCommerce persistent product caching
and React request memoization remain in use.

Relevant cache tag:

CACHE_TAGS.PRODUCTS

Price and inventory changes require existing
product cache invalidation to operate correctly.

Actual webhook invalidation requires verification.

## 16. SEO

Existing Product Details metadata is preserved.

Visible price, availability and SKU information
are improved.

Product and Offer structured data remain
scheduled for Phase 9.8.

Structured data must reflect verified product
prices and availability.

## 17. Security

- Server-derived product pricing
- Safe integer price validation
- Currency minor-unit validation
- Bounded quantity selection
- Invalid quantity limit handling
- No arbitrary HTML injection
- No administrative credentials exposed
- No new public proxy endpoint
- No cart or checkout mutation

Client-side subtotal and quantity selections
must not be treated as authoritative purchase data.

## 18. Responsive Behaviour

The existing product gallery layout remains
unchanged.

Pricing and purchase controls support wrapping
within narrow mobile viewports.

Quantity controls include accessible labels
and visible keyboard focus states.

## 19. Dependencies

No additional npm packages are required.

Existing React, Lucide and WooCommerce
integration dependencies are reused.

## 20. Testing Evidence

The project owner confirmed completion
of Phase 9.2 and requested Phase 9.3.

Phase 9.3 implementation instructions
and documentation have been provided.

Local compilation, ESLint output, production
build and runtime verification remain pending.

## 21. Known Limitations

- Exact stock quantity is not always available.
- Low-stock data depends on WooCommerce settings.
- Quantity fallback is not authoritative inventory.
- Fractional product quantities are not supported.
- Variable product selection remains pending.
- Variation-specific prices and SKU remain pending.
- Grouped product purchasing remains pending.
- External product purchasing remains pending.
- Cart and wishlist functionality remain disabled.
- Product structured data remains pending.
- Production performance remains unmeasured.

## 22. Verification Checklist

- [ ] Regular price displays correctly
- [ ] Sale price displays correctly
- [ ] Regular price strikethrough works
- [ ] Savings amount is correct
- [ ] Discount percentage is correct
- [ ] Variable price range displays correctly
- [ ] Zero price is handled correctly
- [ ] Missing price fallback works
- [ ] In-stock status displays correctly
- [ ] Low-stock status works when available
- [ ] Backorder status works when available
- [ ] Out-of-stock status displays correctly
- [ ] Unavailable products handled
- [ ] SKU displays
- [ ] SKU copy works
- [ ] Product rating summary displays
- [ ] Quantity increase works
- [ ] Quantity decrease works
- [ ] Minimum quantity enforced
- [ ] Maximum quantity enforced
- [ ] Quantity increment enforced
- [ ] Individually sold products handled
- [ ] Estimated subtotal is correct
- [ ] Product gallery remains functional
- [ ] Mobile layout remains responsive
- [ ] Cart and wishlist remain disabled
- [ ] TypeScript passes
- [ ] ESLint passes
- [ ] Production build passes
- [ ] Dependency security audit reviewed

## 23. Next Phase

Phase 9.4 — Variable Products and Variation Selection.