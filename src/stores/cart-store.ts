"use client";

import { create } from "zustand";

import type {
  Cart,
} from "@/lib/cart/schemas";

import type {
  AddCartItemInput,
} from "@/lib/cart/mutation-schemas";

import {
  CartClientError,
  fetchCart,

  addCartItem as requestAddCartItem,

  updateCartItem as requestUpdateCartItem,

  removeCartItem as requestRemoveCartItem,

  applyCartCoupon as requestApplyCartCoupon,

  removeCartCoupon as requestRemoveCartCoupon,
} from "@/lib/cart/client";

// ==========================================
// Cart Status
// ==========================================

export type CartStatus =
  | "idle"
  | "loading"
  | "ready"
  | "error";

// ==========================================
// Cart Mutation Types
// ==========================================

export type CartMutation =
  | "add"
  | "update"
  | "remove"
  | "apply-coupon"
  | "remove-coupon";

// ==========================================
// Cart Operation Result
// ==========================================

export type CartOperationResult =
  | {
      success: true;
    }
  | {
      success: false;
      message: string;
      code: string;
    };

// ==========================================
// Cart Store Interface
// ==========================================

interface CartState {
  cart: Cart | null;

  status: CartStatus;

  initialized: boolean;

  isMutating: boolean;

  activeMutation: CartMutation | null;

  pendingItemKey: string | null;

  error: string | null;

  errorCode: string | null;

  initialize: (
    force?: boolean,
  ) => Promise<CartOperationResult>;

  refresh: () => Promise<CartOperationResult>;

  addItem: (
    input: AddCartItemInput,
  ) => Promise<CartOperationResult>;

  updateQuantity: (
    key: string,
    quantity: number,
  ) => Promise<CartOperationResult>;

  removeItem: (
    key: string,
  ) => Promise<CartOperationResult>;

  applyCoupon: (
    code: string,
  ) => Promise<CartOperationResult>;

  removeCoupon: (
    code: string,
  ) => Promise<CartOperationResult>;

  clearError: () => void;
}

// ==========================================
// Shared Request Coordination
// ==========================================

let initializationPromise:
  | Promise<CartOperationResult>
  | null = null;

function busyResult(): CartOperationResult {
  return {
    success: false,

    message:
      "Please wait until the current cart operation completes.",

    code: "CART_BUSY",
  };
}

// ==========================================
// Normalize Client Errors
// ==========================================

function normalizeError(
  error: unknown,
) {
  if (
    error instanceof CartClientError
  ) {
    return {
      message: error.message,
      code: error.code,
      cart: error.cart,
    };
  }

  return {
    message:
      "An unexpected shopping cart error occurred.",

    code:
      "CART_UNKNOWN_ERROR",

    cart: undefined,
  };
}

// ==========================================
// Zustand Cart Store
// ==========================================

export const useCartStore =
  create<CartState>()(
    (set, get) => {
      // ====================================
      // Perform a Serialized Mutation
      // ====================================

      async function performMutation(
        mutation: CartMutation,
        operation: () => Promise<Cart>,
        itemKey: string | null = null,
      ): Promise<CartOperationResult> {
        if (get().isMutating) {
          return busyResult();
        }

        // Acquire the mutation guard
        // before awaiting another request.

        set({
          isMutating: true,
          activeMutation: mutation,
          pendingItemKey: itemKey,
          error: null,
          errorCode: null,
        });

        try {
          // ================================
          // Ensure Cart Session Exists
          // ================================

          if (initializationPromise) {
            const result =
              await initializationPromise;

            if (!result.success) {
              return result;
            }
          } else if (!get().initialized) {
            set({
              status: "loading",
            });

            const cart =
              await fetchCart();

            set({
              cart,
              initialized: true,
              status: "ready",
            });
          }

          // ================================
          // Execute Cart Mutation
          // ================================

          const cart =
            await operation();

          set({
            cart,
            initialized: true,
            status: "ready",
            error: null,
            errorCode: null,
          });

          return {
            success: true,
          };
        } catch (error) {
          const failure =
            normalizeError(error);

          let latestCart =
            failure.cart;

          // ================================
          // Recover or Reconcile Cart State
          // ================================

          if (
            failure.code ===
              "CART_SESSION_EXPIRED" ||
            failure.code ===
              "CART_SESSION_REQUIRED"
          ) {
            set({
              cart: null,
              initialized: false,
            });
          }

          if (!latestCart) {
            try {
              latestCart =
                await fetchCart();
            } catch {
              // Keep the existing state
              // if reconciliation fails.
            }
          }

          set({
            ...(latestCart
              ? {
                  cart: latestCart,
                  initialized: true,
                }
              : {
                  initialized: false,
                }),

            status: latestCart
              ? "ready"
              : "error",

            error: failure.message,

            errorCode: failure.code,
          });

          return {
            success: false,
            message: failure.message,
            code: failure.code,
          };
        } finally {
          set({
            isMutating: false,
            activeMutation: null,
            pendingItemKey: null,
          });
        }
      }

      // ====================================
      // Store State and Actions
      // ====================================

      return {
        cart: null,

        status: "idle",

        initialized: false,

        isMutating: false,

        activeMutation: null,

        pendingItemKey: null,

        error: null,

        errorCode: null,

        // ==================================
        // Initialize Shopping Cart
        // ==================================

        initialize: (
          force = false,
        ) => {
          if (get().isMutating) {
            return Promise.resolve(
              busyResult(),
            );
          }

          if (initializationPromise) {
            return initializationPromise;
          }

          if (
            get().initialized &&
            !force
          ) {
            return Promise.resolve({
              success: true,
            });
          }

          set({
            status: "loading",
            error: null,
            errorCode: null,
          });

          initializationPromise =
            (async (): Promise<CartOperationResult> => {
              try {
                const cart =
                  await fetchCart();

                set({
                  cart,
                  initialized: true,
                  status: "ready",
                  error: null,
                  errorCode: null,
                });

                return {
                  success: true,
                };
              } catch (error) {
                const failure =
                  normalizeError(error);

                set({
                  ...(failure.cart
                    ? {
                        cart:
                          failure.cart,
                      }
                    : {}),

                  initialized: false,

                  status: "error",

                  error:
                    failure.message,

                  errorCode:
                    failure.code,
                });

                return {
                  success: false,

                  message:
                    failure.message,

                  code:
                    failure.code,
                };
              } finally {
                initializationPromise =
                  null;
              }
            })();

          return initializationPromise;
        },

        // ==================================
        // Refresh Shopping Cart
        // ==================================

        refresh: () =>
          get().initialize(true),

        // ==================================
        // Add Product
        // ==================================

        addItem: (input) =>
          performMutation(
            "add",
            () =>
              requestAddCartItem(
                input,
              ),
          ),

        // ==================================
        // Update Quantity
        // ==================================

        updateQuantity: (
          key,
          quantity,
        ) =>
          performMutation(
            "update",
            () =>
              requestUpdateCartItem({
                key,
                quantity,
              }),
            key,
          ),

        // ==================================
        // Remove Product
        // ==================================

        removeItem: (key) =>
          performMutation(
            "remove",
            () =>
              requestRemoveCartItem({
                key,
              }),
            key,
          ),

        // ==================================
        // Phase 10.6 — Apply Coupon
        // ==================================

        applyCoupon: (code) =>
          performMutation(
            "apply-coupon",
            () =>
              requestApplyCartCoupon({
                code,
              }),
          ),

        // ==================================
        // Phase 10.6 — Remove Coupon
        // ==================================

        removeCoupon: (code) =>
          performMutation(
            "remove-coupon",
            () =>
              requestRemoveCartCoupon({
                code,
              }),
          ),

        // ==================================
        // Clear Cart Error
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
// Reusable Cart Selectors
// ==========================================

const EMPTY_ITEMS: Cart["items"] = [];

export const selectCartItems = (
  state: CartState,
) => state.cart?.items ?? EMPTY_ITEMS;

export const selectCartCount = (
  state: CartState,
) => state.cart?.items_count ?? 0;

export const selectCartTotals = (
  state: CartState,
) => state.cart?.totals ?? null;

export const selectCartIsLoading = (
  state: CartState,
) => state.status === "loading";

export const selectCartIsBusy = (
  state: CartState,
) =>
  state.isMutating ||
  state.status === "loading";