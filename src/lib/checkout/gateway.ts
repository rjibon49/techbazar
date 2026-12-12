import "server-only";

import type { NextRequest } from "next/server";
import { env } from "@/config/env";
import { resolveCartOwner, type CartOwner } from "@/lib/cart/account-owner";
import { getCartToken, isValidCartToken } from "@/lib/cart/session";
import { requireActiveGuestCart, GuestCartContextError } from "@/lib/cart/guest-context";
import { checkoutResponseSchema, type CheckoutResponse, type CheckoutAction, type ShippingAddress } from "./schemas";
import { isValidBangladeshDistrict } from "./districts";
import { nativeCartEnabled, requestNativeCart, requireNativeScope, NativeCartError, type NativeResult } from "@/lib/cart/native-cart-gateway";

export class CheckoutGatewayError extends Error {
  constructor(public readonly code: string, public readonly status: number, message: string) {
    super(message);
    this.name = "CheckoutGatewayError";
  }
}

type DeliveryLocation = Pick<ShippingAddress, "country" | "state" | "city" | "postcode">;
interface CheckoutCartResult {
  cart: CheckoutResponse;
  token: string | null;
  sourceHash: string;
  ownerId: number | null;
  scope?: string;
  nativeAddresses?: Pick<NativeResult["cart"], "billing_address" | "shipping_address">;
  billingLocation: DeliveryLocation | null;
  shippingLocation: DeliveryLocation | null;
}
// Guest Store API responses must carry a validated, non-null cart token.
// Native customer responses retain the nullable token in CheckoutCartResult.
type GuestCheckoutCartResult = CheckoutCartResult & { token: string };

type CartEndpoint = "" | "/update-customer" | "/select-shipping-rate" | "/apply-coupon" | "/remove-coupon";
interface CheckoutSession { token: string; sourceHash: string; owner: CartOwner }

export function assertCheckoutEnabled(): void {
  if (process.env.NODE_ENV !== "development" || env.APP_ENV !== "development" ||
      process.env.TECHBAZAR_CHECKOUT_ENABLED !== "true" ||
      process.env.TECHBAZAR_GUEST_CONTEXT_ENABLED !== "true") {
    throw new CheckoutGatewayError("CHECKOUT_UNAVAILABLE", 503, "Checkout is temporarily unavailable.");
  }
}

async function activeGuestToken(token: string, source?: string): Promise<string> {
  try { return await requireActiveGuestCart(token, source); }
  catch (error) {
    if (error instanceof GuestCartContextError) throw new CheckoutGatewayError(error.code, error.status, error.message);
    throw error;
  }
}

async function requireCheckoutCart(request: NextRequest): Promise<CheckoutSession> {
  assertCheckoutEnabled();
  const owner = await resolveCartOwner(request);
  // The unified account cart is a saved snapshot, not the browser Woo session.
  if (owner.kind === "customer") {
    throw new CheckoutGatewayError("NATIVE_CUSTOMER_CHECKOUT_REQUIRED", 409, "Account checkout requires native WooCommerce customer ownership. Your saved account cart is preserved.");
  }
  const token = getCartToken(request);
  if (!token) throw new CheckoutGatewayError("CHECKOUT_CART_REQUIRED", 409, "Return to your shopping cart first.");
  const sourceHash = await activeGuestToken(token);
  return { token, sourceHash, owner };
}

async function verifyOwner(request: NextRequest, expected: CartOwner): Promise<void> {
  const owner = await resolveCartOwner(request);
  if (owner.kind !== expected.kind || (owner.kind === "customer" && expected.kind === "customer" &&
      (owner.customer.id !== expected.customer.id || owner.authToken !== expected.authToken))) {
    throw new CheckoutGatewayError("CHECKOUT_OWNER_CHANGED", 409, "Your checkout session changed.");
  }
}

function location(value: unknown): DeliveryLocation | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  if (data.country !== "BD" || typeof data.state !== "string" || typeof data.city !== "string" || typeof data.postcode !== "string") return null;
  return { country: "BD", state: data.state, city: data.city, postcode: data.postcode };
}

function estimateAddress(address: ShippingAddress) {
  // The browser session contains only the data needed for delivery estimation.
  // Full customer PII remains in the private draft until native checkout exists.
  return { first_name: "", last_name: "", company: "", address_1: "", address_2: "", phone: "", country: address.country, state: address.state, city: address.city, postcode: address.postcode };
}

async function requestCheckoutCart(request: NextRequest, session: CheckoutSession, endpoint: CartEndpoint, body?: unknown): Promise<GuestCheckoutCartResult> {
  await verifyOwner(request, session.owner);
  const base = env.WORDPRESS_URL.replace(/\/+$/, "");
  const url = new URL(`${base}/wp-json/wc/store/v1/cart${endpoint}`);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new CheckoutGatewayError("CHECKOUT_UNAVAILABLE", 503, "Checkout is temporarily unavailable.");
  }
  try {
    const response = await fetch(url, {
      method: body === undefined ? "GET" : "POST",
      credentials: "omit", cache: "no-store", redirect: "error",
      headers: { Accept: "application/json", "Cart-Token": session.token, "Cache-Control": "no-store", ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(15000),
    });
    if (!(response.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) {
      throw new CheckoutGatewayError("INVALID_CHECKOUT_RESPONSE", 502, "Invalid checkout service response.");
    }
    if (!response.ok) {
      const status = response.status === 429 ? 429 : [400, 404, 409, 422].includes(response.status) ? 409 : 502;
      throw new CheckoutGatewayError("CHECKOUT_CART_UPDATE_FAILED", status, "WooCommerce could not confirm this checkout operation. Refresh checkout before retrying.");
    }
    const payload: unknown = await response.json();
    const parsed = checkoutResponseSchema.safeParse(payload);
    const nextToken = response.headers.get("Cart-Token");
    if (!parsed.success || !isValidCartToken(nextToken) || typeof payload !== "object" || payload === null) {
      throw new CheckoutGatewayError("INVALID_CHECKOUT_RESPONSE", 502, "Invalid checkout service response.");
    }
    const sourceHash = await activeGuestToken(nextToken, session.sourceHash);
    await verifyOwner(request, session.owner);
    const raw = payload as Record<string, unknown>;
    return { cart: parsed.data, token: nextToken, sourceHash, ownerId: session.owner.kind === "customer" ? session.owner.customer.id : null,
      billingLocation: location(raw.billing_address), shippingLocation: location(raw.shipping_address) };
  } catch (error) {
    if (error instanceof CheckoutGatewayError) throw error;
    // The request may have committed. Do not retry mutations automatically.
    throw new CheckoutGatewayError("CHECKOUT_UNAVAILABLE", 503, "Checkout service unavailable. Refresh before retrying.");
  }
}

export function nativeCheckoutResult(result: NativeResult): CheckoutCartResult {
  return { cart: checkoutResponseSchema.parse(result.cart), token:null, sourceHash:"", ownerId:result.ownerId, scope:result.scope,
    billingLocation:location(result.cart.billing_address), shippingLocation:location(result.cart.shipping_address),
    nativeAddresses:{billing_address:result.cart.billing_address,shipping_address:result.cart.shipping_address} };
}
function nativeError(error: unknown): never {
  if (error instanceof NativeCartError || error instanceof GuestCartContextError) throw new CheckoutGatewayError(error.code,error.status,error.message);
  throw error;
}
export async function readCheckout(request: NextRequest): Promise<CheckoutCartResult> {
  assertCheckoutEnabled();
  const owner = await resolveCartOwner(request);
  if (owner.kind === "customer" && nativeCartEnabled()) {
    try { return nativeCheckoutResult(await requestNativeCart(request,{action:"read"})); }
    catch (error) { return nativeError(error); }
  }
  const session = await requireCheckoutCart(request);
  return requestCheckoutCart(request, session, "");
}

export async function executeCheckoutAction(request: NextRequest, action: CheckoutAction): Promise<CheckoutCartResult> {
  assertCheckoutEnabled();
  const owner = await resolveCartOwner(request);
  if (owner.kind === "customer" && nativeCartEnabled()) {
    try { return nativeCheckoutResult(await requestNativeCart(request,{...action,scope:requireNativeScope(request)})); }
    catch (error) { return nativeError(error); }
  }
  const session = await requireCheckoutCart(request);
  switch (action.action) {
    case "update-address": {
      if (!isValidBangladeshDistrict(action.billing_address.state) || !isValidBangladeshDistrict(action.shipping_address.state)) {
        throw new CheckoutGatewayError("INVALID_CHECKOUT_DISTRICT", 400, "Select a valid Bangladesh district.");
      }
      return requestCheckoutCart(request, session, "/update-customer", {
        billing_address: { ...estimateAddress(action.billing_address), email: "" },
        shipping_address: estimateAddress(action.shipping_address),
      });
    }
    case "select-shipping": {
      const current = await requestCheckoutCart(request, session, "");
      if (!current.cart.shipping_rates.some(pkg => pkg.package_id === action.package_id && pkg.shipping_rates.some(rate => rate.rate_id === action.rate_id))) {
        throw new CheckoutGatewayError("SHIPPING_RATE_CHANGED", 409, "The selected delivery method is no longer available.");
      }
      return requestCheckoutCart(request, { ...session, token: current.token }, "/select-shipping-rate", { package_id: action.package_id, rate_id: action.rate_id });
    }
    case "apply-coupon":
    case "remove-coupon":
      return requestCheckoutCart(request, session, action.action === "apply-coupon" ? "/apply-coupon" : "/remove-coupon", { code: action.code });
  }
}
