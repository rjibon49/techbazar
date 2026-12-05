"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  Heart,
  Trash2,
  ShoppingCart,
  Loader2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import { decode } from "he";

import ProductImage from
  "@/components/product/ProductImage";

import {
  buildProductPath,
} from "@/lib/product-details/paths";

import {
  getProductPricing,
  formatProductAmount,
} from "@/lib/product-details/pricing";

import {
  getProductInventory,
} from "@/lib/product-details/inventory";

import {
  getProductQuantityLimits,
} from "@/lib/product-details/quantity";

import {
  addCartItemSchema,
} from "@/lib/cart/mutation-schemas";

import {
  wishlistCatalogResponseSchema,
  type WishlistCatalogResponse,
} from "@/lib/wishlist/catalog";

import type {
  WishlistItem,
} from "@/lib/wishlist/schemas";

import type {
  WooProduct,
} from "@/types/woocommerce";

import {
  useWishlistStore,
  selectWishlistItems,
  selectWishlistHydrated,
} from "@/stores/wishlist-store";

import {
  useCartStore,
  selectCartIsBusy,
} from "@/stores/cart-store";

// ==========================================
// Component Props
// ==========================================

interface WishlistProductListProps {
  variant?: "page" | "drawer";

  onNavigate?: () => void;
}

interface WishlistRowProps {
  item: WishlistItem;

  product?: WooProduct;

  loading: boolean;

  unavailable: boolean;

  onNavigate?: () => void;
}

// ==========================================
// Wishlist Catalog State
// ==========================================

type CatalogState =
  | {
      status: "ready";
      key: string;
      data: WishlistCatalogResponse;
    }
  | {
      status: "error";
      key: string;
    }
  | null;

// ==========================================
// Shared Button Classes
// ==========================================

const actionClassName =
  "inline-flex items-center justify-center gap-2 rounded-md border border-border px-3 py-2 text-xs font-semibold transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50";

// ==========================================
// Wishlist Product Row
// ==========================================

function WishlistRow({
  item,
  product,
  loading,
  unavailable,
  onNavigate,
}: WishlistRowProps) {
  const [adding, setAdding] =
    useState(false);

  const [feedback, setFeedback] =
    useState<string | null>(null);

  const [failed, setFailed] =
    useState(false);

  const cartBusy =
    useCartStore(selectCartIsBusy);

  const addItem =
    useCartStore(
      (state) => state.addItem,
    );

  const removeItem =
    useWishlistStore(
      (state) => state.removeItem,
    );

  // ========================================
  // Current Product Data
  // ========================================

  const pricing =
    product
      ? getProductPricing(product)
      : null;

  const inventory =
    product
      ? getProductInventory(product)
      : null;

  const limits =
    product
      ? getProductQuantityLimits(product)
      : null;

  const image =
    product?.images?.[0] ??
    item.image;

  const name =
    decode(
      product?.name ??
      item.name,
    );

  const productPath =
    buildProductPath(
      product?.slug ??
      item.slug,
    );

  const hasPrice =
    pricing !== null &&
    pricing.currentMinor !== null &&
    pricing.currency !== null;

  const price =
    pricing &&
    pricing.currentMinor !== null &&
    pricing.currency !== null
      ? formatProductAmount(
          pricing.currentMinor,
          pricing.currency,
        )
      : null;

  const available =
    inventory !== null &&
    inventory.isPurchasable &&
    (
      inventory.isInStock ||
      inventory.isOnBackorder
    );

  const simple =
    product?.type === "simple" &&
    product.has_options !== true;

  const canAdd =
    product !== undefined &&
    !loading &&
    !unavailable &&
    available &&
    simple &&
    hasPrice &&
    limits !== null &&
    !adding &&
    !cartBusy;

  // ========================================
  // Remove Wishlist Product
  // ========================================

  function handleRemove() {
    const result =
      removeItem(item.id);

    if (!result.success) {
      setFailed(true);

      setFeedback(
        result.message,
      );
    }
  }

  // ========================================
  // Add Wishlist Product to Cart
  // ========================================

  async function handleAddToCart() {
    if (
      !canAdd ||
      !product ||
      !limits
    ) {
      return;
    }

    const parsed =
      addCartItemSchema.safeParse({
        id: product.id,

        quantity:
          limits.minimum,
      });

    if (!parsed.success) {
      setFailed(true);

      setFeedback(
        "Invalid product quantity.",
      );

      return;
    }

    setAdding(true);
    setFeedback(null);

    try {
      const result =
        await addItem(parsed.data);

      setFailed(
        !result.success,
      );

      setFeedback(
        result.success
          ? "Product added to your cart."
          : result.message,
      );
    } catch {
      setFailed(true);

      setFeedback(
        "Unable to add the product. Please review your cart.",
      );
    } finally {
      setAdding(false);
    }
  }

  // ========================================
  // Product Availability Label
  // ========================================

  const availabilityLabel =
    loading
      ? "Checking availability..."
      : unavailable
        ? "Product unavailable"
        : !product
          ? "Availability not verified"
          : inventory?.isOnBackorder
            ? "Available on backorder"
            : available
              ? "In Stock"
              : "Currently unavailable";

  // ========================================
  // Render Wishlist Product
  // ========================================

  return (
    <article
      className="flex min-w-0 items-start gap-3 border-b border-border p-4 last:border-b-0"
    >
      {/* Product Image */}

      <div className="w-20 shrink-0 sm:w-24">
        {productPath && !unavailable ? (
          <Link
            href={productPath}
            onClick={onNavigate}
          >
            <ProductImage
              src={image?.src}

              alt={
                image?.alt ||
                name
              }

              sizes="96px"

              className="rounded-md border border-border"
            />
          </Link>
        ) : (
          <ProductImage
            src={image?.src}
            alt={name}
            sizes="96px"
            className="rounded-md border border-border"
          />
        )}
      </div>

      {/* Product Details */}

      <div className="min-w-0 flex-1">

        <h3 className="break-words text-sm font-semibold leading-6">
          {productPath && !unavailable ? (
            <Link
              href={productPath}

              onClick={onNavigate}

              className="hover:text-primary"
            >
              {name}
            </Link>
          ) : (
            name
          )}
        </h3>

        {(product?.sku || item.sku) && (
          <p className="mt-1 text-xs text-muted">
            SKU: {product?.sku || item.sku}
          </p>
        )}

        {/* Current Price */}

        <p className="mt-2 text-sm font-semibold text-foreground">
          {loading
            ? "Checking price..."
            : price ??
              "Price unavailable"}
        </p>

        {/* Availability */}

        <p
          className={[
            "mt-1 text-xs",

            !loading &&
            available
              ? "text-success"
              : "text-muted",
          ].join(" ")}
        >
          {availabilityLabel}
        </p>

        {/* Purchase Actions */}

        <div className="mt-3 flex flex-wrap gap-2">

          {simple && available && (
            <button
              type="button"

              disabled={!canAdd}

              onClick={handleAddToCart}

              className={actionClassName}
            >
              {adding ? (
                <Loader2
                  size={15}
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <ShoppingCart
                  size={15}
                  aria-hidden="true"
                />
              )}

              {adding
                ? "Adding..."
                : "Add to Cart"}
            </button>
          )}

          {productPath &&
            !unavailable && (
              <Link
                href={productPath}

                onClick={onNavigate}

                className={actionClassName}
              >
                {product?.type === "variable"
                  ? "View Options"
                  : "View Product"}

                <ArrowRight
                  size={14}
                  aria-hidden="true"
                />
              </Link>
          )}

        </div>

        {/* Purchase Feedback */}

        {feedback && (
          <p
            role={
              failed
                ? "alert"
                : "status"
            }

            className={[
              "mt-2 text-xs",

              failed
                ? "text-red-700"
                : "text-green-700",
            ].join(" ")}
          >
            {feedback}
          </p>
        )}
      </div>

      {/* Remove Product */}

      <button
        type="button"

        onClick={handleRemove}

        aria-label={`Remove ${name} from wishlist`}

        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-red-50 hover:text-red-600"
      >
        <Trash2
          size={18}
          aria-hidden="true"
        />
      </button>
    </article>
  );
}

// ==========================================
// Main Wishlist Product List
// ==========================================

export default function WishlistProductList({
  variant = "page",
  onNavigate,
}: WishlistProductListProps) {
  const items =
    useWishlistStore(
      selectWishlistItems,
    );

  const hydrated =
    useWishlistStore(
      selectWishlistHydrated,
    );

  const storageError =
    useWishlistStore(
      (state) => state.error,
    );

  const hydrate =
    useWishlistStore(
      (state) => state.hydrate,
    );

  const clearWishlist =
    useWishlistStore(
      (state) => state.clearWishlist,
    );

  const [catalog, setCatalog] =
    useState<CatalogState>(null);

  const [refreshCount, setRefreshCount] =
    useState(0);

  const [confirmClear, setConfirmClear] =
    useState(false);

  const [clearError, setClearError] =
    useState<string | null>(null);

  // ========================================
  // Stable Catalog Request
  // ========================================

  const ids =
    items
      .map((item) => item.id)
      .sort((a, b) => a - b)
      .join(",");

  const requestKey =
    `${ids}:${refreshCount}`;

  // ========================================
  // Fetch Current WooCommerce Products
  // ========================================

  useEffect(() => {
    if (!hydrated || !ids) {
      return;
    }

    const controller =
      new AbortController();

    async function loadProducts() {
      try {
        const response =
          await fetch(
            `/api/wishlist/products?ids=${encodeURIComponent(ids)}`,
            {
              headers: {
                "X-TechBazar-Wishlist": "1",
              },

              credentials: "same-origin",

              cache: "no-store",

              signal: controller.signal,
            },
          );

        if (!response.ok) {
          throw new Error(
            "Wishlist lookup failed",
          );
        }

        const payload: unknown =
          await response.json();

        const parsed =
          wishlistCatalogResponseSchema
            .safeParse(payload);

        if (!parsed.success) {
          throw new Error(
            "Invalid wishlist response",
          );
        }

        if (!controller.signal.aborted) {
          setCatalog({
            status: "ready",

            key: requestKey,

            data: parsed.data,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setCatalog({
            status: "error",

            key: requestKey,
          });
        }
      }
    }

    void loadProducts();

    return () => {
      controller.abort();
    };
  }, [
    hydrated,
    ids,
    requestKey,
  ]);

  // ========================================
  // Current Lookup State
  // ========================================

  const currentCatalog =
    catalog?.key === requestKey
      ? catalog
      : null;

  const loading =
    hydrated &&
    items.length > 0 &&
    currentCatalog === null;

  const lookupFailed =
    currentCatalog?.status === "error";

  const productMap =
    new Map(
      currentCatalog?.status === "ready"
        ? currentCatalog.data.products.map(
            (product) => [
              product.id,
              product,
            ] as const,
          )
        : [],
    );

  const unavailableIds =
    new Set(
      currentCatalog?.status === "ready"
        ? currentCatalog.data.unavailableIds
        : [],
    );

  // ========================================
  // Clear Wishlist
  // ========================================

  function handleClearWishlist() {
    const result =
      clearWishlist();

    if (!result.success) {
      setClearError(
        result.message,
      );

      return;
    }

    setClearError(null);
    setConfirmClear(false);
  }

  // ========================================
  // Initial Loading
  // ========================================

  if (!hydrated) {
    return (
      <div
        role="status"
        className="flex min-h-48 flex-col items-center justify-center gap-3"
      >
        <Loader2
          size={28}
          className="animate-spin text-primary"
        />

        <p className="text-sm text-muted">
          Loading your wishlist...
        </p>
      </div>
    );
  }

  // ========================================
  // Main Render
  // ========================================

  return (
    <div className="space-y-4">

      {/* Storage Errors */}

      {storageError && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <p>{storageError}</p>

          <button
            type="button"
            className="mt-2 font-semibold underline"

            onClick={() =>
              hydrate(true)
            }
          >
            Retry
          </button>

          <button
            type="button"
            className="ml-3 font-semibold underline"

            onClick={() =>
              setConfirmClear(true)
            }
          >
            Reset Wishlist
          </button>
        </div>
      )}

      {/* Catalog Lookup Failure */}

      {lookupFailed && (
        <div
          role="alert"

          className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          <div>
            Current product information
            could not be retrieved.

            <button
              type="button"

              onClick={() =>
                setRefreshCount(
                  (value) => value + 1,
                )
              }

              className="mt-2 block font-semibold underline"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Empty Wishlist */}

      {items.length === 0 && (
        <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-lg border border-border p-5 text-center">
          <Heart
            size={40}
            strokeWidth={1.5}
            className="text-muted"
          />

          <h2 className="text-lg font-semibold">
            Your wishlist is empty
          </h2>

          <p className="text-sm text-muted">
            Save products you like and
            find them here later.
          </p>

          <Link
            href="/shop"

            onClick={onNavigate}

            className={actionClassName}
          >
            Explore Products

            <ArrowRight size={15} />
          </Link>
        </div>
      )}

      {/* Saved Products */}

      {items.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p
              aria-live="polite"

              className="text-sm text-muted"
            >
              {items.length} saved{" "}

              {items.length === 1
                ? "product"
                : "products"}
            </p>

            <button
              type="button"

              disabled={loading}

              onClick={() =>
                setRefreshCount(
                  (value) => value + 1,
                )
              }

              className={actionClassName}
            >
              <RefreshCw
                size={15}

                className={
                  loading
                    ? "animate-spin"
                    : undefined
                }
              />

              Refresh
            </button>
          </div>

          <div
            aria-busy={loading}

            className={[
              "overflow-hidden rounded-lg",
              "border border-border bg-surface",

              variant === "page"
                ? "w-full"
                : "w-full",
            ].join(" ")}
          >
            {items.map((item) => (
              <WishlistRow
                key={item.id}

                item={item}

                product={
                  productMap.get(item.id)
                }

                unavailable={
                  unavailableIds.has(
                    item.id,
                  )
                }

                loading={loading}

                onNavigate={onNavigate}
              />
            ))}
          </div>

          <button
            type="button"

            onClick={() =>
              setConfirmClear(true)
            }

            className="text-sm font-medium text-red-600 hover:underline"
          >
            Clear Wishlist
          </button>
        </>
      )}

      {/* Clear Wishlist Confirmation */}

      {confirmClear && (
        <div className="space-y-3 rounded-md border border-border p-4">
          <p className="text-sm font-semibold">
            Remove all saved products?
          </p>

          <p className="text-xs text-muted">
            This will clear your wishlist
            on this browser.
          </p>

          <div className="flex gap-2">
            <button
              type="button"

              onClick={handleClearWishlist}

              className="rounded-md bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              Clear All
            </button>

            <button
              type="button"

              onClick={() =>
                setConfirmClear(false)
              }

              className={actionClassName}
            >
              Cancel
            </button>
          </div>

          {clearError && (
            <p
              role="alert"

              className="text-xs text-red-700"
            >
              {clearError}
            </p>
          )}
        </div>
      )}

    </div>
  );
}