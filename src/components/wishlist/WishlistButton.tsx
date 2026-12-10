"use client";

import {
  useState,
  useRef,
} from "react";

import {
  Heart,
} from "lucide-react";

import type {
  WishlistProductInput,
} from "@/lib/wishlist/schemas";

import {
  useWishlistStore,
  selectWishlistHydrated,
} from "@/stores/wishlist-store";

import {
  ACCOUNT_WISHLIST_UI_ENABLED,
} from "@/lib/wishlist/account-config";

import {
  useStorefrontWishlistHasItem,
  useStorefrontWishlistBusy,
} from "@/lib/wishlist/account-hooks";

import {
  toggleStorefrontWishlist,
} from "@/lib/wishlist/account-operations";

// ==========================================
// Component Props
// ==========================================

interface WishlistButtonProps {
  product:
    WishlistProductInput | null;

  variant?: "icon" | "full";

  className?: string;
}

// ==========================================
// Wishlist Toggle Button
// ==========================================

export default function WishlistButton({
  product,

  variant = "icon",

  className = "",
}: WishlistButtonProps) {
  const [feedback, setFeedback] =
    useState<string | null>(null);

  const [failed, setFailed] =
    useState(false);

  const [working, setWorking] =
    useState(false);

  const operationRef =
    useRef(false);

  const hydrated =
    useWishlistStore(
      selectWishlistHydrated,
    );

  const guestSelected =
    useWishlistStore(
      (state) =>
        product !== null &&

        state.items.some(
          (item) =>
            item.id === product.id,
        ),
    );

  const accountSelected =
    useStorefrontWishlistHasItem(
      product?.id ?? 0,
    );

  const accountBusy =
    useStorefrontWishlistBusy();

  const selected =
    ACCOUNT_WISHLIST_UI_ENABLED

      ? accountSelected

      : guestSelected;

  const disabled =
    product === null ||

    !hydrated ||

    working ||

    (
      ACCOUNT_WISHLIST_UI_ENABLED &&
      accountBusy
    );

  const label =
    selected
      ? "Remove from Wishlist"
      : "Add to Wishlist";

  // ========================================
  // Toggle Saved Product
  // ========================================

  async function handleToggle(
    event: React.MouseEvent<HTMLButtonElement>,
  ) {
    event.preventDefault();

    event.stopPropagation();

    if (
      disabled ||

      !product ||

      operationRef.current
    ) {
      return;
    }

    operationRef.current = true;

    setWorking(true);

    setFeedback(null);

    try {
      const result =
        ACCOUNT_WISHLIST_UI_ENABLED

          ? await toggleStorefrontWishlist(
              product,
            )

          : useWishlistStore
              .getState()
              .toggleItem(product);

      if (!result.success) {
        setFailed(true);

        setFeedback(
          result.message,
        );

        return;
      }

      setFailed(false);

      setFeedback(
        result.action === "removed"

          ? "Product removed from wishlist."

          : "Product saved to wishlist.",
      );
    } catch {
      setFailed(true);

      setFeedback(
        "Unable to update your wishlist.",
      );
    } finally {
      operationRef.current = false;

      setWorking(false);
    }
  }

  // ========================================
  // Button Presentation
  // ========================================

  const defaultClasses =
    variant === "icon"

      ? [
          "inline-flex h-9 w-9",
          "items-center justify-center",
          "rounded-full border border-border",
          "bg-surface transition-colors",
        ].join(" ")

      : [
          "inline-flex w-full",
          "items-center justify-center gap-2",
          "rounded-md border border-border",
          "px-4 py-3 text-sm font-semibold",
          "transition-colors",
        ].join(" ");

  return (
    <div
      className={
        variant === "full"
          ? "w-full"
          : "relative inline-flex"
      }
    >
      <button
        type="button"

        disabled={disabled}

        aria-label={label}

        aria-pressed={selected}

        aria-busy={working}

        title={label}

        onClick={handleToggle}

        className={[
          defaultClasses,

          selected

            ? "text-red-600"

            : "text-muted hover:text-red-600",

          "disabled:cursor-not-allowed",

          "disabled:opacity-50",

          className,
        ].join(" ")}
      >
        <Heart
          size={
            variant === "icon"
              ? 18
              : 19
          }

          fill={
            selected
              ? "currentColor"
              : "none"
          }

          aria-hidden="true"
        />

        {variant === "full" &&
          (
            working
              ? "Updating..."
              : label
          )}

      </button>

      {/* Accessible Operation Feedback */}

      {feedback && (
        <p
          role={
            failed
              ? "alert"
              : "status"
          }

          className={
            failed &&
            variant === "full"

              ? "mt-2 text-xs text-red-700"

              : "sr-only"
          }
        >
          {feedback}
        </p>
      )}

    </div>
  );
}