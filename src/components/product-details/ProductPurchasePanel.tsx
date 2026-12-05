"use client";

import { useState } from "react";

import {
  Minus,
  Plus,
  ShoppingCart,
  Heart,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  calculateProductSubtotal,
  formatProductAmount,
} from "@/lib/product-details/pricing";

import {
  normalizeProductQuantity,
} from "@/lib/product-details/quantity";

import {
  addCartItemSchema,
} from "@/lib/cart/mutation-schemas";

import type {
  AddCartItemInput,
} from "@/lib/cart/mutation-schemas";

import {
  useCartStore,
  selectCartIsBusy,
} from "@/stores/cart-store";

import type {
  ProductPricing,
  ProductInventory,
  ProductQuantityLimits,
} from "@/lib/product-details/types";

import {
  useUIStore,
} from "@/stores/ui-store";

import WishlistButton from
  "@/components/wishlist/WishlistButton";

import type {
  WishlistProductInput,
} from "@/lib/wishlist/schemas";

// ==========================================
// Component Props
// ==========================================

interface ProductPurchasePanelProps {
  productId: number | null;
  variation?: AddCartItemInput["variation"];
  pricing: ProductPricing;
  inventory: ProductInventory;
  limits: ProductQuantityLimits;
  productType: string;
  requiresOptions: boolean;
  wishlistProduct?:
    WishlistProductInput | null;
}

// ==========================================
// Purchase Feedback
// ==========================================

type PurchaseFeedback =
  | {
      status: "success";
      message: string;
    }
  | {
      status: "error";
      message: string;
    }
  | null;

// ==========================================
// Product Purchase Panel
// ==========================================

export default function ProductPurchasePanel({
  productId,
  variation,
  pricing,
  inventory,
  limits,
  productType,
  requiresOptions,
  wishlistProduct = null,
}: ProductPurchasePanelProps) {
  // ========================================
  // Local Purchase State
  // ========================================

  const [
    selectedQuantity,
    setSelectedQuantity,
  ] = useState(limits.minimum);

  const [
    isAdding,
    setIsAdding,
  ] = useState(false);

  const [
    feedback,
    setFeedback,
  ] = useState<PurchaseFeedback>(null);

  // ========================================
  // Shopping Cart Store
  // ========================================

  const addItem = useCartStore(
    (state) => state.addItem,
  );

  const cartBusy = useCartStore(
    selectCartIsBusy,
  );

  const purchaseBusy =
    isAdding || cartBusy;

  // ========================================
  // Normalize Selected Quantity
  // ========================================

  const quantity =
    normalizeProductQuantity(
      selectedQuantity,
      limits,
    );

  // ========================================
  // Product Purchase Eligibility
  // ========================================

  const available =
    inventory.isPurchasable &&
    (
      inventory.isInStock ||
      inventory.isOnBackorder
    );

  const simpleProduct =
    (
      productType === "simple" ||
      productType === "variation"
    ) &&
    !requiresOptions;

  const canSelect =
    available &&
    simpleProduct &&
    limits.enabled;

  const showQuantity =
    available &&
    simpleProduct;

  const hasValidProductId =
    typeof productId === "number" &&
    Number.isSafeInteger(productId) &&
    productId > 0;

  const hasValidVariation =
    productType !== "variation" ||
    Boolean(variation?.length);

  const hasValidPrice =
    pricing.currentMinor !== null &&
    Number.isSafeInteger(
      pricing.currentMinor,
    ) &&
    pricing.currentMinor >= 0 &&
    pricing.currency !== null;

  const canAddToCart =
    available &&
    simpleProduct &&
    hasValidProductId &&
    hasValidVariation &&
    hasValidPrice &&
    !purchaseBusy;

  // ========================================
  // Quantity Navigation
  // ========================================

  function decreaseQuantity() {
    if (
      !canSelect ||
      purchaseBusy
    ) {
      return;
    }

    setFeedback(null);

    setSelectedQuantity(
      (previous) =>
        normalizeProductQuantity(
          previous - limits.step,
          limits,
        ),
    );
  }

  function increaseQuantity() {
    if (
      !canSelect ||
      purchaseBusy
    ) {
      return;
    }

    setFeedback(null);

    setSelectedQuantity(
      (previous) =>
        normalizeProductQuantity(
          previous + limits.step,
          limits,
        ),
    );
  }

  // ========================================
  // Estimated Subtotal
  // ========================================

  const subtotalMinor =
    showQuantity &&
    pricing.currentMinor !== null &&
    pricing.currency !== null
      ? calculateProductSubtotal(
          pricing.currentMinor,
          quantity,
        )
      : null;

  const subtotalLabel =
    subtotalMinor !== null &&
    pricing.currency !== null
      ? formatProductAmount(
          subtotalMinor,
          pricing.currency,
        )
      : null;

  // ========================================
  // Add Product to Shopping Cart
  // ========================================

  async function handleAddToCart() {
    if (
      !canAddToCart ||
      productId === null
    ) {
      return;
    }

    setFeedback(null);

    const input =
      addCartItemSchema.safeParse({
        id: productId,
        quantity,

        ...(productType === "variation" &&
        variation
          ? {
              variation,
            }
          : {}),
      });

    if (!input.success) {
      setFeedback({
        status: "error",

        message:
          "Please check the selected product options and quantity.",
      });

      return;
    }

    setIsAdding(true);

    try {
      const result =
        await addItem(input.data);

      if (!result.success) {
        setFeedback({
          status: "error",
          message: result.message,
        });

        return;
      }

      setFeedback({
        status: "success",

        message:
          "Product added to your cart successfully.",
      });

      // Open shopping cart drawer only after
      // the WooCommerce mutation succeeds.

      useUIStore
        .getState()
        .openDrawer("cart");
    } catch {
      setFeedback({
        status: "error",

        message:
          "Unable to add the product to your cart. Please review your cart before trying again.",
      });
    } finally {
      setIsAdding(false);
    }
  }

  // ========================================
  // Purchase Button Label
  // ========================================

  let purchaseLabel =
    "Add to Cart";

  if (
    inventory.status === "out_of_stock"
  ) {
    purchaseLabel =
      "Out of Stock";
  } else if (!available) {
    purchaseLabel =
      "Currently Unavailable";
  } else if (
    productType === "variable" ||
    requiresOptions
  ) {
    purchaseLabel =
      "Select Product Options";
  } else if (
    productType !== "simple" &&
    productType !== "variation"
  ) {
    purchaseLabel =
      "Purchase Unavailable";
  } else if (
    !hasValidProductId ||
    !hasValidVariation ||
    !hasValidPrice
  ) {
    purchaseLabel =
      "Purchase Unavailable";
  } else if (isAdding) {
    purchaseLabel =
      "Adding to Cart...";
  } else if (cartBusy) {
    purchaseLabel =
      "Please Wait...";
  }

  // ========================================
  // Component Rendering
  // ========================================

  return (
    <div className="product-purchase-panel">

      {/* Product Quantity */}

      {showQuantity && (
        <div className="product-quantity-section">

          <h2 className="text-sm font-semibold">
            Quantity
          </h2>

          <div className="product-quantity-row">

            <div
              role="group"
              aria-label="Product quantity"
              className="product-quantity-control"
            >

              <button
                type="button"
                onClick={decreaseQuantity}
                disabled={
                  !canSelect ||
                  purchaseBusy ||
                  quantity <= limits.minimum
                }
                aria-label="Decrease quantity"
              >
                <Minus
                  size={17}
                  aria-hidden="true"
                />
              </button>

              <output
                aria-live="polite"
                className="product-quantity-value"
              >
                {quantity}
              </output>

              <button
                type="button"
                onClick={increaseQuantity}
                disabled={
                  !canSelect ||
                  purchaseBusy ||
                  quantity >= limits.maximum
                }
                aria-label="Increase quantity"
              >
                <Plus
                  size={17}
                  aria-hidden="true"
                />
              </button>

            </div>

            {/* Estimated Product Subtotal */}

            {subtotalLabel !== null && (
              <div
                aria-live="polite"
                className="product-estimated-subtotal"
              >
                <span className="text-xs text-muted">
                  Estimated subtotal
                </span>

                <strong>
                  {subtotalLabel}
                </strong>
              </div>
            )}

          </div>

          {/* Quantity Conditions */}

          {limits.soldIndividually ? (
            <p className="text-xs text-muted">
              Limit one per order.
            </p>
          ) : limits.enabled ? (
            <p className="text-xs text-muted">

              Minimum quantity: {limits.minimum}

              {limits.step > 1 &&
                ` · Multiples of ${limits.step}`}

            </p>
          ) : null}

        </div>
      )}

      {/* Product Purchase Actions */}

      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!canAddToCart}
        aria-busy={isAdding}
        className="product-details-cart-button"
      >

        {isAdding ? (
          <Loader2
            size={20}
            className="animate-spin"
            aria-hidden="true"
          />
        ) : (
          <ShoppingCart
            size={20}
            aria-hidden="true"
          />
        )}

        {purchaseLabel}

      </button>

      {/* Purchase Operation Feedback */}

      {feedback?.status === "success" && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />

          <span>
            {feedback.message}
          </span>
        </div>
      )}

      {feedback?.status === "error" && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />

          <span>
            {feedback.message}
          </span>
        </div>
      )}

      {/* Functional Product Wishlist */}

      <WishlistButton
        product={wishlistProduct}

        variant="full"

        className="product-details-wishlist-button"
      />

    </div>
  );
}