import "server-only";

import { env } from "@/config/env";
import { isValidCartToken } from "./session";

export interface GuestCartContext {
  sourceHash: string;
  retired: boolean;
}

export class GuestCartContextError extends Error {
  constructor(public readonly code: string, public readonly status: number, message: string) {
    super(message);
    this.name = "GuestCartContextError";
  }
}

export function guestContextRequired(): boolean {
  return process.env.TECHBAZAR_GUEST_CONTEXT_ENABLED === "true" ||
    process.env.NEXT_PUBLIC_UNIFIED_CART_ENABLED === "true";
}

function unavailable(): GuestCartContextError {
  return new GuestCartContextError("GUEST_CONTEXT_UNAVAILABLE", 503, "Unable to verify your shopping session.");
}

export async function inspectGuestCart(token: string): Promise<GuestCartContext> {
  if (process.env.NODE_ENV !== "development" || env.APP_ENV !== "development" ||
      process.env.TECHBAZAR_GUEST_CONTEXT_ENABLED !== "true") throw unavailable();
  if (!isValidCartToken(token)) {
    throw new GuestCartContextError("GUEST_CART_TOKEN_INVALID", 409, "Invalid shopping session. Open /cart-session-recovery to reset it.");
  }
  const secret = process.env.TECHBAZAR_AUTH_SERVICE_SECRET;
  if (!secret || !/^[a-f0-9]{64}$/.test(secret)) throw unavailable();
  try {
    const url = new URL(`${env.WORDPRESS_URL.replace(/\/+$/, "")}/wp-json/techbazar/v1/auth/cart/guest-context`);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) throw unavailable();
    const response = await fetch(url, {
      method: "POST", credentials: "omit", redirect: "error", cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json", "X-TechBazar-Auth-Key": secret, "Cache-Control": "no-store" },
      body: JSON.stringify({ cartToken: token }), signal: AbortSignal.timeout(15000),
    });
    if (!(response.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) throw unavailable();
    const payload: unknown = await response.json();
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) throw unavailable();
    const data = payload as Record<string, unknown>;
    if (response.status === 409 && data.code === "GUEST_MIGRATION_PENDING") {
      throw new GuestCartContextError("GUEST_MIGRATION_PENDING",409,"Cart migration needs reconciliation. Do not clear this browser cart.");
    }
    if (response.status === 409 && data.code === "GUEST_CART_TOKEN_INVALID") {
      throw new GuestCartContextError("GUEST_CART_TOKEN_INVALID", 409, "Invalid or expired shopping session. Open /cart-session-recovery to reset it.");
    }
    if (!response.ok || typeof data.sourceHash !== "string" || !/^[a-f0-9]{64}$/.test(data.sourceHash) || typeof data.retired !== "boolean") throw unavailable();
    return { sourceHash: data.sourceHash, retired: data.retired };
  } catch (error) {
    if (error instanceof GuestCartContextError) throw error;
    throw unavailable();
  }
}

export async function requireActiveGuestCart(token: string, expectedSource?: string): Promise<string> {
  const context = await inspectGuestCart(token);
  if (context.retired) throw new GuestCartContextError("GUEST_CART_RETIRED", 409, "This browser cart was already imported. Open /cart-session-recovery before starting another cart.");
  if (expectedSource !== undefined && context.sourceHash !== expectedSource) {
    throw new GuestCartContextError("CART_OWNER_CHANGED", 409, "Your shopping session changed. Refresh before continuing.");
  }
  return context.sourceHash;
}
