"use client";

import { UNIFIED_CART_ENABLED, currentCartOwner } from "./storefront-cart-mode";

import {
  cartSchema,
  type Cart,
} from "./schemas";

import type {
  AddCartItemInput,
  UpdateCartItemInput,
  RemoveCartItemInput,
  CartCouponInput,
} from "./mutation-schemas";

let accountScope: string | null = null;
let generation = 0;

export function invalidateCartClientContext(): void {
  accountScope = null;
  generation += 1;
}

// ==========================================
// Browser Cart API Error
// ==========================================

export class CartClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly cart?: Cart;

  constructor(
    message: string,
    status: number,
    code: string,
    cart?: Cart,
  ) {
    super(message);

    this.name = "CartClientError";
    this.status = status;
    this.code = code;
    this.cart = cart;
  }
}

// ==========================================
// Request Types
// ==========================================

type CartMethod =
  | "GET"
  | "POST"
  | "PATCH"
  | "DELETE";

type CartBody =
  | AddCartItemInput
  | UpdateCartItemInput
  | RemoveCartItemInput
  | CartCouponInput;

type CartAction =
  | "apply-coupon"
  | "remove-coupon";

// ==========================================
// Safe Object Extraction
// ==========================================

function asRecord(
  value: unknown,
): Record<string, unknown> | null {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return null;
  }

  return value as Record<string, unknown>;
}

// ==========================================
// Cart API Request
// ==========================================

async function requestCart(
  method: CartMethod,
  body?: CartBody,
  action?: CartAction,
): Promise<Cart> {
  const owner = currentCartOwner();
  const requestGeneration = generation;
  if (UNIFIED_CART_ENABLED && owner === undefined) {
    throw new CartClientError("Checking your account. Please retry shortly.", 409, "CART_AUTH_PENDING");
  }
  const isCustomer = UNIFIED_CART_ENABLED && owner !== "guest";
  if (isCustomer && method !== "GET" && !accountScope) {
    throw new CartClientError("Refresh your account cart before changing it.", 409, "ACCOUNT_CART_SCOPE_REQUIRED");
  }
  try {
    const endpoint = action
      ? `/api/cart?action=${encodeURIComponent(action)}`
      : "/api/cart";

    let response = await fetch(
      endpoint,
      {
        method,

        credentials: "same-origin",

        cache: "no-store",
        redirect: "error",

        headers: {
          Accept: "application/json",

          "X-TechBazar-Cart": "1",
          ...(UNIFIED_CART_ENABLED ? { "X-TechBazar-Cart-Owner": owner ?? "" } : {}),
          ...(isCustomer && method !== "GET" && accountScope
            ? { "X-TechBazar-Cart-Scope": accountScope }
            : {}),

          ...(body !== undefined
            ? {
                "Content-Type":
                  "application/json",
              }
            : {}),
        },

        ...(body !== undefined
          ? {
              body: JSON.stringify(body),
            }
          : {}),

        signal:
          AbortSignal.timeout(isCustomer ? 90000 : 65000),
      },
    );

    // Activation is a separate authenticated POST, never a mutation replay.
    // Only an initial read can trigger automatic migration.
    if (isCustomer && method === "GET" && response.status === 409 &&
        process.env.NEXT_PUBLIC_UNIFIED_NATIVE_ENABLED === "true") {
      const failure: unknown = await response.clone().json().catch(() => null);
      if (asRecord(failure)?.code === "NATIVE_ACTIVATION_REQUIRED" &&
          generation === requestGeneration && currentCartOwner() === owner) {
        response = await fetch("/api/cart/native-activate", {
          method: "POST", credentials: "same-origin", cache: "no-store", redirect: "error",
          headers: { Accept:"application/json", "X-TechBazar-Auth":"1", "X-TechBazar-Cart-Owner":owner ?? "" },
          signal: AbortSignal.timeout(65000),
        });
      }
    }

    let payload: unknown;

    try {
      payload = await response.json();
    } catch {
      throw new CartClientError(
        "Invalid shopping cart response",
        response.status,
        "INVALID_CART_RESPONSE",
      );
    }

    if (UNIFIED_CART_ENABLED && (generation !== requestGeneration || currentCartOwner() !== owner)) {
      throw new CartClientError("Your shopping session changed.", 409, "CART_OWNER_CHANGED");
    }
    const data = asRecord(payload);

    // ======================================
    // Error and Conflict Response
    // ======================================

    if (!response.ok) {
      const message =
        typeof data?.error === "string"
          ? data.error
          : "Unable to update shopping cart";

      const code =
        typeof data?.code === "string"
          ? data.code
          : "CART_REQUEST_FAILED";

      if (isCustomer) accountScope = null;
      const parsedCart =
        cartSchema.safeParse(data?.cart);

      throw new CartClientError(
        message,
        response.status,
        code,
        !UNIFIED_CART_ENABLED && parsedCart.success
          ? parsedCart.data
          : undefined,
      );
    }

    // ======================================
    // Validate Successful Cart Response
    // ======================================

    const parsed =
      cartSchema.safeParse(data?.cart);

    if (!parsed.success) {
      throw new CartClientError(
        "Invalid shopping cart data",
        502,
        "INVALID_CART_DATA",
      );
    }

    if (UNIFIED_CART_ENABLED && owner === "guest" && data?.ownerId !== null) {
      throw new CartClientError("Guest cart identity could not be verified.", 409, "CART_OWNER_CHANGED");
    }
    if (isCustomer) {
      if (String(data?.ownerId) !== owner || typeof data?.scope !== "string" || !/^[a-f0-9]{64}$/.test(data.scope)) {
        accountScope = null;
        throw new CartClientError("Account cart identity could not be verified.", 409, "CART_OWNER_CHANGED");
      }
      accountScope = data.scope;
    }
    return parsed.data;
  } catch (error) {
    if (
      error instanceof CartClientError
    ) {
      throw error;
    }

    if (
      error instanceof Error &&
      (
        error.name === "TimeoutError" ||
        error.name === "AbortError"
      )
    ) {
      throw new CartClientError(
        "The cart request timed out",
        504,
        "CART_TIMEOUT",
      );
    }

    throw new CartClientError(
      "Unable to connect to shopping cart",
      503,
      "CART_CONNECTION_FAILED",
    );
  }
}

// ==========================================
// Retrieve Shopping Cart
// ==========================================

export function fetchCart(): Promise<Cart> {
  return requestCart("GET");
}

// ==========================================
// Add Cart Item
// ==========================================

export function addCartItem(
  input: AddCartItemInput,
): Promise<Cart> {
  return requestCart(
    "POST",
    input,
  );
}

// ==========================================
// Update Cart Item
// ==========================================

export function updateCartItem(
  input: UpdateCartItemInput,
): Promise<Cart> {
  return requestCart(
    "PATCH",
    input,
  );
}

// ==========================================
// Remove Cart Item
// ==========================================

export function removeCartItem(
  input: RemoveCartItemInput,
): Promise<Cart> {
  return requestCart(
    "DELETE",
    input,
  );
}

// ==========================================
// Phase 10.6 — Apply Cart Coupon
// ==========================================

export function applyCartCoupon(
  input: CartCouponInput,
): Promise<Cart> {
  return requestCart(
    "POST",
    input,
    "apply-coupon",
  );
}

// ==========================================
// Phase 10.6 — Remove Cart Coupon
// ==========================================

export function removeCartCoupon(
  input: CartCouponInput,
): Promise<Cart> {
  return requestCart(
    "DELETE",
    input,
    "remove-coupon",
  );
}