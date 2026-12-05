import "server-only";

import { env } from "@/config/env";

import { WooCommerceError } from "./errors";

import {
  cartSchema,
  type Cart,
} from "@/lib/cart/schemas";

import {
  isValidCartToken,
} from "@/lib/cart/session";

import type {
  AddCartItemInput,
  UpdateCartItemInput,
  RemoveCartItemInput,
  CartCouponInput,
} from "@/lib/cart/mutation-schemas";

// ==========================================
// Cart API Types
// ==========================================

export interface CartApiResponse {
  cart: Cart;
  token: string;
}

type CartEndpoint =
  | ""
  | "/add-item"
  | "/update-item"
  | "/remove-item"
  | "/apply-coupon"
  | "/remove-coupon";

type CartRequestBody =
  | AddCartItemInput
  | UpdateCartItemInput
  | RemoveCartItemInput
  | CartCouponInput;

// ==========================================
// Cart API Error
// ==========================================

export class CartRequestError
  extends WooCommerceError {
  public readonly cart?: Cart;
  public readonly token?: string;

  constructor(
    message: string,
    status: number,
    code: string,
    cart?: Cart,
    token?: string,
  ) {
    super(message, status, code);

    this.name = "CartRequestError";
    this.cart = cart;
    this.token = token;
  }
}

// ==========================================
// Cart API URL
// ==========================================

function buildCartUrl(
  endpoint: CartEndpoint,
): string {
  const baseUrl =
    env.WORDPRESS_URL.replace(/\/+$/, "");

  return (
    `${baseUrl}/wp-json/wc/store/v1/cart` +
    endpoint
  );
}

// ==========================================
// Cart Request Headers
// ==========================================

function buildCartHeaders(
  token?: string | null,
  hasBody = false,
): Headers {
  const headers = new Headers({
    Accept: "application/json",
    "Cache-Control": "no-cache, no-store",
    Pragma: "no-cache",
  });

  if (hasBody) {
    headers.set(
      "Content-Type",
      "application/json",
    );
  }

  if (token) {
    if (!isValidCartToken(token)) {
      throw new WooCommerceError(
        "Invalid cart token",
        400,
        "INVALID_CART_TOKEN",
      );
    }

    headers.set("Cart-Token", token);
  }

  return headers;
}

// ==========================================
// Safe Response Object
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
// Safe Upstream Error Handling
// ==========================================

function buildRequestError(
  payload: unknown,
  status: number,
  token?: string,
): CartRequestError {
  const root = asRecord(payload);
  const data = asRecord(root?.data);

  const upstreamCode =
    typeof root?.code === "string" &&
    /^[a-zA-Z0-9_-]{1,100}$/.test(root.code)
      ? root.code
      : "CART_REQUEST_FAILED";

  const parsedCart =
    cartSchema.safeParse(data?.cart);

  return new CartRequestError(
    "WooCommerce cart request failed",
    status,
    upstreamCode,
    parsedCart.success
      ? parsedCart.data
      : undefined,
    token,
  );
}

// ==========================================
// Central Cart Request
// ==========================================

async function requestCart(
  endpoint: CartEndpoint,
  method: "GET" | "POST",
  token?: string | null,
  body?: CartRequestBody,
): Promise<CartApiResponse> {
  const url = buildCartUrl(endpoint);

  const headers = buildCartHeaders(
    token,
    body !== undefined,
  );

  try {
    const response = await fetch(url, {
      method,

      headers,

      ...(body !== undefined
        ? {
            body: JSON.stringify(body),
          }
        : {}),

      cache: "no-store",
      redirect: "error",
      credentials: "omit",
      signal: AbortSignal.timeout(15000),
    });

    const contentType =
      response.headers.get(
        "content-type",
      ) ?? "";

    const nextToken =
      response.headers.get("Cart-Token");

    // ======================================
    // Validate Response Format
    // ======================================

    if (
      !contentType
        .toLowerCase()
        .includes("application/json")
    ) {
      throw new WooCommerceError(
        "Invalid cart API response",
        502,
        "INVALID_CART_RESPONSE",
      );
    }

    const payload: unknown =
      await response.json();

    // ======================================
    // Handle WooCommerce Errors
    // ======================================

    if (!response.ok) {
      throw buildRequestError(
        payload,
        response.status,
        isValidCartToken(nextToken)
          ? nextToken
          : undefined,
      );
    }

    // ======================================
    // Validate Cart Token
    // ======================================

    if (!isValidCartToken(nextToken)) {
      throw new WooCommerceError(
        "Cart session token unavailable",
        502,
        "CART_TOKEN_UNAVAILABLE",
      );
    }

    // ======================================
    // Validate Cart Data
    // ======================================

    const parsed =
      cartSchema.safeParse(payload);

    if (!parsed.success) {
      if (
        process.env.NODE_ENV ===
        "development"
      ) {
        console.error(
          "[TechBazar Cart] Schema validation failed:",
        );

        console.table(
          parsed.error.issues.map(
            (issue) => ({
              path: issue.path
                .map(String)
                .join("."),

              code: issue.code,

              expected:
                "expected" in issue
                  ? issue.expected
                  : undefined,
            }),
          ),
        );
      }

      throw new WooCommerceError(
        "Invalid cart data",
        502,
        "INVALID_CART_DATA",
      );
    }

    return {
      cart: parsed.data,
      token: nextToken,
    };
  } catch (error) {
    if (
      error instanceof WooCommerceError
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
      throw new WooCommerceError(
        "Cart request timed out",
        504,
        "CART_REQUEST_TIMEOUT",
      );
    }

    throw new WooCommerceError(
      "Unable to connect to shopping cart",
      502,
      "CART_CONNECTION_FAILED",
    );
  }
}

// ==========================================
// Retrieve Shopping Cart
// ==========================================

export function getWooCommerceCart(
  token?: string | null,
): Promise<CartApiResponse> {
  return requestCart(
    "",
    "GET",
    token,
  );
}

// ==========================================
// Add Cart Item
// ==========================================

export function addWooCommerceCartItem(
  token: string,
  input: AddCartItemInput,
): Promise<CartApiResponse> {
  return requestCart(
    "/add-item",
    "POST",
    token,
    input,
  );
}

// ==========================================
// Update Cart Item Quantity
// ==========================================

export function updateWooCommerceCartItem(
  token: string,
  input: UpdateCartItemInput,
): Promise<CartApiResponse> {
  return requestCart(
    "/update-item",
    "POST",
    token,
    input,
  );
}

// ==========================================
// Remove Cart Item
// ==========================================

export function removeWooCommerceCartItem(
  token: string,
  input: RemoveCartItemInput,
): Promise<CartApiResponse> {
  return requestCart(
    "/remove-item",
    "POST",
    token,
    input,
  );
}

// ==========================================
// Phase 10.6 — Apply Cart Coupon
// ==========================================

export function applyWooCommerceCartCoupon(
  token: string,
  input: CartCouponInput,
): Promise<CartApiResponse> {
  return requestCart(
    "/apply-coupon",
    "POST",
    token,
    input,
  );
}

// ==========================================
// Phase 10.6 — Remove Cart Coupon
// ==========================================

export function removeWooCommerceCartCoupon(
  token: string,
  input: CartCouponInput,
): Promise<CartApiResponse> {
  return requestCart(
    "/remove-coupon",
    "POST",
    token,
    input,
  );
}