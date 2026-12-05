"use client";

import { useState } from "react";

import {
  ShoppingCart,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import Button from "@/components/ui/Button";

import {
  addCartItemSchema,
} from "@/lib/cart/mutation-schemas";

import {
  useCartStore,
  selectCartIsBusy,
} from "@/stores/cart-store";

import {
  useUIStore,
} from "@/stores/ui-store";

// ==========================================
// Component Props
// ==========================================

interface ProductCardAddToCartProps {
  productId: number;

  productName: string;

  quantity: number;

  openDrawerOnSuccess?: boolean;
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
// Product Card Add to Cart
// ==========================================

export default function ProductCardAddToCart({
  productId,

  productName,

  quantity,

  openDrawerOnSuccess = true,
}: ProductCardAddToCartProps) {
  // ========================================
  // Local Component State
  // ========================================

  const [adding, setAdding] =
    useState(false);

  const [feedback, setFeedback] =
    useState<PurchaseFeedback>(null);

  // ========================================
  // Shared Shopping Cart Store
  // ========================================

  const addItem =
    useCartStore(
      (state) => state.addItem,
    );

  const cartBusy =
    useCartStore(selectCartIsBusy);

  // ========================================
  // Validate Purchase Input
  // ========================================

  const input =
    addCartItemSchema.safeParse({
      id: productId,
      quantity,
    });

  const busy =
    adding || cartBusy;

  const canAdd =
    input.success && !busy;

  // ========================================
  // Add Product to Shopping Cart
  // ========================================

  async function handleAddToCart() {
    if (
      !canAdd ||
      !input.success
    ) {
      return;
    }

    setFeedback(null);
    setAdding(true);

    try {
      const result =
        await addItem(input.data);

      if (!result.success) {
        setFeedback({
          status: "error",

          message:
            result.message,
        });

        return;
      }

      setFeedback({
        status: "success",

        message:
          "Product added to your cart.",
      });

      // Open the shared shopping cart drawer
      // only after a successful mutation.

      if (openDrawerOnSuccess) {
        useUIStore
          .getState()
          .openDrawer("cart");
      }
    } catch {
      setFeedback({
        status: "error",

        message:
          "Unable to add this product. Please review your cart before trying again.",
      });
    } finally {
      setAdding(false);
    }
  }

  // ========================================
  // Resolve Button Label
  // ========================================

  const added =
    feedback?.status === "success";

  const label =
    !input.success
      ? "Unavailable"
      : adding
        ? "Adding..."
        : cartBusy
          ? "Please Wait..."
          : added
            ? "Add Again"
            : "Add to Cart";

  // ========================================
  // Render Purchase Action
  // ========================================

  return (
    <div className="w-full space-y-2">

      {/* Add to Cart Button */}

      <Button
        type="button"

        size="sm"

        fullWidth

        loading={adding}

        disabled={!canAdd}

        onClick={handleAddToCart}

        aria-label={
          adding
            ? `Adding ${productName} to cart`
            : `Add ${productName} to cart`
        }
      >

        {!adding && (
          <ShoppingCart
            size={15}
            aria-hidden="true"
          />
        )}

        {label}

      </Button>

      {/* Success Feedback */}

      {feedback?.status === "success" && (
        <div
          role="status"

          className="flex items-start gap-1.5 text-[11px] leading-4 text-green-700"
        >
          <CheckCircle2
            size={14}

            className="shrink-0"

            aria-hidden="true"
          />

          <span>
            {feedback.message}
          </span>
        </div>
      )}

      {/* Error Feedback */}

      {feedback?.status === "error" && (
        <div
          role="alert"

          className="flex items-start gap-1.5 break-words text-[11px] leading-4 text-red-700"
        >
          <AlertCircle
            size={14}

            className="shrink-0"

            aria-hidden="true"
          />

          <span>
            {feedback.message}
          </span>
        </div>
      )}

    </div>
  );
}