"use client";

import { create } from "zustand";

import {
  MAX_WISHLIST_ITEMS,
  wishlistProductIdSchema,
  wishlistProductInputSchema,
  type WishlistItem,
  type WishlistProductInput,
} from "@/lib/wishlist/schemas";

import {
  readWishlistStorage,
  writeWishlistStorage,
  parseWishlistStorage,
} from "@/lib/wishlist/storage";

// ==========================================
// Wishlist Status
// ==========================================

export type WishlistStatus =
  | "idle"
  | "ready"
  | "error";

// ==========================================
// Wishlist Operation Result
// ==========================================

export type WishlistOperationResult =
  | {
      success: true;

      action:
        | "added"
        | "removed"
        | "cleared"
        | "unchanged";
    }
  | {
      success: false;
      code: string;
      message: string;
    };

// ==========================================
// Wishlist Store Interface
// ==========================================

interface WishlistState {
  items: WishlistItem[];

  status: WishlistStatus;

  hydrated: boolean;

  error: string | null;

  errorCode: string | null;

  hydrate: (
    force?: boolean,
  ) => void;

  syncFromStorage: (
    raw: string | null,
  ) => void;

  addItem: (
    input: WishlistProductInput,
  ) => WishlistOperationResult;

  removeItem: (
    productId: number,
  ) => WishlistOperationResult;

  toggleItem: (
    input: WishlistProductInput,
  ) => WishlistOperationResult;

  clearWishlist:
    () => WishlistOperationResult;

  hasItem: (
    productId: number,
  ) => boolean;

  clearError: () => void;
}

// ==========================================
// Zustand Wishlist Store
// ==========================================

export const useWishlistStore =
  create<WishlistState>()(
    (set, get) => {
      // ====================================
      // Ensure Client Hydration
      // ====================================

      function ensureHydrated(): void {
        if (!get().hydrated) {
          get().hydrate();
        }
      }

      // ====================================
      // Read Latest Browser Data
      // ====================================

      function refreshBeforeMutation():
        boolean {
        ensureHydrated();

        const result =
          readWishlistStorage();

        if (!result.success) {
          set({
            status: "error",
            error: result.message,
            errorCode: result.code,
          });

          return false;
        }

        set({
          items: result.items,
          status: "ready",
          hydrated: true,
          error: null,
          errorCode: null,
        });

        return true;
      }

      // ====================================
      // Create Failure Result
      // ====================================

      function fail(
        code: string,
        message: string,
      ): WishlistOperationResult {
        set({
          error: message,
          errorCode: code,
        });

        return {
          success: false,
          code,
          message,
        };
      }

      function storageFailure():
        WishlistOperationResult {
        return {
          success: false,

          code:
            get().errorCode ??
            "WISHLIST_STORAGE_UNAVAILABLE",

          message:
            get().error ??
            "Wishlist storage is unavailable.",
        };
      }

      // ====================================
      // Persist and Commit Wishlist
      // ====================================

      function commitItems(
        items: WishlistItem[],

        action:
          | "added"
          | "removed"
          | "cleared",
      ): WishlistOperationResult {
        const result =
          writeWishlistStorage(items);

        if (!result.success) {
          set({
            status: "error",
            error: result.message,
            errorCode: result.code,
          });

          return {
            success: false,

            code: result.code,

            message: result.message,
          };
        }

        set({
          items,
          status: "ready",
          hydrated: true,
          error: null,
          errorCode: null,
        });

        return {
          success: true,
          action,
        };
      }

      // ====================================
      // Wishlist State and Actions
      // ====================================

      return {
        items: [],

        status: "idle",

        hydrated: false,

        error: null,

        errorCode: null,

        // ==================================
        // Hydrate Wishlist
        // ==================================

        hydrate: (force = false) => {
          if (
            typeof window ===
            "undefined"
          ) {
            return;
          }

          if (
            get().hydrated &&
            !force
          ) {
            return;
          }

          const result =
            readWishlistStorage();

          if (!result.success) {
            set({
              status: "error",
              hydrated: true,
              error: result.message,
              errorCode: result.code,
            });

            return;
          }

          set({
            items: result.items,
            status: "ready",
            hydrated: true,
            error: null,
            errorCode: null,
          });
        },

        // ==================================
        // Synchronize Browser Tabs
        // ==================================

        syncFromStorage: (raw) => {
          const result =
            parseWishlistStorage(raw);

          if (!result.success) {
            set({
              status: "error",
              error: result.message,
              errorCode: result.code,
            });

            return;
          }

          set({
            items: result.items,
            status: "ready",
            hydrated: true,
            error: null,
            errorCode: null,
          });
        },

        // ==================================
        // Add Product to Wishlist
        // ==================================

        addItem: (input) => {
          const parsed =
            wishlistProductInputSchema
              .safeParse(input);

          if (!parsed.success) {
            return fail(
              "WISHLIST_INVALID_PRODUCT",
              "Invalid wishlist product.",
            );
          }

          if (!refreshBeforeMutation()) {
            return storageFailure();
          }

          const product =
            parsed.data;

          const items =
            get().items;

          const exists =
            items.some(
              (item) =>
                item.id === product.id,
            );

          if (exists) {
            return {
              success: true,
              action: "unchanged",
            };
          }

          if (
            items.length >=
            MAX_WISHLIST_ITEMS
          ) {
            return fail(
              "WISHLIST_LIMIT_REACHED",
              `Your wishlist can contain up to ${MAX_WISHLIST_ITEMS} products.`,
            );
          }

          const item: WishlistItem = {
            ...product,

            addedAt:
              new Date().toISOString(),
          };

          return commitItems(
            [item, ...items],
            "added",
          );
        },

        // ==================================
        // Remove Product from Wishlist
        // ==================================

        removeItem: (productId) => {
          const parsed =
            wishlistProductIdSchema
              .safeParse(productId);

          if (!parsed.success) {
            return fail(
              "WISHLIST_INVALID_PRODUCT_ID",
              "Invalid product identifier.",
            );
          }

          if (!refreshBeforeMutation()) {
            return storageFailure();
          }

          const items =
            get().items;

          const nextItems =
            items.filter(
              (item) =>
                item.id !== parsed.data,
            );

          if (
            nextItems.length ===
            items.length
          ) {
            return {
              success: true,
              action: "unchanged",
            };
          }

          return commitItems(
            nextItems,
            "removed",
          );
        },

        // ==================================
        // Toggle Wishlist Product
        // ==================================

        toggleItem: (input) => {
          const parsed =
            wishlistProductInputSchema
              .safeParse(input);

          if (!parsed.success) {
            return fail(
              "WISHLIST_INVALID_PRODUCT",
              "Invalid wishlist product.",
            );
          }

          if (!refreshBeforeMutation()) {
            return storageFailure();
          }

          const items =
            get().items;

          const product =
            parsed.data;

          const exists =
            items.some(
              (item) =>
                item.id === product.id,
            );

          if (exists) {
            return commitItems(
              items.filter(
                (item) =>
                  item.id !== product.id,
              ),
              "removed",
            );
          }

          if (
            items.length >=
            MAX_WISHLIST_ITEMS
          ) {
            return fail(
              "WISHLIST_LIMIT_REACHED",
              `Your wishlist can contain up to ${MAX_WISHLIST_ITEMS} products.`,
            );
          }

          return commitItems(
            [
              {
                ...product,

                addedAt:
                  new Date().toISOString(),
              },

              ...items,
            ],

            "added",
          );
        },

        // ==================================
        // Clear Wishlist
        // ==================================

        clearWishlist: () => {
          // An explicit clear can also
          // recover corrupted saved data.

          return commitItems(
            [],
            "cleared",
          );
        },

        // ==================================
        // Check Product Membership
        // ==================================

        hasItem: (productId) =>
          get().items.some(
            (item) =>
              item.id === productId,
          ),

        // ==================================
        // Clear Error Feedback
        // ==================================

        clearError: () =>
          set({
            error: null,
            errorCode: null,
          }),
      };
    },
  );

// ==========================================
// Reusable Wishlist Selectors
// ==========================================

export const selectWishlistItems = (
  state: WishlistState,
) => state.items;

export const selectWishlistCount = (
  state: WishlistState,
) => state.items.length;

export const selectWishlistHydrated = (
  state: WishlistState,
) => state.hydrated;

export const selectWishlistStatus = (
  state: WishlistState,
) => state.status;

export const selectIsWishlisted =
  (productId: number) =>
  (state: WishlistState) =>
    state.items.some(
      (item) =>
        item.id === productId,
    );