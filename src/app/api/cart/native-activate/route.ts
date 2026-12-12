import type { NextRequest } from "next/server";
import { validateAuthRequest } from "@/lib/auth/request";
import { authJson, handleAuthError } from "@/lib/auth/response";
import { requireCustomerCartOwner } from "@/lib/cart/account-owner";
import { getCartToken } from "@/lib/cart/session";
import { requestNativeCart, NativeCartError } from "@/lib/cart/native-cart-gateway";
import { GuestCartContextError } from "@/lib/cart/guest-context";
import { cartSchema } from "@/lib/cart/schemas";

export async function POST(request: NextRequest) {
  try {
    validateAuthRequest(request,true);
    const owner = await requireCustomerCartOwner(request);
    if (request.headers.get("X-TechBazar-Cart-Owner") !== String(owner.customer.id)) return authJson({code:"CART_OWNER_CHANGED",error:"Your account changed."},409);
    const guestToken = getCartToken(request);
    const result = await requestNativeCart(request,{action:"activate",...(guestToken?{guestToken}:{})});
    const response = authJson({ownerId:result.ownerId,revision:result.revision,scope:result.scope,cart:cartSchema.parse(result.cart)});
    // Do not emit a late Set-Cookie that could erase a new cart after logout.
    // The source is retired server-side; explicit recovery clears old cookies.
    return response;
  } catch (error) {
    if (error instanceof NativeCartError || error instanceof GuestCartContextError) return authJson({code:error.code,error:error.message},error.status);
    return handleAuthError(error);
  }
}
