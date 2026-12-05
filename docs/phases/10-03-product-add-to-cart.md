# Phase 10.3 — Product Add to Cart Integration

## Implementation

Enable simple and selected variable product purchases through ProductPurchasePanel. Submit product or variation ID, quantity and required attributes; global attributes use taxonomy slug and custom attributes use original name. Validate options, price presence and stock eligibility; show loading and outcome feedback. WooCommerce controls final availability and pricing.

## Source files

- `src/components/product-details/ProductPurchasePanel.tsx`
- `src/components/product-details/ProductDetailsSummary.tsx`
- `src/components/product-details/VariableProductDetails.tsx`

## Product Card Purchase Actions

- Shared quick-add functionality across homepage,
  shop, archives and product recommendation sections.
- Simple products use validated minimum quantities.
- Products requiring options link to product details.
- Successful purchases synchronize the shared cart
  store and optionally open the cart drawer.
- Cart cross-sells reuse the shared ProductCard.

### Additional Source Files

- `src/components/product/ProductCard.tsx`
- `src/components/product/ProductCardAddToCart.tsx`
- `src/components/cart/CartCrossSells.tsx`