import type { NextRequest } from "next/server";
import { z } from "zod";
import { env } from "@/config/env";
import { AuthError } from "@/lib/auth/errors";
import { validateAuthRequest, readAuthJsonBody } from "@/lib/auth/request";
import { authJson, handleAuthError } from "@/lib/auth/response";
import { requireCustomerCartOwner } from "@/lib/cart/account-owner";

const scope = z.string().regex(/^[a-f0-9]{64}$/);
const id = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const quantity = z.number().int().min(1).max(9999);
const key = z.string().min(1).max(200);
const code = z.string().trim().min(1).max(200).regex(/^[^\x00-\x1f\x7f]+$/);
const inputSchema = z.discriminatedUnion("action", [
  z.object({action:z.literal("read")}).strict(),
  z.object({action:z.literal("add"),scope,id,quantity}).strict(),
  z.object({action:z.literal("update"),scope,key,quantity}).strict(),
  z.object({action:z.literal("remove"),scope,key}).strict(),
  z.object({action:z.literal("apply-coupon"),scope,code}).strict(),
  z.object({action:z.literal("remove-coupon"),scope,code}).strict(),
  z.object({action:z.literal("delivery"),scope,state:z.string().min(1).max(20),city:z.string().trim().min(1).max(100),postcode:z.string().max(20)}).strict(),
  z.object({action:z.literal("shipping"),scope,packageId:z.number().int().nonnegative(),rateId:z.string().min(1).max(200)}).strict(),
  z.object({action:z.literal("review"),scope,acceptTerms:z.literal(true)}).strict(),
]);
const money = z.string().regex(/^\d+(?:\.\d+)?$/);
const resultSchema = z.object({
  ownerId:id, scope,
  items:z.array(z.object({key,id,variationId:z.number().int().nonnegative(),quantity,name:z.string(),lineTotal:money}).strict()).max(100),
  coupons:z.array(z.string()).max(100), currency:z.string().regex(/^[A-Z]{3}$/), total:money,
  needsShipping:z.boolean(), shippingMethods:z.array(z.string()), shippingRates:z.array(z.object({packageId:z.number().int().nonnegative(),rateId:z.string(),label:z.string(),cost:money}).strict()), paymentReady:z.literal(false), reviewed:z.boolean(),
}).strict();

export async function POST(request: NextRequest) {
  try {
    validateAuthRequest(request,true);
    if (process.env.NODE_ENV !== "development" || env.APP_ENV !== "development" || process.env.TECHBAZAR_NATIVE_OPERATIONS_ENABLED !== "true") throw new AuthError("AUTH_UNAVAILABLE");
    const input = inputSchema.safeParse(await readAuthJsonBody(request));
    if (!input.success) throw new AuthError("INVALID_INPUT");
    const owner = await requireCustomerCartOwner(request);
    const secret = process.env.TECHBAZAR_AUTH_SERVICE_SECRET;
    if (!secret || !/^[a-f0-9]{64}$/.test(secret)) throw new AuthError("AUTH_UNAVAILABLE");
    const url = new URL(`${env.WORDPRESS_URL.replace(/\/+$/, "")}/wp-json/techbazar/v1/auth/cart/native-operations`);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) throw new AuthError("AUTH_UNAVAILABLE");
    const response = await fetch(url, {method:"POST",credentials:"omit",redirect:"error",cache:"no-store",headers:{Accept:"application/json","Content-Type":"application/json","X-TechBazar-Auth-Key":secret,"X-TechBazar-Session":owner.authToken},body:JSON.stringify(input.data),signal:AbortSignal.timeout(30000)});
    if (response.status === 401) throw new AuthError("SESSION_EXPIRED");
    if (response.status === 409) return authJson({code:"NATIVE_OPERATION_BLOCKED",error:"Operation blocked or incomplete. Reload the native cart before retrying."},409);
    if (!response.ok || !(response.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) throw new AuthError("AUTH_UNAVAILABLE");
    const result = resultSchema.safeParse(await response.json());
    if (!result.success || result.data.ownerId !== owner.customer.id || result.data.reviewed !== (input.data.action === "review")) throw new AuthError("AUTH_UNAVAILABLE");
    const current = await requireCustomerCartOwner(request);
    if (current.customer.id !== owner.customer.id || current.authToken !== owner.authToken) throw new AuthError("SESSION_EXPIRED");
    return authJson(result.data);
  } catch (error) { return handleAuthError(error); }
}
