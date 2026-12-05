"use client";

import {
  Minus,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";

import ProductImage from
  "@/components/product/ProductImage";

import {
  formatCartAmount,
} from "@/lib/cart/format";

import {
  MAX_CART_QUANTITY,
} from "@/lib/cart/mutation-schemas";

import type {
  CartItem,
} from "@/lib/cart/schemas";

import {
  useCartStore,
  selectCartIsBusy,
} from "@/stores/cart-store";

// ==========================================
// Component Props
// ==========================================

interface CartDrawerItemProps {
  item: CartItem;
}

// ==========================================
// Cart Drawer Item
// ==========================================

export default function CartDrawerItem({
  item,
}: CartDrawerItemProps) {
  const updateQuantity =
    useCartStore(
      (state) => state.updateQuantity,
    );

  const removeItem =
    useCartStore(
      (state) => state.removeItem,
    );

  const busy =
    useCartStore(selectCartIsBusy);

  const pendingItemKey =
    useCartStore(
      (state) => state.pendingItemKey,
    );

  const activeMutation =
    useCartStore(
      (state) => state.activeMutation,
    );

  // ========================================
  // Item Mutation Status
  // ========================================

  const pending =
    pendingItemKey === item.key;

  const updating =
    pending &&
    activeMutation === "update";

  const removing =
    pending &&
    activeMutation === "remove";

  // ========================================
  // Quantity Limits
  // ========================================

  const limits =
    item.quantity_limits;

  const quantity =
    item.quantity;

  const minimum =
    Math.max(1, limits.minimum);

  const maximum =
    Math.min(
      limits.maximum,
      MAX_CART_QUANTITY,
    );

  const step =
    Math.max(1, limits.multiple_of);

  const nextDecrease =
    quantity - step;

  const nextIncrease =
    quantity + step;

  const canDecrease =
    !busy &&
    limits.editable &&
    !item.sold_individually &&
    nextDecrease >= minimum;

  const canIncrease =
    !busy &&
    limits.editable &&
    !item.sold_individually &&
    nextIncrease <= maximum;

  // ========================================
  // Product Image
  // ========================================

  const image =
    item.images[0];

  // ========================================
  // Currency Display
  // ========================================

  const unitPrice =
    formatCartAmount(
      item.prices.price,
      item.prices,
    );

  const lineTotal =
    formatCartAmount(
      item.totals.line_total,
      item.totals,
    );

  // ========================================
  // Quantity Actions
  // ========================================

  async function decreaseQuantity() {
    if (!canDecrease) {
      return;
    }

    await updateQuantity(
      item.key,
      nextDecrease,
    );
  }

  async function increaseQuantity() {
    if (!canIncrease) {
      return;
    }

    await updateQuantity(
      item.key,
      nextIncrease,
    );
  }

  // ========================================
  // Remove Cart Item
  // ========================================

  async function handleRemove() {
    if (busy) {
      return;
    }

    await removeItem(item.key);
  }

  // ========================================
  // Item Rendering
  // ========================================

  return (
    <article
      aria-busy={pending}
      className={[
        "flex items-start gap-3",
        "border-b border-border py-4",
        "last:border-b-0",
        removing ? "opacity-60" : "",
      ].join(" ")}
    >

      {/* Product Image */}

      <div className="w-20 shrink-0">

        <ProductImage
          src={image?.src}

          alt={
            image?.alt ||
            item.name
          }

          sizes="80px"

          className="rounded-md border border-border"
        />

      </div>

      {/* Product Information */}

      <div className="min-w-0 flex-1">

        <div className="flex items-start justify-between gap-2">

          <h3 className="break-words text-sm font-semibold leading-5 text-foreground">

            {item.name}

          </h3>

          {/* Remove Button */}

          <button
            type="button"

            disabled={busy}

            onClick={handleRemove}

            aria-label={`Remove ${item.name} from cart`}

            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-red-50 hover:text-danger disabled:opacity-50"
          >

            {removing ? (

              <Loader2
                size={17}
                className="animate-spin"
                aria-hidden="true"
              />

            ) : (

              <Trash2
                size={17}
                aria-hidden="true"
              />

            )}

          </button>

        </div>

        {/* Selected Variation Attributes */}

        {item.variation.length > 0 && (

          <dl className="mt-1 space-y-0.5 text-xs text-muted">

            {item.variation.map(
              (attribute, index) => (

                <div
                  key={`${attribute.attribute}:${index}`}
                  className="flex flex-wrap gap-1"
                >

                  <dt>
                    {attribute.attribute}:
                  </dt>

                  <dd>
                    {attribute.value}
                  </dd>

                </div>

              ),
            )}

          </dl>

        )}

        {/* SKU */}

        {item.sku && (

          <p className="mt-1 break-words text-xs text-muted">

            SKU: {item.sku}

          </p>

        )}

        {/* Unit Price */}

        <p className="mt-1.5 text-xs text-muted">

          {unitPrice} per item

        </p>

        {/* Quantity and Line Total */}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">

          <div
            role="group"

            aria-label={`Quantity for ${item.name}`}

            className="inline-flex items-center overflow-hidden rounded-md border border-border"
          >

            <button
              type="button"

              onClick={decreaseQuantity}

              disabled={!canDecrease}

              aria-label={`Decrease quantity of ${item.name}`}

              className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-slate-100 disabled:opacity-40"
            >

              <Minus
                size={15}
                aria-hidden="true"
              />

            </button>

            <output
              aria-live="polite"

              className="flex h-8 min-w-9 items-center justify-center border-x border-border px-2 text-xs font-semibold"
            >

              {updating ? (

                <Loader2
                  size={14}
                  className="animate-spin"
                  aria-label="Updating quantity"
                />

              ) : (

                quantity

              )}

            </output>

            <button
              type="button"

              onClick={increaseQuantity}

              disabled={!canIncrease}

              aria-label={`Increase quantity of ${item.name}`}

              className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-slate-100 disabled:opacity-40"
            >

              <Plus
                size={15}
                aria-hidden="true"
              />

            </button>

          </div>

          {/* Server-calculated Line Total */}

          <strong className="text-sm font-semibold text-foreground">

            {lineTotal}

          </strong>

        </div>

        {/* Individually Sold Products */}

        {item.sold_individually && (

          <p className="mt-2 text-xs text-muted">

            Limit one per order.

          </p>

        )}

      </div>

    </article>
  );
}