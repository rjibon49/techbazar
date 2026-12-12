"use client";

import { create } from "zustand";
import { useAuthStore } from "@/stores/auth-store";
import { UNIFIED_CART_ENABLED, currentCartOwner } from "@/lib/cart/storefront-cart-mode";

import type {
  Cart,
} from "@/lib/cart/schemas";

import type {
  AddCartItemInput,
} from "@/lib/cart/mutation-schemas";

import {
  CartClientError,
  invalidateCartClientContext,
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

// One operation at a time per tab. The account gateway separately checks
// session-bound scopes and atomically commits the expected revision.
let epoch = 0;
let knownOwner = currentCartOwner();
let refreshPending = false;
let pending: Promise<CartOperationResult> | null = null;
let pendingKind: "read" | "mutation" | null = null;

const ok = (): CartOperationResult => ({ success: true });
const fail = (code: string, message: string): CartOperationResult => ({ success: false, code, message });
const busy = () => fail("CART_BUSY", "Please wait until the current cart operation completes.");
const changed = () => fail("CART_OWNER_CHANGED", "Your shopping session changed. Refresh your cart.");
const authPending = () => fail("CART_AUTH_PENDING", "Checking your account. Please retry shortly.");

function normalizeError(error: unknown) {
  if (error instanceof CartClientError) return { code: error.code, message: error.message, cart: error.cart };
  return { code: "CART_UNKNOWN_ERROR", message: "An unexpected shopping cart error occurred.", cart: undefined };
}

function isCurrent(version: number, owner: string | undefined): boolean {
  return epoch === version && currentCartOwner() === owner;
}

function drainRefresh(): void {
  if (!refreshPending || pending || currentCartOwner() === undefined) return;
  refreshPending = false;
  void useCartStore.getState().refresh();
}

export const useCartStore = create<CartState>()((set, get) => {
  function start(
    mutation: CartMutation | null,
    operation: () => Promise<Cart>,
    itemKey: string | null = null,
  ): Promise<CartOperationResult> {
    if (pending) return Promise.resolve(busy());
    const owner = currentCartOwner();
    if (owner === undefined) return Promise.resolve(authPending());
    const version = epoch;
    const current = () => isCurrent(version, owner);
    pendingKind = mutation ? "mutation" : "read";

    // Publish the operation promise before state notifications or network work.
    // All state updates following network responses are identity-guarded.
    const task = Promise.resolve().then(async (): Promise<CartOperationResult> => {
      try {
        if (!current()) return changed();
        if (mutation && !get().initialized) {
          const initial = await fetchCart();
          if (!current()) return changed();
          set({ cart: initial, initialized: true, status: "ready" });
        }
        if (!current()) return changed();
        const cart = await operation();
        if (!current()) return changed();
        set({ cart, initialized: true, status: "ready", error: null, errorCode: null });
        return ok();
      } catch (error) {
        if (!current()) return changed();
        const failure = normalizeError(error);
        // Do not accept embedded error cart data in owner-aware mode.
        let latest = UNIFIED_CART_ENABLED ? undefined : failure.cart;
        if (failure.code === "CART_SESSION_EXPIRED" || failure.code === "CART_SESSION_REQUIRED") {
          set({ cart: null, initialized: false });
        }
        if (mutation && !latest && failure.code !== "CART_OWNER_CHANGED" && failure.code !== "CART_AUTH_PENDING") {
          try {
            // Read only. Never retry a mutation that may already have committed.
            latest = await fetchCart();
          } catch { /* Require a manual refresh. */ }
        }
        if (!current()) return changed();
        set({
          cart: latest ?? (UNIFIED_CART_ENABLED ? null : get().cart),
          initialized: Boolean(latest),
          status: latest ? "ready" : "error",
          error: failure.message,
          errorCode: failure.code,
        });
        return fail(failure.code, failure.message);
      } finally {
        pending = null;
        pendingKind = null;
        set({ isMutating: false, activeMutation: null, pendingItemKey: null });
        drainRefresh();
      }
    });
    pending = task;
    set({
      ...(mutation ? { isMutating: true, activeMutation: mutation, pendingItemKey: itemKey } : { status: "loading" as const }),
      error: null,
      errorCode: null,
    });
    return task;
  }

  return {
    cart: null,
    status: "idle",
    initialized: false,
    isMutating: false,
    activeMutation: null,
    pendingItemKey: null,
    error: null,
    errorCode: null,

    initialize(force = false) {
      if (currentCartOwner() === undefined) {
        if (useAuthStore.getState().status === "error") {
          set({ cart: null, initialized: false, status: "error", error: "Unable to verify your shopping session.", errorCode: "CART_AUTH_PENDING" });
        }
        return Promise.resolve(authPending());
      }
      if (pending) return pendingKind === "read" ? pending : Promise.resolve(busy());
      if (get().initialized && !force) return Promise.resolve(ok());
      return start(null, fetchCart);
    },
    refresh: () => get().initialize(true),
    addItem: (input) => start("add", () => requestAddCartItem(input)),
    updateQuantity: (key, quantity) => start("update", () => requestUpdateCartItem({ key, quantity }), key),
    removeItem: (key) => start("remove", () => requestRemoveCartItem({ key }), key),
    applyCoupon: (code) => start("apply-coupon", () => requestApplyCartCoupon({ code })),
    removeCoupon: (code) => start("remove-coupon", () => requestRemoveCartCoupon({ code })),
    clearError: () => set({ error: null, errorCode: null }),
  };
});

// External Zustand subscription: no synchronous React setState in an effect.
// Keep the previous browser-cart behavior when the development flag is off.
if (UNIFIED_CART_ENABLED && typeof window !== "undefined") {
  useAuthStore.subscribe((state) => {
    const owner = currentCartOwner();
    if (owner === knownOwner && state.status !== "error") return;
    knownOwner = owner;
    epoch += 1;
    invalidateCartClientContext();
    refreshPending = owner !== undefined;
    useCartStore.setState({
      cart: null,
      initialized: false,
      status: state.status === "error" ? "error" : "loading",
      error: state.status === "error" ? "Unable to verify your shopping session." : null,
      errorCode: state.status === "error" ? "CART_AUTH_PENDING" : null,
    });
    drainRefresh();
  });
}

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