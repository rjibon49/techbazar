"use client";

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
  try {
    const endpoint = action
      ? `/api/cart?action=${encodeURIComponent(action)}`
      : "/api/cart";

    const response = await fetch(
      endpoint,
      {
        method,

        credentials: "same-origin",

        cache: "no-store",

        headers: {
          Accept: "application/json",

          "X-TechBazar-Cart": "1",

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
          AbortSignal.timeout(35000),
      },
    );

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

      const parsedCart =
        cartSchema.safeParse(data?.cart);

      throw new CartClientError(
        message,
        response.status,
        code,
        parsedCart.success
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