"use client";

import ProductCard from
  "@/components/product/ProductCard";

import {
  buildProductPath,
} from "@/lib/product-details/paths";

import {
  useCartStore,
} from "@/stores/cart-store";

// ==========================================
// Cart Cross-sell Recommendations
// ==========================================

export default function CartCrossSells() {
  // ========================================
  // Shared Cart State
  // ========================================

  const cart =
    useCartStore(
      (state) => state.cart,
    );

  // ========================================
  // Empty Cart Protection
  // ========================================

  if (
    !cart ||
    cart.items.length === 0
  ) {
    return null;
  }

  // ========================================
  // Exclude Existing Cart Products
  // ========================================

  const cartProductIds =
    new Set(
      cart.items.map(
        (item) => item.id,
      ),
    );

  // ========================================
  // Filter Cross-sell Products
  // ========================================

  const products =
    cart.cross_sells.filter(
      (product) =>
        !cartProductIds.has(
          product.id,
        ) &&

        product.is_password_protected !== true &&

        product.is_purchasable === true &&

        (
          product.is_in_stock === true ||
          product.is_on_backorder === true
        ) &&

        Boolean(
          buildProductPath(
            product.slug,
          ),
        ),
    );

  // ========================================
  // No Recommendations
  // ========================================

  if (products.length === 0) {
    return null;
  }

  // ========================================
  // Cross-sell Section
  // ========================================

  return (
    <section
      aria-labelledby="cart-cross-sells-heading"

      className="mt-10 border-t border-border pt-8"
    >

      {/* Section Heading */}

      <div className="mb-5">

        <h2
          id="cart-cross-sells-heading"

          className="text-xl font-semibold md:text-2xl"
        >

          Complete Your Purchase

        </h2>

        <p className="mt-1 text-sm text-muted">

          Recommended products that
          complement your shopping cart.

        </p>

      </div>

      {/* Recommended Products */}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-6">

        {products.map((product) => (

          <ProductCard
            key={product.id}

            product={product}

            showActions={true}

            showWishlist={false}

            showCategory={false}

            openDrawerOnSuccess={false}
          />

        ))}

      </div>

    </section>
  );
}