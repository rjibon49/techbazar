import "server-only";

import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type {
  FinalizeCheckoutInput,
} from "@/lib/checkout/validation";

// A short-lived, signed review reference, NOT a payment authorization.
// Phase 13 must revalidate the full cart and atomically consume an idempotency key
// with order creation. This module does not reserve stock or process payments.
const ttlSeconds = 300;
const hex = /^[a-f0-9]{64}$/;
interface ReviewClaims {
  v: 1; id: string; ownerId: number | null; sessionBinding: string;
  scope: string; inputHash: string; issuedAt: number; expiresAt: number;
}
function key(): Buffer {
  const value = process.env.TECHBAZAR_CHECKOUT_REVIEW_SECRET;
  if (!value || !hex.test(value)) throw new Error("Checkout review secret unavailable.");
  return Buffer.from(value,"hex");
}
function hmac(domain: string, value: string): string { return createHmac("sha256",key()).update(domain).update("\0").update(value).digest("hex"); }
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") return `{${Object.entries(value).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>`${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
  return JSON.stringify(value) ?? "null";
}
function digest(input: FinalizeCheckoutInput): string { return createHash("sha256").update(canonical(input)).digest("hex"); }
function equal(a: string,b: string): boolean { return hex.test(a)&&hex.test(b)&&timingSafeEqual(Buffer.from(a,"hex"),Buffer.from(b,"hex")); }
export function issueReviewReference(ownerId: number|null, session: string, scope: string, input: FinalizeCheckoutInput) {
  if (!session || !hex.test(scope)) throw new Error("Invalid review binding.");
  const issuedAt = Math.floor(Date.now()/1000);
  const claims: ReviewClaims = {v:1,id:randomUUID(),ownerId,sessionBinding:hmac("session-v1",session),scope,inputHash:digest(input),issuedAt,expiresAt:issuedAt+ttlSeconds};
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return { reviewReference:`${payload}.${hmac("review-v1",payload)}`, reviewExpiresAt:new Date(claims.expiresAt*1000).toISOString() };
}
/** Verifies identity and input binding only. Always re-read and validate the cart. */
export function verifyReviewReference(reference:string, ownerId:number|null, session:string, scope:string, input:FinalizeCheckoutInput): {id:string;expiresAt:number} | null {
  try {
    if (!session || !hex.test(scope) || reference.length>2048) return null;
    const parts=reference.split("."); if(parts.length!==2 || !equal(parts[1],hmac("review-v1",parts[0]))) return null;
    const c=JSON.parse(Buffer.from(parts[0],"base64url").toString("utf8")) as ReviewClaims;
    const now=Math.floor(Date.now()/1000);
    if(c.v!==1 || typeof c.id!=="string" || !/^[a-f0-9-]{36}$/.test(c.id) || c.ownerId!==ownerId || !Number.isSafeInteger(c.issuedAt) || !Number.isSafeInteger(c.expiresAt) || c.expiresAt-c.issuedAt!==ttlSeconds || c.issuedAt>now || c.expiresAt<=now || !equal(c.sessionBinding,hmac("session-v1",session)) || !equal(c.scope,scope) || !equal(c.inputHash,digest(input))) return null;
    return {id:c.id,expiresAt:c.expiresAt};
  } catch { return null; }
}
