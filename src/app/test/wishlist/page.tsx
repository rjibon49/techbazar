"use client";

import {
  useState,
} from "react";

import {
  useWishlistStore,
  selectWishlistItems,
  selectWishlistCount,
  selectWishlistHydrated,
} from "@/stores/wishlist-store";

import type {
  WishlistProductInput,
} from "@/lib/wishlist/schemas";

// ==========================================
// Temporary Wishlist Test Products
// ==========================================

const TEST_PRODUCT_ONE:
  WishlistProductInput = {
    id: 999900001,

    slug:
      "wishlist-test-arduino",

    name:
      "Arduino Test Product",

    type: "simple",

    image: null,

    sku: "TEST-ARD-001",
  };

const TEST_PRODUCT_TWO:
  WishlistProductInput = {
    id: 999900002,

    slug:
      "wishlist-test-esp32",

    name:
      "ESP32 Test Product",

    type: "variable",

    image: null,

    sku: "TEST-ESP-002",
  };

// ==========================================
// Temporary Wishlist Foundation Test
// ==========================================

export default function WishlistTestPage() {
  const [result, setResult] =
    useState("");

  const items =
    useWishlistStore(
      selectWishlistItems,
    );

  const count =
    useWishlistStore(
      selectWishlistCount,
    );

  const hydrated =
    useWishlistStore(
      selectWishlistHydrated,
    );

  const status =
    useWishlistStore(
      (state) => state.status,
    );

  const error =
    useWishlistStore(
      (state) => state.error,
    );

  const addItem =
    useWishlistStore(
      (state) => state.addItem,
    );

  const removeItem =
    useWishlistStore(
      (state) => state.removeItem,
    );

  const toggleItem =
    useWishlistStore(
      (state) => state.toggleItem,
    );

  const clearWishlist =
    useWishlistStore(
      (state) =>
        state.clearWishlist,
    );

  const hydrate =
    useWishlistStore(
      (state) => state.hydrate,
    );

  const buttonClassName =
    "rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-slate-100 disabled:opacity-50";

  function showResult(
    value: unknown,
  ) {
    setResult(
      JSON.stringify(
        value,
        null,
        2,
      ),
    );
  }

  // ========================================
  // Development-only Test Page
  // ========================================

  if (
    process.env.NODE_ENV !==
    "development"
  ) {
    return null;
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">

      <h1 className="text-2xl font-bold">

        Wishlist Foundation Test

      </h1>

      {/* Wishlist Status */}

      <div className="space-y-2 rounded-lg border border-border p-5">

        <p>
          Hydrated: {String(hydrated)}
        </p>

        <p>
          Status: {status}
        </p>

        <p>
          Total Products: {count}
        </p>

        <p>
          Error: {error ?? "None"}
        </p>

      </div>

      {/* Test Actions */}

      <div className="flex flex-wrap gap-3">

        <button
          type="button"
          disabled={!hydrated}
          className={buttonClassName}
          onClick={() =>
            showResult(
              addItem(
                TEST_PRODUCT_ONE,
              ),
            )
          }
        >

          Add Arduino

        </button>

        <button
          type="button"
          disabled={!hydrated}
          className={buttonClassName}
          onClick={() =>
            showResult(
              addItem(
                TEST_PRODUCT_TWO,
              ),
            )
          }
        >

          Add ESP32

        </button>

        <button
          type="button"
          disabled={!hydrated}
          className={buttonClassName}
          onClick={() =>
            showResult(
              toggleItem(
                TEST_PRODUCT_ONE,
              ),
            )
          }
        >

          Toggle Arduino

        </button>

        <button
          type="button"
          disabled={!hydrated}
          className={buttonClassName}
          onClick={() =>
            showResult(
              removeItem(
                TEST_PRODUCT_ONE.id,
              ),
            )
          }
        >

          Remove Arduino

        </button>

        <button
          type="button"
          className={buttonClassName}
          onClick={() =>
            hydrate(true)
          }
        >

          Refresh Wishlist

        </button>

        <button
          type="button"
          disabled={!hydrated}
          className={buttonClassName}
          onClick={() =>
            showResult(
              clearWishlist(),
            )
          }
        >

          Clear Wishlist

        </button>

        <button
          type="button"
          disabled={!hydrated}
          className={buttonClassName}
          onClick={() =>
            showResult(
              addItem({
                ...TEST_PRODUCT_ONE,
                id: -1,
              }),
            )
          }
        >

          Test Invalid Product

        </button>

      </div>

      {/* Operation Result */}

      {result && (
        <pre className="overflow-auto rounded-lg border border-border p-4 text-xs">

          {result}

        </pre>
      )}

      {/* Saved Products */}

      <section className="space-y-3">

        <h2 className="text-lg font-semibold">

          Saved Products

        </h2>

        {items.length === 0 && (
          <p>
            Wishlist is empty.
          </p>
        )}

        {items.map((item) => (

          <article
            key={item.id}

            className="space-y-1 rounded-md border border-border p-4"
          >

            <h3 className="font-semibold">
              {item.name}
            </h3>

            <p className="text-xs text-muted">
              ID: {item.id}
            </p>

            <p className="text-xs text-muted">
              Type: {item.type}
            </p>

            <p className="text-xs text-muted">
              Added: {item.addedAt}
            </p>

          </article>

        ))}

      </section>

      {/* Raw Wishlist State */}

      <pre className="max-h-96 overflow-auto rounded-lg border border-border p-4 text-xs">

        {JSON.stringify(
          items,
          null,
          2,
        )}

      </pre>

    </main>
  );
}