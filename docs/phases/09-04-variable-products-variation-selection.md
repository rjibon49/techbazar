# Phase 9.4 — Variable Products and Variation Selection

## 1. Project Information

- Project: TechBazar Headless WooCommerce
- Developer: Dakpion
- Website: https://dakpion.com/
- Framework: Next.js App Router
- Backend: WooCommerce
- Status: Implementation complete
- Independent runtime verification: Pending

## 2. Objective

Support WooCommerce variable products through validated variation
data, attribute selection and variation-specific product information.

Preserve the existing simple product experience.

## 3. Implemented Features

- Variable product detection
- WooCommerce Store API variation retrieval
- Variation data normalization
- Product attribute selection
- Default variation selection
- Variation matching
- Attribute option availability
- Variation-specific pricing
- Variation-specific inventory
- Variation-specific SKU
- Variation-specific quantity limits
- Variation-specific product images
- Parent product data fallback
- Unavailable variation handling
- Estimated subtotal integration
- Responsive variation controls

## 4. Relevant Source Files

### WooCommerce Integration

- src/lib/woocommerce/variations.ts
- src/lib/woocommerce/schemas.ts
- src/types/woocommerce.ts

### Product Details Services

- src/lib/product-details/variation-service.ts
- src/lib/product-details/variation-selection.ts
- src/lib/product-details/variation-types.ts
- src/lib/product-details/pricing.ts
- src/lib/product-details/inventory.ts
- src/lib/product-details/quantity.ts

### Components

- src/components/product-details/ProductVariationSelector.tsx
- src/components/product-details/VariableProductDetails.tsx
- src/components/product-details/ProductDetailsLayout.tsx
- src/components/product-details/ProductPurchasePanel.tsx

A second ProductVariationSelector.tsx exists under
src/lib/product-details/. It is retained pending a separate
dependency review. No duplicate file has been deleted.

## 5. Architecture

WooCommerce Store API
    -> Validated variation responses
    -> Variation normalization service
    -> VariableProductDetails
    -> ProductVariationSelector
    -> Selected variation
    -> Updated gallery, price, inventory and quantity controls

ProductDetailsLayout selects the variable product experience
when normalized variation data is available.

The standard product layout remains available as a fallback.

## 6. Variation Selection

Variation matching is handled by reusable utilities.

The implementation normalizes attribute values, determines
selection completeness, resolves matching variations and
evaluates attribute option availability.

The selected variation becomes the source of variation-specific
pricing, stock, SKU and quantity constraints.

Parent product data is retained where appropriate.

## 7. API and Caching

The existing WooCommerce Store API client is reused.

Variation retrieval uses bounded pagination and the existing
product cache architecture.

The current variation service limits retrieval to five pages.

Products exceeding this retrieval limit require additional
runtime verification.

No new WordPress endpoint or database migration is introduced.

## 8. Security

- Server-side variation retrieval
- Runtime response validation
- Safe attribute normalization
- Bounded pagination
- Validated product and variation identifiers
- No administrative credentials in client components

Client-side variation selection is not authoritative purchase
authorization.

## 9. Known Limitations

- Actual Add to Cart remains deferred to Phase 10.
- Actual Add to Wishlist remains deferred to Phase 10.
- Final stock and quantity validation requires the Cart API.
- Very large variation catalogs require additional verification.
- Grouped and external purchasing are outside this phase.

## 10. Verification

Source inspection confirms the presence of the variation
services, selection utilities and variable product components.

Independent browser and live API verification have not been
performed during the final documentation review.

### Regression Checklist

- [ ] Default variation selection works
- [ ] All attribute options render correctly
- [ ] Valid variation combinations resolve correctly
- [ ] Unavailable combinations are handled correctly
- [ ] Variation price updates correctly
- [ ] Variation inventory updates correctly
- [ ] Variation SKU updates correctly
- [ ] Variation image updates correctly
- [ ] Quantity limits update correctly
- [ ] Estimated subtotal updates correctly
- [ ] Simple products remain functional
- [ ] Mobile layout remains responsive

## 11. Next Phase

Phase 9.5 — Product Description and Technical Specifications.
