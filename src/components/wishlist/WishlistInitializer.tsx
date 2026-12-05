"use client";

import { useEffect } from "react";

import {
  WISHLIST_STORAGE_KEY,
} from "@/lib/wishlist/storage";

import {
  useWishlistStore,
} from "@/stores/wishlist-store";

// ==========================================
// Wishlist Initializer
// ==========================================

export default function WishlistInitializer() {
  useEffect(() => {
    // ======================================
    // Handle Cross-tab Storage Updates
    // ======================================

    function handleStorage(
      event: StorageEvent,
    ) {
      try {
        if (
          event.storageArea !==
          window.localStorage
        ) {
          return;
        }
      } catch {
        return;
      }

      if (
        event.key !==
          WISHLIST_STORAGE_KEY &&
        event.key !== null
      ) {
        return;
      }

      useWishlistStore
        .getState()
        .hydrate(true);
    }

    // ======================================
    // Refresh When Returning to Browser Tab
    // ======================================

    function handleVisibilityChange() {
      if (
        document.visibilityState ===
        "visible"
      ) {
        useWishlistStore
          .getState()
          .hydrate(true);
      }
    }

    // ======================================
    // Register Browser Events
    // ======================================

    window.addEventListener(
      "storage",
      handleStorage,
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    // ======================================
    // Restore Persisted Wishlist
    // ======================================

    useWishlistStore
      .getState()
      .hydrate();

    // ======================================
    // Cleanup Browser Events
    // ======================================

    return () => {
      window.removeEventListener(
        "storage",
        handleStorage,
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
    };
  }, []);

  return null;
}