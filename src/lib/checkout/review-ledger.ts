import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { env } from "@/config/env";
import type { CartOwner } from "@/lib/cart/account-owner";

// Only the most recent review reference is retained per account or guest source.
// No addresses, payment details or authentication tokens are persisted here.
export async function checkReviewLedger(action:"record"|"verify",owner:CartOwner,guestToken:string|null,reference:string,expiresAt:string):Promise<boolean> {
  if (process.env.TECHBAZAR_UNIFIED_NATIVE_ENABLED!=="true" || process.env.NODE_ENV!=="development" || env.APP_ENV!=="development") return false;
  const secret=process.env.TECHBAZAR_AUTH_SERVICE_SECRET;
  if (!secret || !/^[a-f0-9]{64}$/.test(secret) || !reference || reference.length>2048 || (owner.kind==="guest"&&!guestToken)) return false;
  const expiration=Math.floor(Date.parse(expiresAt)/1000);
  if (!Number.isSafeInteger(expiration) || expiration<=Math.floor(Date.now()/1000)) return false;
  try {
    const url=new URL(`${env.WORDPRESS_URL.replace(/\/+$/, "")}/wp-json/techbazar/v1/auth/cart/review-ledger`);
    if(url.protocol!=="https:"||url.username||url.password||url.search||url.hash) return false;
    const response=await fetch(url,{method:"POST",credentials:"omit",cache:"no-store",redirect:"error",headers:{Accept:"application/json","Content-Type":"application/json","X-TechBazar-Auth-Key":secret,...(owner.kind==="customer"?{"X-TechBazar-Session":owner.authToken}:{})},body:JSON.stringify({action,referenceHash:createHash("sha256").update(reference).digest("hex"),expiresAt:expiration,...(owner.kind==="guest"?{guestToken}:{})}),signal:AbortSignal.timeout(15000)});
    if(!response.ok || !(response.headers.get("content-type")??"").toLowerCase().includes("application/json")) return false;
    const parsed=z.object({current:z.boolean(),paymentReady:z.literal(false)}).strict().safeParse(await response.json());
    return parsed.success&&parsed.data.current;
  } catch { return false; }
}
