import "server-only";

import type { NextRequest } from "next/server";
import { z } from "zod";
import { env } from "@/config/env";
import { AuthError } from "@/lib/auth/errors";
import { requireCustomerCartOwner } from "./account-owner";
import { getCartToken } from "./session";
import { inspectGuestCart } from "./guest-context";
import { checkoutResponseSchema } from "@/lib/checkout/schemas";
import type { CheckoutAction } from "@/lib/checkout/schemas";
import type { AddCartItemInput, UpdateCartItemInput, RemoveCartItemInput, CartCouponInput } from "./mutation-schemas";

export class NativeCartError extends Error {
  constructor(public readonly code: string, public readonly status: number, message: string) { super(message); this.name = "NativeCartError"; }
}
export function nativeCartEnabled(): boolean {
  return process.env.TECHBAZAR_UNIFIED_NATIVE_ENABLED === "true";
}
function unavailable(): NativeCartError { return new NativeCartError("NATIVE_CART_UNAVAILABLE", 503, "Native cart unavailable. Refresh before retrying."); }
export function assertNativeCartEnabled(): void {
  if (!nativeCartEnabled() || process.env.NODE_ENV !== "development" || env.APP_ENV !== "development" || process.env.NEXT_PUBLIC_UNIFIED_CART_ENABLED !== "true" || process.env.NEXT_PUBLIC_UNIFIED_NATIVE_ENABLED !== "true" || process.env.TECHBAZAR_GUEST_CONTEXT_ENABLED !== "true") throw unavailable();
}
export type NativeAction = { action: "read" } | { action: "activate"; guestToken?: string } | ({ scope: string } & (
  ({ action: "add" } & AddCartItemInput) | ({ action: "update" } & UpdateCartItemInput) |
  ({ action: "remove" } & RemoveCartItemInput) | ({ action: "apply-coupon" | "remove-coupon" } & CartCouponInput) |
  CheckoutAction | { action: "review" }
));
const locationSchema = z.object({ first_name:z.string(),last_name:z.string(),company:z.string(),address_1:z.string(),address_2:z.string(),city:z.string(),state:z.string(),postcode:z.string(),country:z.string() });
const rawSchema = checkoutResponseSchema.extend({ billing_address:locationSchema.extend({email:z.string(),phone:z.string()}),shipping_address:locationSchema });
const resultSchema = z.object({ownerId:z.number().int().positive().max(Number.MAX_SAFE_INTEGER),revision:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),scope:z.string().regex(/^[a-f0-9]{64}$/),cart:rawSchema,paymentReady:z.literal(false)}).strict();
export type NativeResult = z.infer<typeof resultSchema>;
const allowedErrors = new Set(["NATIVE_ACTIVATION_REQUIRED","NATIVE_RECONCILIATION_REQUIRED","NATIVE_CART_CHANGED","NATIVE_CART_BUSY","NATIVE_OPERATION_BLOCKED","NATIVE_CONTEXT_UNAVAILABLE"]);

export function requireNativeScope(request: NextRequest): string {
  const scope = request.headers.get("X-TechBazar-Cart-Scope");
  if (!scope || !/^[a-f0-9]{64}$/.test(scope)) throw new NativeCartError("ACCOUNT_CART_SCOPE_REQUIRED",409,"Refresh your cart before changing it.");
  return scope;
}
export async function assertNoUnmigratedGuest(request: NextRequest): Promise<void> {
  const token = getCartToken(request);
  if (token) {
    const context = await inspectGuestCart(token);
    if (!context.retired) throw new NativeCartError("NATIVE_ACTIVATION_REQUIRED",409,"Import the browser cart before continuing.");
  }
}
export async function requestNativeCart(request: NextRequest, action: NativeAction): Promise<NativeResult> {
  assertNativeCartEnabled();
  const owner = await requireCustomerCartOwner(request);
  if (action.action !== "activate") await assertNoUnmigratedGuest(request);
  const secret = process.env.TECHBAZAR_AUTH_SERVICE_SECRET;
  if (!secret || !/^[a-f0-9]{64}$/.test(secret)) throw unavailable();
  const url = new URL(`${env.WORDPRESS_URL.replace(/\/+$/, "")}/wp-json/techbazar/v1/auth/cart/unified-native`);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) throw unavailable();
  try {
    const response = await fetch(url,{method:"POST",credentials:"omit",cache:"no-store",redirect:"error",headers:{Accept:"application/json","Content-Type":"application/json","X-TechBazar-Auth-Key":secret,"X-TechBazar-Session":owner.authToken},body:JSON.stringify(action),signal:AbortSignal.timeout(45000)});
    if (response.status === 401) throw new AuthError("SESSION_EXPIRED");
    if (!(response.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) throw unavailable();
    const data: unknown = await response.json();
    if (!response.ok) {
      const e = z.object({code:z.string()}).safeParse(data);
      if (response.status===409 && e.success && allowedErrors.has(e.data.code)) throw new NativeCartError(e.data.code,409,e.data.code==="NATIVE_ACTIVATION_REQUIRED"?"Activate native cart first.":"Native cart changed or could not be updated. Refresh; do not replay failed mutations.");
      throw unavailable();
    }
    const parsed = resultSchema.safeParse(data);
    if (!parsed.success || parsed.data.ownerId !== owner.customer.id) throw unavailable();
    const latest = await requireCustomerCartOwner(request);
    if (latest.customer.id !== owner.customer.id || latest.authToken !== owner.authToken) throw new AuthError("SESSION_EXPIRED");
    return parsed.data;
  } catch (error) {
    if (error instanceof AuthError || error instanceof NativeCartError) throw error;
    throw unavailable();
  }
}
