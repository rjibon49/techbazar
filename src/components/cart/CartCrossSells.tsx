"use client";

import {
  useState,
} from "react";

import Link from "next/link";

import {
  ShoppingCart,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import ProductCard from
  "@/components/product/ProductCard";

import Button, {
  buttonVariants,
} from "@/components/ui/Button";

import {
  buildProductPath,
} from "@/lib/product-details/paths";

import {
  getProductInventory,
} from "@/lib/product-details/inventory";

import {
  getProductQuantityLimits,
} from "@/lib/product-details/quantity";

import {
  getProductPricing,
} from "@/lib/product-details/pricing";

import {
  addCartItemSchema,
} from "@/lib/cart/mutation-schemas";

import type {
  WooProduct,
} from "@/types/woocommerce";

import {
  useCartStore,
  selectCartIsBusy,
} from "@/stores/cart-store";

// ==========================================
// Recommendation Item Props
// ==========================================

interface CrossSellItemProps {
  product: WooProduct;
}

// ==========================================
// Cross-sell Product Item
// ==========================================

function CrossSellItem({
  product,
}: CrossSellItemProps) {
  const [
    adding,
    setAdding,
  ] = useState(false);

  const [
    added,
    setAdded,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  const busy =
    useCartStore(
      selectCartIsBusy,
    );

  const addItem =
    useCartStore(
      (state) => state.addItem,
    );

  // ========================================
  // Existing Product Utilities
  // ========================================

  const inventory =
    getProductInventory(product);

  const limits =
    getProductQuantityLimits(product);

  const pricing =
    getProductPricing(product);

  const productPath =
    buildProductPath(product.slug);

  const available =
    inventory.isPurchasable &&
    (
      inventory.isInStock ||
      inventory.isOnBackorder
    );

  const requiresOptions =
    product.type !== "simple" ||
    product.has_options === true;

  const hasPrice =
    pricing.currentMinor !== null &&
    pricing.currentMinor >= 0 &&
    pricing.currency !== null;

  // ========================================
  // Validate Quick Add Input
  // ========================================

  const input =
    addCartItemSchema.safeParse({
      id: product.id,

      quantity: limits.minimum,
    });

  const canAdd =
    available &&
    !requiresOptions &&
    hasPrice &&
    input.success &&
    product.is_password_protected !== true &&
    !busy &&
    !adding &&
    !added;

  // ========================================
  // Add Recommended Product
  // ========================================

  async function handleAdd() {
    if (
      !canAdd ||
      !input.success
    ) {
      return;
    }

    setError(null);
    setAdding(true);

    try {
      const result =
        await addItem(input.data);

      if (!result.success) {
        setError(result.message);

        return;
      }

      setAdded(true);
    } finally {
      setAdding(false);
    }
  }

  // ========================================
  // Render Product
  // ========================================

  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-surface">
      <div className="flex-1">
        <ProductCard
          product={product}
          showActions={false}
          showWishlist={false}
          showCategory={false}
          className="rounded-none border-0 shadow-none hover:shadow-none"
        />
      </div>

      <div className="space-y-2 p-3 pt-0">
        {requiresOptions &&
        productPath &&
        available ? (
          <Link
            href={productPath}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              fullWidth: true,
            })}
          >
            View Options

            <ArrowRight
              size={14}
              aria-hidden="true"
            />
          </Link>
        ) : (
          <Button
            size="sm"
            fullWidth
            loading={adding}
            disabled={!canAdd}
            variant={
              added
                ? "success"
                : "primary"
            }
            onClick={handleAdd}
          >
            {added ? (
              <CheckCircle2
                size={15}
                aria-hidden="true"
              />
            ) : (
              <ShoppingCart
                size={15}
                aria-hidden="true"
              />
            )}

            {added
              ? "Added to Cart"
              : !available
                ? "Unavailable"
                : !hasPrice ||
                    requiresOptions ||
                    !input.success
                  ? "View Product"
                  : adding
                    ? "Adding..."
                    : "Add to Cart"}
          </Button>
        )}

        {error && (
          <p
            role="alert"
            className="break-words text-xs text-red-700"
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

// ==========================================
// Cart Cross-sell Recommendations
// ==========================================

export default function CartCrossSells() {
  const cart =
    useCartStore(
      (state) => state.cart,
    );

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

  const products =
    cart.cross_sells.filter(
      (product) =>
        !cartProductIds.has(product.id) &&
        product.is_password_protected !== true &&
        product.is_purchasable === true &&
        (
          product.is_in_stock === true ||
          product.is_on_backorder === true
        ) &&
        Boolean(
          buildProductPath(product.slug),
        ),
    );

  if (!products.length) {
    return null;
  }

  // ========================================
  // Responsive Recommendation Section
  // ========================================

  return (
    <section
      aria-labelledby="cart-cross-sells-heading"
      className="mt-10 border-t border-border pt-8"
    >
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

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-6">
        {products.map((product) => (
          <CrossSellItem
            key={product.id}
            product={product}
          />
        ))}
      </div>
    </section>
  );
}