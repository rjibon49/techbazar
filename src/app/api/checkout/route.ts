import type { NextRequest } from "next/server";
import { validateAuthRequest, readAuthJsonBody } from "@/lib/auth/request";
import { authJson, handleAuthError } from "@/lib/auth/response";
import { AuthError } from "@/lib/auth/errors";
import { setCartToken } from "@/lib/cart/session";
import { CheckoutGatewayError, assertCheckoutEnabled, readCheckout, executeCheckoutAction } from "@/lib/checkout/gateway";
import { checkoutActionSchema } from "@/lib/checkout/schemas";

function handleError(error: unknown) {
  if (error instanceof CheckoutGatewayError) return authJson({ error: error.message, code: error.code }, error.status);
  return handleAuthError(error);
}

export async function GET(request: NextRequest) {
  try {
    assertCheckoutEnabled();
    validateAuthRequest(request);
    const result = await readCheckout(request);
    const response = authJson(result.cart);
    if (result.token) setCartToken(response, result.token);
    if (result.scope) response.headers.set("X-TechBazar-Cart-Scope",result.scope);
    return response;
  } catch (error) { return handleError(error); }
}

export async function POST(request: NextRequest) {
  try {
    assertCheckoutEnabled();
    validateAuthRequest(request, true);
    const parsed = checkoutActionSchema.safeParse(await readAuthJsonBody(request));
    if (!parsed.success) throw new AuthError("INVALID_INPUT");
    const result = await executeCheckoutAction(request, parsed.data);
    const response = authJson(result.cart);
    if (result.token) setCartToken(response, result.token);
    if (result.scope) response.headers.set("X-TechBazar-Cart-Scope",result.scope);
    return response;
  } catch (error) { return handleError(error); }
}
