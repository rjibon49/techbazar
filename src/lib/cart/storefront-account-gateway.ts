import "server-only";

import type { NextRequest, NextResponse } from "next/server";
import { env } from "@/config/env";
import { AuthError } from "@/lib/auth/errors";
import { authJson, handleAuthError } from "@/lib/auth/response";
import {
  getWordPressCartMigrationIdentity,
  getWordPressCartMigrationStatus,
} from "@/lib/auth/wordpress";
import { getWooCommerceCart } from "@/lib/woocommerce/cart";
import { resolveCartOwner } from "./account-owner";
import { getCartToken } from "./session";
import { nativeCartEnabled, requestNativeCart, NativeCartError, requireNativeScope, type NativeAction } from "./native-cart-gateway";
import { cartSchema } from "./schemas";
import { addCartItemSchema, updateCartItemSchema, removeCartItemSchema, cartCouponInputSchema } from "./mutation-schemas";
import { inspectGuestCart, GuestCartContextError } from "./guest-context";
import {
  accountCartActionSchema,
  executeAccountCartAction,
  readAccountCart,
} from "./account-gateway";

export type StorefrontCartMethod =
  | "GET" | "POST" | "PATCH" | "DELETE"
  | "APPLY_COUPON" | "REMOVE_COUPON";

const fail = (code: string, error: string, status = 409) =>
  authJson({ code, error }, status);

/** Return null ONLY when the legacy browser cart is allowed. */
export async function routeStorefrontAccountCart(
  request: NextRequest,
  method: StorefrontCartMethod,
  body?: unknown,
): Promise<NextResponse | null> {
  if (nativeCartEnabled() !== (process.env.NEXT_PUBLIC_UNIFIED_NATIVE_ENABLED === "true")) return fail("NATIVE_CART_CONFIGURATION_MISMATCH", "Native cart configuration mismatch.",503);
  if (nativeCartEnabled() && process.env.NEXT_PUBLIC_UNIFIED_CART_ENABLED !== "true") return fail("NATIVE_CART_CONFIGURATION_MISMATCH", "Unified cart is required.",503);
  if (process.env.NEXT_PUBLIC_UNIFIED_CART_ENABLED !== "true") return null;

  // Customer snapshots remain development-only. Checkout has its own
  // guest-only ownership guard; account snapshots cannot authorize orders.
  if (
    process.env.NODE_ENV !== "development" ||
    env.APP_ENV !== "development" ||
    process.env.TECHBAZAR_CART_MIGRATION_ENABLED !== "true" ||
    process.env.TECHBAZAR_GUEST_CONTEXT_ENABLED !== "true"
  ) {
    return fail("UNIFIED_CART_UNAVAILABLE", "Unified cart requires development mode, migration enabled and guest context verification.", 503);
  }

  try {
    const owner = await resolveCartOwner(request);
    const expected = request.headers.get("X-TechBazar-Cart-Owner");
    const actual = owner.kind === "guest" ? "guest" : String(owner.customer.id);
    if (expected !== actual) {
      return fail("CART_OWNER_CHANGED", "Your shopping session changed. Refresh your account and cart.");
    }
    if (owner.kind === "guest") return null;

    if (nativeCartEnabled()) {
      let command: NativeAction;
      if (method === "GET") command = { action: "read" };
      else {
        const scope = requireNativeScope(request);
        switch (method) {
          case "POST": command = { action:"add", scope, ...addCartItemSchema.parse(body) }; break;
          case "PATCH": command = { action:"update", scope, ...updateCartItemSchema.parse(body) }; break;
          case "DELETE": command = { action:"remove", scope, ...removeCartItemSchema.parse(body) }; break;
          case "APPLY_COUPON": command = { action:"apply-coupon", scope, ...cartCouponInputSchema.parse(body) }; break;
          case "REMOVE_COUPON": command = { action:"remove-coupon", scope, ...cartCouponInputSchema.parse(body) }; break;
        }
      }
      const result = await requestNativeCart(request, command);
      return authJson({ ownerId:result.ownerId, revision:result.revision, scope:result.scope, cart:cartSchema.parse(result.cart) });
    }


    // Preserve the browser cart. Never silently discard an unimported cart.
    // The explicit migration operation remains on /account-cart-lab.
    const guestToken = getCartToken(request);
    if (guestToken) {
      const context = await inspectGuestCart(guestToken);
      const identity = await getWordPressCartMigrationIdentity(owner.authToken, guestToken);
      if (identity.sourceHash !== context.sourceHash) return fail("CART_OWNER_CHANGED", "Browser cart identity could not be verified.");
      const receipt = await getWordPressCartMigrationStatus(owner.authToken, {
        sourceHash: identity.sourceHash,
      });
      if (context.retired !== receipt.committed) return fail("CART_MIGRATION_REQUIRED", "Browser cart migration state changed. Refresh or open /cart-session-recovery.");
      if (!receipt.committed) {
        const guest = await getWooCommerceCart(guestToken);
        const verified = await getWordPressCartMigrationIdentity(owner.authToken, guest.token);
        if (verified.sourceHash !== identity.sourceHash) {
          return fail("CART_OWNER_CHANGED", "The browser cart session changed. Refresh before continuing.");
        }
        if (guest.cart.items.length || guest.cart.coupons.length) {
          return fail("CART_MIGRATION_REQUIRED", "Import your browser cart at /account-cart-lab, then refresh your shopping cart.");
        }
      }
    }

    if (method === "APPLY_COUPON" || method === "REMOVE_COUPON") {
      return fail("ACCOUNT_COUPONS_UNAVAILABLE", "Account cart coupons require native customer checkout and are not enabled in this test.", 422);
    }

    const confirmOwner = async () => {
      const latest = await resolveCartOwner(request);
      if (latest.kind !== "customer" || latest.customer.id !== owner.customer.id || latest.authToken !== owner.authToken) {
        throw new AuthError("SESSION_EXPIRED");
      }
    };

    if (method === "GET") {
      const result = await readAccountCart(request);
      await confirmOwner();
      return authJson({ ...result, ownerId: owner.customer.id });
    }

    const action = method === "POST" ? "add" : method === "PATCH" ? "update" : "remove";
    const scope = request.headers.get("X-TechBazar-Cart-Scope");
    const command = accountCartActionSchema.safeParse({ action, scope, input: body });
    if (!command.success) {
      return fail("ACCOUNT_CART_SCOPE_REQUIRED", "Refresh your account cart before changing it.");
    }
    const result = await executeAccountCartAction(request, command.data);
    await confirmOwner();
    return authJson({ ...result, ownerId: owner.customer.id });
  } catch (error) {
    if (error instanceof GuestCartContextError || error instanceof NativeCartError) return fail(error.code, error.message, error.status);
    return handleAuthError(error);
  }
}
