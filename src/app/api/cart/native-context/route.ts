import type { NextRequest } from "next/server";
import { z } from "zod";
import { env } from "@/config/env";
import { AuthError } from "@/lib/auth/errors";
import { validateAuthRequest } from "@/lib/auth/request";
import { authJson, handleAuthError } from "@/lib/auth/response";
import { requireCustomerCartOwner } from "@/lib/cart/account-owner";
import { getCartToken } from "@/lib/cart/session";

const nativeContextSchema = z.object({
  ownerId: z.number().int().positive(),
  wooVersion: z.string().min(1).max(80),
  tokenValidationAvailable: z.boolean(),
  storeApiSessionHandlerAvailable: z.boolean(),
  browserCartContext: z.enum(["absent", "unsupported", "invalid", "guest", "owner-claim-matches", "owner-mismatch"]),
  paymentReady: z.literal(false),
}).strict();

export async function GET(request: NextRequest) {
  try {
    validateAuthRequest(request);
    if (process.env.NODE_ENV !== "development" || env.APP_ENV !== "development" || process.env.TECHBAZAR_NATIVE_CART_PROBE_ENABLED !== "true") {
      throw new AuthError("AUTH_UNAVAILABLE");
    }
    const owner = await requireCustomerCartOwner(request);
    const secret = process.env.TECHBAZAR_AUTH_SERVICE_SECRET;
    if (!secret || !/^[a-f0-9]{64}$/.test(secret)) throw new AuthError("AUTH_UNAVAILABLE");
    const url = new URL(`${env.WORDPRESS_URL.replace(/\/+$/, "")}/wp-json/techbazar/v1/auth/cart/native-context`);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) throw new AuthError("AUTH_UNAVAILABLE");
    const response = await fetch(url, {
      method: "POST", credentials: "omit", redirect: "error", cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json", "X-TechBazar-Auth-Key": secret, "X-TechBazar-Session": owner.authToken },
      body: JSON.stringify({ cartToken: getCartToken(request) }),
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 401) throw new AuthError("SESSION_EXPIRED");
    if (!response.ok || !(response.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) throw new AuthError("AUTH_UNAVAILABLE");
    const parsed = nativeContextSchema.safeParse(await response.json());
    if (!parsed.success || parsed.data.ownerId !== owner.customer.id) throw new AuthError("AUTH_UNAVAILABLE");
    const current = await requireCustomerCartOwner(request);
    if (current.customer.id !== owner.customer.id || current.authToken !== owner.authToken) throw new AuthError("SESSION_EXPIRED");
    return authJson(parsed.data);
  } catch (error) {
    return handleAuthError(error);
  }
}
