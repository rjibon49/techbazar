import "client-only";

import { checkoutActionSchema, checkoutResponseSchema, type CheckoutAction, type CheckoutResponse } from "./schemas";

import { currentCartOwner } from "@/lib/cart/storefront-cart-mode";

let scope: string | null = null;
let scopeOwner: string | undefined;
export function checkoutScope(): string | null { return scopeOwner === currentCartOwner() ? scope : null; }

export class CheckoutClientError extends Error {
  constructor(message: string, public readonly status: number, public readonly code: string) {
    super(message);
    this.name = "CheckoutClientError";
  }
}

async function requestCheckout(action?: CheckoutAction, signal?: AbortSignal): Promise<CheckoutResponse> {
  const owner = currentCartOwner();
  const body = action === undefined ? undefined : JSON.stringify(checkoutActionSchema.parse(action));
  const timeout = AbortSignal.timeout(120000);
  const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
  try {
    const response = await fetch("/api/checkout", {
      method: body === undefined ? "GET" : "POST", credentials: "same-origin", cache: "no-store", redirect: "error",
      headers: { Accept: "application/json", "X-TechBazar-Auth": "1", ...(body === undefined ? {} : { "Content-Type": "application/json", ...(checkoutScope()?{"X-TechBazar-Cart-Scope":checkoutScope()!}:{}) }) },
      ...(body === undefined ? {} : { body }), signal: requestSignal,
    });
    let payload: unknown;
    try { payload = await response.json(); }
    catch { throw new CheckoutClientError("Invalid checkout response.", 502, "INVALID_CHECKOUT_RESPONSE"); }
    if (!response.ok) {
      const data = typeof payload === "object" && payload !== null && !Array.isArray(payload) ? payload as Record<string, unknown> : {};
      throw new CheckoutClientError(typeof data.error === "string" ? data.error : "Checkout request failed.", response.status, typeof data.code === "string" ? data.code : "CHECKOUT_REQUEST_FAILED");
    }
    const result = checkoutResponseSchema.safeParse(payload);
    if (!result.success) throw new CheckoutClientError("Invalid checkout response.", 502, "INVALID_CHECKOUT_RESPONSE");
    if (requestSignal.aborted || owner !== currentCartOwner()) throw new CheckoutClientError("Checkout owner changed.",409,"CHECKOUT_OWNER_CHANGED");
    const suppliedScope = response.headers.get("X-TechBazar-Cart-Scope");
    scopeOwner = owner;
    scope = suppliedScope && /^[a-f0-9]{64}$/.test(suppliedScope) ? suppliedScope : null;
    return result.data;
  } catch (error) {
    if (error instanceof CheckoutClientError) throw error;
    if (error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError")) {
      throw new CheckoutClientError("Checkout request ended or timed out. Refresh before retrying.", 504, "CHECKOUT_TIMEOUT");
    }
    throw new CheckoutClientError("Unable to connect to checkout.", 503, "CHECKOUT_UNAVAILABLE");
  }
}
export function getCheckout(signal?: AbortSignal): Promise<CheckoutResponse> { return requestCheckout(undefined, signal); }
export function updateCheckout(action: CheckoutAction): Promise<CheckoutResponse> { return requestCheckout(action); }
