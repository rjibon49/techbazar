"use client";

import { useState } from "react";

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

  const hydrated =
    useWishlistStore(
      selectWishlistHydrated,
    );

  const selected =
    useWishlistStore(
      (state) =>
        product !== null &&
        state.items.some(
          (item) =>
            item.id === product.id,
        ),
    );

  const toggleItem =
    useWishlistStore(
      (state) => state.toggleItem,
    );

  const disabled =
    !hydrated ||
    product === null;

  const label =
    selected
      ? "Remove from Wishlist"
      : "Add to Wishlist";

  // ========================================
  // Toggle Saved Product
  // ========================================

  function handleToggle(
    event: React.MouseEvent<HTMLButtonElement>,
  ) {
    event.preventDefault();
    event.stopPropagation();

    if (disabled || !product) {
      return;
    }

    const result =
      toggleItem(product);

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
          label}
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
            failed && variant === "full"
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