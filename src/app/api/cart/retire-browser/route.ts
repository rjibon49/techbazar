import type { NextRequest } from "next/server";
import { validateAuthRequest, readAuthJsonBody } from "@/lib/auth/request";
import { authJson, handleAuthError } from "@/lib/auth/response";
import { AuthError } from "@/lib/auth/errors";
import { resolveCartOwner } from "@/lib/cart/account-owner";
import { getCartToken, clearCartToken } from "@/lib/cart/session";
import { clearGuestCartId } from "@/lib/cart/guest-identity";
import { clearGuestDraftCookie } from "@/lib/checkout/guest-draft-session";
import { guestContextRequired, inspectGuestCart, GuestCartContextError } from "@/lib/cart/guest-context";
import { env } from "@/config/env";

// Explicit local session recovery. Does not delete WooCommerce cart data.
export async function POST(request: NextRequest) {
  try {
    validateAuthRequest(request, true);
    if (!guestContextRequired() || process.env.TECHBAZAR_GUEST_CONTEXT_ENABLED !== "true" ||
        process.env.NODE_ENV !== "development" || env.APP_ENV !== "development") {
      throw new AuthError("AUTH_UNAVAILABLE");
    }
    const body = await readAuthJsonBody(request);
    if (typeof body !== "object" || body === null || Array.isArray(body) ||
        Object.keys(body).length !== 1 || !("confirm" in body) || body.confirm !== true) {
      throw new AuthError("INVALID_INPUT");
    }
    const owner = await resolveCartOwner(request);
    const token = getCartToken(request);
    if (token) {
      try {
        const context = await inspectGuestCart(token);
        if (!context.retired) {
          return authJson({ code: "ACTIVE_CART_PRESERVED", error: "Your browser cart is still active. It has not been removed." }, 409);
        }
      } catch (error) {
        // Explicit recovery may clear an authoritatively invalid or expired token.
        // Never clear the cookie on service failure or uncertain validation.
        if (!(error instanceof GuestCartContextError) || error.code !== "GUEST_CART_TOKEN_INVALID") throw error;
      }
    }
    const current = await resolveCartOwner(request);
    if (owner.kind !== current.kind || (owner.kind === "customer" && current.kind === "customer" && owner.authToken !== current.authToken)) {
      throw new AuthError("SESSION_EXPIRED");
    }
    const response = authJson({ success: true, browserSessionCleared: true });
    clearCartToken(response);
    clearGuestCartId(response);
    clearGuestDraftCookie(response);
    return response;
  } catch (error) {
    if (error instanceof GuestCartContextError) return authJson({ code: error.code, error: error.message }, error.status);
    return handleAuthError(error);
  }
}
