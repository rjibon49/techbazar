"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  Heart,
  Trash2,
  RefreshCw,
  Loader2,
  AlertCircle,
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
  fetchWishlistCatalog,
} from "@/lib/wishlist/catalog-client";

import type {
  WishlistCatalogResponse,
} from "@/lib/wishlist/catalog";

import {
  useAuthStore,
} from "@/stores/auth-store";

import {
  useWishlistStore,
} from "@/stores/wishlist-store";

import {
  useAccountWishlistStore,
} from "@/stores/account-wishlist-store";

import {
  removeStorefrontWishlistItem,
} from "@/lib/wishlist/account-operations";

// ==========================================
// Component Props
// ==========================================

interface AccountWishlistProductListProps {
  onNavigate?: () => void;
}

type CatalogState =
  | {
      key: string;

      status: "ready";

      data: WishlistCatalogResponse;
    }
  | {
      key: string;

      status: "error";
    }
  | null;

// ==========================================
// Customer Wishlist Product List
// ==========================================

export default function
AccountWishlistProductList({
  onNavigate,
}: AccountWishlistProductListProps) {
  const customerId =
    useAuthStore(
      (state) => state.customer?.id,
    );

  const ownerId =
    useAccountWishlistStore(
      (state) => state.ownerId,
    );

  const wishlist =
    useAccountWishlistStore(
      (state) => state.wishlist,
    );

  const status =
    useAccountWishlistStore(
      (state) => state.status,
    );

  const busy =
    useAccountWishlistStore(
      (state) => state.busy,
    );

  const refresh =
    useAccountWishlistStore(
      (state) => state.refresh,
    );

  const execute =
    useAccountWishlistStore(
      (state) => state.execute,
    );

  const guestItems =
    useWishlistStore(
      (state) => state.items,
    );

  const guestHydrated =
    useWishlistStore(
      (state) => state.hydrated,
    );

  const [catalog, setCatalog] =
    useState<CatalogState>(null);

  const [refreshCount, setRefreshCount] =
    useState(0);

  const [feedback, setFeedback] =
    useState<string | null>(null);

  const [failed, setFailed] =
    useState(false);

  const [working, setWorking] =
    useState(false);

  const authorized =
    customerId !== undefined &&

    customerId === ownerId &&

    wishlist?.ownerId === customerId &&

    status === "ready";

  const ids =
    authorized

      ? wishlist.items
          .map((item) => item.id)
          .join(",")

      : "";

  const requestKey =
    `${customerId}:${wishlist?.scope ?? ""}:${ids}:${refreshCount}`;

  // ========================================
  // Retrieve Current Product Metadata
  // ========================================

  useEffect(() => {
    if (!authorized || !ids) {
      return;
    }

    const controller =
      new AbortController();

    async function load() {
      try {
        const data =
          await fetchWishlistCatalog(
            ids.split(",").map(Number),

            controller.signal,
          );

        if (!controller.signal.aborted) {
          setCatalog({
            key: requestKey,

            status: "ready",

            data,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setCatalog({
            key: requestKey,

            status: "error",
          });
        }
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [
    authorized,
    ids,
    requestKey,
  ]);

  // ========================================
  // Refresh Wishlist
  // ========================================

  async function handleRefresh() {
    setFeedback(null);

    const result =
      await refresh();

    if (!result.success) {
      setFailed(true);

      setFeedback(
        "Unable to refresh your wishlist.",
      );

      return;
    }

    setRefreshCount(
      (value) => value + 1,
    );
  }

  // ========================================
  // Remove Product
  // ========================================

  async function handleRemove(
    productId: number,
  ) {
    if (busy || working) {
      return;
    }

    setWorking(true);

    setFeedback(null);

    try {
      const result =
        await removeStorefrontWishlistItem(
          productId,
        );

      setFailed(!result.success);

      setFeedback(
        result.success
          ? "Product removed from wishlist."
          : result.message,
      );
    } finally {
      setWorking(false);
    }
  }

  // ========================================
  // Explicit Guest Wishlist Import
  // ========================================

  async function handleImport() {
    if (
      !authorized ||
      busy ||
      working ||
      !guestHydrated ||
      guestItems.length === 0
    ) {
      return;
    }

    setWorking(true);

    setFeedback(null);

    try {
      const result =
        await execute({
          action: "merge",

          productIds:
            guestItems.map(
              (item) => item.id,
            ),
        });

      setFailed(!result.success);

      setFeedback(
        result.success

          ? "Browser wishlist copied to your account."

          : result.code ===
              "ACCOUNT_WISHLIST_LIMIT_EXCEEDED"

            ? "Your account wishlist can contain up to 100 products."

            : "Unable to import your browser wishlist. Refresh and try again.",
      );
    } finally {
      setWorking(false);
    }
  }

  // ========================================
  // Loading and Error States
  // ========================================

  if (status === "error") {
    return (
      <div
        className="space-y-3 rounded-md border border-border p-4"
      >
        <p
          role="alert"
          className="flex items-center gap-2 text-sm text-red-600"
        >
          <AlertCircle size={18} />

          Unable to load your account wishlist.
        </p>

        <button
          type="button"

          disabled={busy}

          onClick={handleRefresh}

          className="rounded-md border border-border px-4 py-2 text-sm font-semibold"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!authorized || !wishlist) {
    return (
      <div
        role="status"

        className="flex min-h-40 items-center justify-center gap-2 text-sm text-muted"
      >
        <Loader2
          size={20}
          className="animate-spin"
        />

        Loading your wishlist...
      </div>
    );
  }

  const currentCatalog =
    catalog?.key === requestKey

      ? catalog

      : null;

  const products =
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

  const catalogFailed =
    currentCatalog?.status === "error";

  const catalogLoading =
    wishlist.items.length > 0 &&
    currentCatalog === null;

  const guestImportCount =
    guestItems.filter(
      (item) =>
        !wishlist.items.some(
          (saved) =>
            saved.id === item.id,
        ),
    ).length;

  return (
    <div className="space-y-4">

      {/* Browser Wishlist Import */}

      {guestHydrated &&
        guestImportCount > 0 && (
          <div className="space-y-3 rounded-md border border-border bg-surface p-4">

            <p className="text-sm font-semibold">
              Browser Wishlist
            </p>

            <p className="text-xs leading-5 text-muted">
              You have {guestImportCount} additional
              saved products on this browser.
              Copy them to your account if you wish.
            </p>

            <button
              type="button"

              disabled={busy || working}

              onClick={handleImport}

              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              Import Browser Wishlist
            </button>

          </div>
        )}

      {/* Operation Feedback */}

      {feedback && (
        <p
          role={failed ? "alert" : "status"}

          className={
            failed
              ? "text-sm text-red-600"
              : "text-sm text-green-700"
          }
        >
          {feedback}
        </p>
      )}

      {/* Wishlist Header */}

      <div className="flex items-center justify-between gap-3">

        <span className="text-sm font-medium">

          {wishlist.items.length} saved{" "}

          {wishlist.items.length === 1
            ? "product"
            : "products"}

        </span>

        <button
          type="button"

          disabled={busy || working}

          onClick={handleRefresh}

          className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-xs font-semibold"
        >
          <RefreshCw size={15} />

          Refresh
        </button>

      </div>

      {catalogFailed && (
        <p
          role="alert"

          className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800"
        >
          Current product information could not be loaded.
          Your saved products have not been deleted.
        </p>
      )}

      {/* Empty Wishlist */}

      {wishlist.items.length === 0 && (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-lg border border-border p-5 text-center">

          <Heart
            size={36}
            className="text-muted"
          />

          <h3 className="font-semibold">
            Your wishlist is empty
          </h3>

          <Link
            href="/shop"

            onClick={onNavigate}

            className="text-sm font-medium text-primary"
          >
            Continue Shopping
          </Link>

        </div>
      )}

      {/* Saved Products */}

      {wishlist.items.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-border">

          {wishlist.items.map((item) => {
            const product =
              products.get(item.id);

            const name =
              product

                ? decode(product.name)

                : `Product #${item.id}`;

            const path =
              product

                ? buildProductPath(
                    product.slug,
                  )

                : null;

            const image =
              product?.images?.[0];

            const pricing =
              product

                ? getProductPricing(product)

                : null;

            const price =
              pricing &&

              pricing.currentMinor !== null &&

              pricing.currency !== null

                ? formatProductAmount(
                    pricing.currentMinor,

                    pricing.currency,
                  )

                : null;

            return (
              <article
                key={item.id}

                className="flex min-w-0 items-start gap-3 border-b border-border p-4 last:border-b-0"
              >

                <div className="w-20 shrink-0 sm:w-24">

                  <ProductImage
                    src={image?.src}

                    alt={image?.alt || name}

                    sizes="96px"

                    className="rounded-md border border-border"
                  />

                </div>

                <div className="min-w-0 flex-1 space-y-2">

                  <h3 className="break-words text-sm font-semibold">

                    {path ? (
                      <Link
                        href={path}

                        onClick={onNavigate}

                        className="hover:text-primary"
                      >
                        {name}
                      </Link>
                    ) : name}

                  </h3>

                  {price && (
                    <p className="text-sm font-semibold">
                      {price}
                    </p>
                  )}

                  {!product && (
                    <p className="text-xs text-muted">

                      {catalogLoading
                        ? "Loading product information..."

                        : catalogFailed
                          ? "Product information unavailable."

                          : "This product is currently unavailable."}

                    </p>
                  )}

                  {path && (
                    <Link
                      href={path}

                      onClick={onNavigate}

                      className="inline-flex rounded-md border border-border px-3 py-2 text-xs font-semibold hover:text-primary"
                    >
                      View Product
                    </Link>
                  )}

                </div>

                <button
                  type="button"

                  disabled={busy || working}

                  onClick={() =>
                    void handleRemove(item.id)
                  }

                  aria-label={`Remove ${name}`}

                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  <Trash2 size={17} />
                </button>

              </article>
            );
          })}

        </div>
      )}

      <p className="text-xs leading-5 text-muted">
        Your account wishlist is saved securely
        and can be accessed from other devices.
        Product prices and availability may change.
      </p>

    </div>
  );
}