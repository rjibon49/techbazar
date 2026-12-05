"use client";

import Link from "next/link";

import {
  Minus,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";

import { decode } from "he";

import ProductImage from
  "@/components/product/ProductImage";

import {
  buildProductPath,
} from "@/lib/product-details/paths";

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

interface CartPageItemProps {
  item: CartItem;
}

// ==========================================
// Safe Internal Product URL
// ==========================================

function getCartProductPath(
  permalink: string,
): string | null {
  try {
    const url = new URL(permalink);

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return null;
    }

    const segments =
      url.pathname.split("/").filter(Boolean);

    if (
      segments.length !== 2 ||
      segments[0] !== "product"
    ) {
      return null;
    }

    const slug = segments[1];

    if (!slug) {
      return null;
    }

    return buildProductPath(slug);
  } catch {
    return null;
  }
}

// ==========================================
// Shopping Cart Item
// ==========================================

export default function CartPageItem({
  item,
}: CartPageItemProps) {
  // ========================================
  // Cart Store
  // ========================================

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

  const updateQuantity =
    useCartStore(
      (state) => state.updateQuantity,
    );

  const removeItem =
    useCartStore(
      (state) => state.removeItem,
    );

  // ========================================
  // Mutation Status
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
  // Product Information
  // ========================================

  const productName =
    decode(item.name).trim() ||
    "Product";

  const productPath =
    getCartProductPath(item.permalink);

  const image =
    item.images[0];

  // ========================================
  // Quantity Limits
  // ========================================

  const limits =
    item.quantity_limits;

  const minimum =
    Math.max(1, limits.minimum);

  const maximum =
    Math.min(
      limits.maximum,
      MAX_CART_QUANTITY,
    );

  const step =
    Math.max(1, limits.multiple_of);

  const quantity =
    item.quantity;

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
  // Product Prices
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

  async function handleRemove() {
    if (busy) {
      return;
    }

    await removeItem(item.key);
  }

  // ========================================
  // Cart Item Rendering
  // ========================================

  return (
    <article
      aria-busy={pending}

      className={[
        "grid grid-cols-2 items-center gap-4",
        "border-b border-border p-4",
        "last:border-b-0",
        "lg:grid-cols-[minmax(0,1fr)_110px_116px_110px_36px]",
        removing ? "opacity-60" : "",
      ].join(" ")}
    >

      {/* Product Information */}

      <div className="col-span-2 flex min-w-0 items-start gap-3 lg:col-span-1">

        <div className="w-20 shrink-0 sm:w-24">

          {productPath ? (
            <Link
              href={productPath}
              aria-label={`View ${productName}`}
              className="block rounded-md focus-visible:outline-2 focus-visible:outline-primary"
            >
              <ProductImage
                src={image?.src}

                alt={
                  image?.alt ||
                  productName
                }

                sizes="96px"

                className="rounded-md border border-border"
              />
            </Link>
          ) : (
            <ProductImage
              src={image?.src}

              alt={
                image?.alt ||
                productName
              }

              sizes="96px"

              className="rounded-md border border-border"
            />
          )}

        </div>

        <div className="min-w-0 flex-1">

          <h3 className="break-words text-sm font-semibold leading-6 text-foreground">

            {productPath ? (
              <Link
                href={productPath}
                className="transition-colors hover:text-primary"
              >
                {productName}
              </Link>
            ) : (
              productName
            )}

          </h3>

          {/* Product Variation */}

          {item.variation.length > 0 && (

            <dl className="mt-1 space-y-1 text-xs text-muted">

              {item.variation.map(
                (attribute, index) => (

                  <div
                    key={`${attribute.attribute}:${index}`}
                    className="flex flex-wrap gap-1"
                  >

                    <dt>
                      {decode(attribute.attribute)}:
                    </dt>

                    <dd>
                      {decode(attribute.value)}
                    </dd>

                  </div>

                ),
              )}

            </dl>

          )}

          {/* Product SKU */}

          {item.sku && (

            <p className="mt-1 break-words text-xs text-muted">

              SKU: {item.sku}

            </p>

          )}

          {/* Quantity Restriction */}

          {item.sold_individually && (

            <p className="mt-2 text-xs text-muted">

              Limit one per order.

            </p>

          )}

        </div>

      </div>

      {/* Unit Price */}

      <div className="space-y-1">

        <span className="block text-xs text-muted lg:hidden">

          Unit price

        </span>

        <p className="break-words text-sm font-medium">

          {unitPrice}

        </p>

      </div>

      {/* Quantity Controls */}

      <div className="space-y-1">

        <span className="block text-xs text-muted lg:hidden">

          Quantity

        </span>

        <div
          role="group"

          aria-label={`Quantity for ${productName}`}

          className="inline-flex items-center overflow-hidden rounded-md border border-border"
        >

          <button
            type="button"

            disabled={!canDecrease}

            onClick={decreaseQuantity}

            aria-label={`Decrease quantity of ${productName}`}

            className="flex h-9 w-9 items-center justify-center transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-40"
          >

            <Minus
              size={16}
              aria-hidden="true"
            />

          </button>

          <output
            aria-live="polite"

            className="flex h-9 min-w-9 items-center justify-center border-x border-border px-2 text-sm font-semibold"
          >

            {updating ? (

              <Loader2
                size={16}
                className="animate-spin"
                aria-label="Updating quantity"
              />

            ) : (

              quantity

            )}

          </output>

          <button
            type="button"

            disabled={!canIncrease}

            onClick={increaseQuantity}

            aria-label={`Increase quantity of ${productName}`}

            className="flex h-9 w-9 items-center justify-center transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-40"
          >

            <Plus
              size={16}
              aria-hidden="true"
            />

          </button>

        </div>

      </div>

      {/* Line Total */}

      <div className="space-y-1">

        <span className="block text-xs text-muted lg:hidden">

          Total

        </span>

        <strong className="break-words text-sm font-semibold text-foreground">

          {lineTotal}

        </strong>

      </div>

      {/* Remove Product */}

      <div className="flex justify-end lg:justify-center">

        <button
          type="button"

          disabled={busy}

          onClick={handleRemove}

          aria-label={`Remove ${productName} from cart`}

          className="inline-flex h-9 items-center justify-center gap-2 rounded-md px-2 text-sm text-muted transition-colors hover:bg-red-50 hover:text-danger focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 lg:w-9 lg:px-0"
        >

          {removing ? (

            <Loader2
              size={18}
              className="animate-spin"
              aria-hidden="true"
            />

          ) : (

            <Trash2
              size={18}
              aria-hidden="true"
            />

          )}

          <span className="lg:hidden">

            Remove

          </span>

        </button>

      </div>

    </article>
  );
}