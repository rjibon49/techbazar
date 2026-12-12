import { routeStorefrontAccountCart } from "@/lib/cart/storefront-account-gateway";
import { guestContextRequired, requireActiveGuestCart, GuestCartContextError } from "@/lib/cart/guest-context";

import {
  NextRequest,
  NextResponse,
} from "next/server";

import { env } from "@/config/env";

import {
  CartRequestError,
  getWooCommerceCart,
  addWooCommerceCartItem,
  updateWooCommerceCartItem,
  removeWooCommerceCartItem,
  applyWooCommerceCartCoupon,
  removeWooCommerceCartCoupon,
  type CartApiResponse,
} from "@/lib/woocommerce/cart";

import {
  getCartToken,
  setCartToken,
  clearCartToken,
} from "@/lib/cart/session";

import {
  addCartItemSchema,
  updateCartItemSchema,
  removeCartItemSchema,
  cartCouponInputSchema,
} from "@/lib/cart/mutation-schemas";

import {
  WooCommerceError,
} from "@/lib/woocommerce/errors";

// ==========================================
// Private Cart Response Headers
// ==========================================

const CART_RESPONSE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  Vary: "Cookie",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
};

const MAX_REQUEST_BODY_SIZE = 32768;

// ==========================================
// Cart Mutation Methods
// ==========================================

type CartMutationMethod =
  | "POST"
  | "PATCH"
  | "DELETE"
  | "APPLY_COUPON"
  | "REMOVE_COUPON";

// ==========================================
// Private JSON Response
// ==========================================

function cartJson(
  data: unknown,
  status = 200,
): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: CART_RESPONSE_HEADERS,
  });
}

// ==========================================
// Error Response
// ==========================================

function errorResponse(
  message: string,
  code: string,
  status: number,
): NextResponse {
  return cartJson(
    {
      error: message,
      code,
    },
    status,
  );
}

// ==========================================
// Request Validation
// ==========================================

function isAllowedCartRequest(
  request: NextRequest,
  mutation = false,
): boolean {
  const fetchSite =
    request.headers.get("sec-fetch-site");

  if (
    fetchSite &&
    fetchSite !== "same-origin"
  ) {
    return false;
  }

  if (
    request.headers.get(
      "X-TechBazar-Cart",
    ) !== "1"
  ) {
    return false;
  }

  const origin =
    request.headers.get("origin");

  const allowedOrigin =
    env.APP_ENV === "development"
      ? request.nextUrl.origin
      : new URL(
          env.NEXT_PUBLIC_SITE_URL,
        ).origin;

  if (origin && origin !== allowedOrigin) {
    return false;
  }

  if (mutation && !origin) {
    return false;
  }

  return true;
}

// ==========================================
// Development Error Logging
// ==========================================

function logCartError(
  error: unknown,
): void {
  if (
    process.env.NODE_ENV !== "development"
  ) {
    return;
  }

  if (
    error instanceof WooCommerceError
  ) {
    console.error(
      "[TechBazar Cart API] WooCommerce Error:",
      {
        name: error.name,
        message: error.message,
        status: error.status,
        code: error.code,
      },
    );

    return;
  }

  console.error(
    "[TechBazar Cart API] Unexpected Error:",
    {
      name:
        error instanceof Error
          ? error.name
          : "UnknownError",
    },
  );
}

// ==========================================
// Successful Cart Response
// ==========================================

function successResponse(
  result: CartApiResponse,
): NextResponse {
  const response = cartJson({
    cart: result.cart,
    ...(process.env.NEXT_PUBLIC_UNIFIED_CART_ENABLED === "true" ? { ownerId: null } : {}),
  });

  setCartToken(
    response,
    result.token,
  );

  if (
    process.env.NODE_ENV === "development"
  ) {
    console.info(
      "[TechBazar Cart API] Cart synchronized:",
      {
        itemsCount:
          result.cart.items_count,

        currency:
          result.cart.totals.currency_code,

        hasCartToken: true,
      },
    );
  }

  return response;
}

// Check both the incoming token and every returned token. Never reissue
// a migrated token or accept a silently substituted guest session.
async function verifiedSuccessResponse(result: CartApiResponse, source?: string): Promise<NextResponse> {
  if (guestContextRequired()) await requireActiveGuestCart(result.token, source);
  return successResponse(result);
}

// ==========================================
// Session Rejection Detection
// ==========================================

function isSessionRejected(
  error: unknown,
): boolean {
  if (
    !(error instanceof WooCommerceError)
  ) {
    return false;
  }

  return [
    "woocommerce_rest_missing_nonce",
    "woocommerce_rest_invalid_nonce",
    "woocommerce_rest_cart_invalid_token",
    "woocommerce_rest_invalid_cart_token",
    "INVALID_CART_TOKEN",
  ].includes(error.code);
}

// ==========================================
// Safe Cart Error Handling
// ==========================================

function handleCartError(
  error: unknown,
): NextResponse {
  if (error instanceof GuestCartContextError) {
    return errorResponse(error.message, error.code, error.status);
  }
  logCartError(error);

  // ========================================
  // Expired or Invalid Cart Session
  // ========================================

  if (isSessionRejected(error)) {
    const response = errorResponse(
      "Your cart session has expired. Please refresh your cart.",
      "CART_SESSION_EXPIRED",
      409,
    );

    if (!guestContextRequired()) clearCartToken(response);

    return response;
  }

  // ========================================
  // WooCommerce Cart Request Error
  // ========================================

  if (error instanceof CartRequestError) {
    const {
      status,
      code,
      cart,
      token,
    } = error;

    const expectedStatus = [
      400,
      404,
      409,
      422,
      429,
    ].includes(status);

    if (expectedStatus) {
      let message =
        "The shopping cart could not be updated.";

      if (status === 409) {
        message =
          "Your cart has changed. Please review your cart.";
      }

      if (status === 429) {
        message =
          "Too many requests. Please try again shortly.";
      }

      // ====================================
      // Coupon Error Feedback
      // ====================================

      if (
        status !== 429 &&
        typeof code === "string" &&
        code.toLowerCase().includes("coupon")
      ) {
        message =
          "This coupon could not be applied or removed. Please check the code and its conditions.";
      }

      const response = cartJson(
        {
          error: message,

          code,

          ...(cart && !guestContextRequired()
            ? { cart }
            : {}),
        },
        status,
      );

      if (token && !guestContextRequired()) {
        setCartToken(
          response,
          token,
        );
      }

      return response;
    }
  }

  // ========================================
  // WooCommerce Timeout Handling
  // ========================================

  if (
    error instanceof WooCommerceError &&
    error.status === 504
  ) {
    return errorResponse(
      "Shopping cart is temporarily unavailable",
      "CART_TIMEOUT",
      504,
    );
  }

  // ========================================
  // Unexpected Error Fallback
  // ========================================

  return errorResponse(
    "Shopping cart is temporarily unavailable",
    "CART_UNAVAILABLE",
    503,
  );
}

// ==========================================
// GET Shopping Cart
// ==========================================

export async function GET(
  request: NextRequest,
) {
  if (!isAllowedCartRequest(request)) {
    return errorResponse(
      "Invalid cart request",
      "INVALID_CART_REQUEST",
      403,
    );
  }

  const routed = await routeStorefrontAccountCart(request, "GET");
  if (routed) return routed;

  const existingToken =
    getCartToken(request);

  try {
    if (
      process.env.NODE_ENV ===
      "development"
    ) {
      console.info(
        "[TechBazar Cart API] Retrieving cart:",
        {
          hasExistingSession:
            Boolean(existingToken),
        },
      );
    }

    const source = guestContextRequired() && existingToken ? await requireActiveGuestCart(existingToken) : undefined;
    const result = await getWooCommerceCart(existingToken);
    return await verifiedSuccessResponse(result, source);
  } catch (error) {
    // Recover only from an identified
    // session rejection.

    if (
      existingToken &&
      !guestContextRequired() &&
      isSessionRejected(error)
    ) {
      try {
        const result =
          await getWooCommerceCart();

        return successResponse(result);
      } catch (recoveryError) {
        return handleCartError(
          recoveryError,
        );
      }
    }

    return handleCartError(error);
  }
}

// ==========================================
// Read Bounded JSON Request Body
// ==========================================

async function readMutationBody(
  request: NextRequest,
): Promise<unknown> {
  const contentType =
    request.headers
      .get("content-type")
      ?.split(";")[0]
      .trim()
      .toLowerCase();

  if (
    contentType !== "application/json"
  ) {
    throw new WooCommerceError(
      "Unsupported request content type",
      415,
      "INVALID_CONTENT_TYPE",
    );
  }

  if (!request.body) {
    throw new WooCommerceError(
      "Missing request body",
      400,
      "INVALID_REQUEST_BODY",
    );
  }

  const reader =
    request.body.getReader();

  const decoder =
    new TextDecoder();

  let size = 0;
  let text = "";

  try {
    while (true) {
      const { done, value } =
        await reader.read();

      if (done) {
        break;
      }

      size += value.byteLength;

      if (
        size > MAX_REQUEST_BODY_SIZE
      ) {
        await reader.cancel();

        throw new WooCommerceError(
          "Request body too large",
          413,
          "REQUEST_TOO_LARGE",
        );
      }

      text += decoder.decode(value, {
        stream: true,
      });
    }

    text += decoder.decode();
  } finally {
    reader.releaseLock();
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new WooCommerceError(
      "Invalid JSON request",
      400,
      "INVALID_REQUEST_BODY",
    );
  }
}

// ==========================================
// Shared Cart Mutation Handler
// ==========================================

async function handleMutation(
  request: NextRequest,
  method: CartMutationMethod,
): Promise<NextResponse> {
  if (
    !isAllowedCartRequest(
      request,
      true,
    )
  ) {
    return errorResponse(
      "Invalid cart request",
      "INVALID_CART_REQUEST",
      403,
    );
  }

  let body: unknown;

  try {
    body = await readMutationBody(
      request,
    );
  } catch (error) {
    if (
      error instanceof WooCommerceError
    ) {
      return errorResponse(
        error.message,
        error.code,
        error.status,
      );
    }

    return errorResponse(
      "Invalid request body",
      "INVALID_REQUEST_BODY",
      400,
    );
  }

  // ========================================
  // Select Mutation Schema
  // ========================================

  const schema =
    method === "POST"
      ? addCartItemSchema
      : method === "PATCH"
        ? updateCartItemSchema
        : method === "DELETE"
          ? removeCartItemSchema
          : cartCouponInputSchema;

  const validation =
    schema.safeParse(body);

  if (!validation.success) {
    return errorResponse(
      method === "APPLY_COUPON" ||
      method === "REMOVE_COUPON"
        ? "Invalid coupon code"
        : "Invalid cart item information",

      "INVALID_CART_INPUT",

      400,
    );
  }

  // ========================================
  // Existing Cart Session
  // ========================================

  const routed = await routeStorefrontAccountCart(request, method, validation.data);
  if (routed) return routed;

  const token =
    getCartToken(request);

  if (!token) {
    return errorResponse(
      "Please initialize your cart first",
      "CART_SESSION_REQUIRED",
      409,
    );
  }

  try {
    const source = guestContextRequired() ? await requireActiveGuestCart(token) : undefined;
    let result: CartApiResponse;

    // ======================================
    // Execute Validated Cart Mutation
    // ======================================

    switch (method) {
      case "POST": {
        const input =
          addCartItemSchema.parse(body);

        result =
          await addWooCommerceCartItem(
            token,
            input,
          );

        break;
      }

      case "PATCH": {
        const input =
          updateCartItemSchema.parse(body);

        result =
          await updateWooCommerceCartItem(
            token,
            input,
          );

        break;
      }

      case "DELETE": {
        const input =
          removeCartItemSchema.parse(body);

        result =
          await removeWooCommerceCartItem(
            token,
            input,
          );

        break;
      }

      case "APPLY_COUPON": {
        const input =
          cartCouponInputSchema.parse(body);

        result =
          await applyWooCommerceCartCoupon(
            token,
            input,
          );

        break;
      }

      case "REMOVE_COUPON": {
        const input =
          cartCouponInputSchema.parse(body);

        result =
          await removeWooCommerceCartCoupon(
            token,
            input,
          );

        break;
      }
    }

    return await verifiedSuccessResponse(result, source);
  } catch (error) {
    // Never automatically replay
    // failed cart mutations.

    return handleCartError(error);
  }
}

// ==========================================
// POST — Add Item or Apply Coupon
// ==========================================

export async function POST(
  request: NextRequest,
) {
  const actions =
    request.nextUrl.searchParams.getAll(
      "action",
    );

  if (actions.length > 1) {
    return errorResponse(
      "Invalid cart action",
      "INVALID_CART_ACTION",
      400,
    );
  }

  const action = actions[0];

  if (action === "apply-coupon") {
    return handleMutation(
      request,
      "APPLY_COUPON",
    );
  }

  if (action !== undefined) {
    return errorResponse(
      "Invalid cart action",
      "INVALID_CART_ACTION",
      400,
    );
  }

  return handleMutation(
    request,
    "POST",
  );
}

// ==========================================
// PATCH — Update Cart Item
// ==========================================

export async function PATCH(
  request: NextRequest,
) {
  if (
    request.nextUrl.searchParams.has(
      "action",
    )
  ) {
    return errorResponse(
      "Invalid cart action",
      "INVALID_CART_ACTION",
      400,
    );
  }

  return handleMutation(
    request,
    "PATCH",
  );
}

// ==========================================
// DELETE — Remove Item or Remove Coupon
// ==========================================

export async function DELETE(
  request: NextRequest,
) {
  const actions =
    request.nextUrl.searchParams.getAll(
      "action",
    );

  if (actions.length > 1) {
    return errorResponse(
      "Invalid cart action",
      "INVALID_CART_ACTION",
      400,
    );
  }

  const action = actions[0];

  if (action === "remove-coupon") {
    return handleMutation(
      request,
      "REMOVE_COUPON",
    );
  }

  if (action !== undefined) {
    return errorResponse(
      "Invalid cart action",
      "INVALID_CART_ACTION",
      400,
    );
  }

  return handleMutation(
    request,
    "DELETE",
  );
}