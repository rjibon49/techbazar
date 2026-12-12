import "client-only";

import type { Cart } from "@/lib/cart/schemas";
import { finalizeCheckoutSchema, checkoutValidationResponseSchema, type CheckoutReviewInput, type CheckoutValidationResponse } from "./validation";
import { reviewCartFingerprint } from "./review-fingerprint";
import { CheckoutClientError, checkoutScope } from "./client";

export async function reviewCheckout(input: CheckoutReviewInput, cart: Cart): Promise<CheckoutValidationResponse> {
  const body = finalizeCheckoutSchema.parse({ ...input, expected_cart_fingerprint: await reviewCartFingerprint(cart) });
  const response = await fetch("/api/checkout/validate", {
    method: "POST", credentials: "same-origin", cache: "no-store", redirect: "error",
    headers: { Accept: "application/json", "Content-Type": "application/json", "X-TechBazar-Auth": "1" },
    body: JSON.stringify(body), signal: AbortSignal.timeout(90000),
  });
  let payload: unknown;
  try { payload = await response.json(); }
  catch { throw new CheckoutClientError("Invalid checkout validation response.", 502, "INVALID_CHECKOUT_VALIDATION_RESPONSE"); }
  if (!response.ok) {
    const error = typeof payload === "object" && payload !== null ? payload as Record<string, unknown> : {};
    throw new CheckoutClientError(typeof error.error === "string" ? error.error : "Unable to validate checkout.", response.status,
      typeof error.code === "string" ? error.code : "CHECKOUT_VALIDATION_FAILED");
  }
  const parsed = checkoutValidationResponseSchema.safeParse(payload);
  if (!parsed.success) throw new CheckoutClientError("Invalid checkout validation response.", 502, "INVALID_CHECKOUT_VALIDATION_RESPONSE");
  return parsed.data;
}
