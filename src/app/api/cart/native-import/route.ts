import type { NextRequest } from "next/server";
import { z } from "zod";
import { env } from "@/config/env";
import { AuthError } from "@/lib/auth/errors";
import { validateAuthRequest, readAuthJsonBody } from "@/lib/auth/request";
import { authJson, handleAuthError } from "@/lib/auth/response";
import { requireCustomerCartOwner } from "@/lib/cart/account-owner";

const revision = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER - 1);
const inputSchema = z.object({ revision }).strict();
const resultSchema = z.object({
  ownerId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  revision,
  items: z.array(z.object({
    id: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    quantity: z.number().int().min(1).max(9999),
  }).strict()).max(100),
  snapshotRetained: z.literal(true),
  paymentReady: z.literal(false),
}).strict();

export async function POST(request: NextRequest) {
  try {
    validateAuthRequest(request, true);
    if (process.env.NODE_ENV !== "development" || env.APP_ENV !== "development" ||
        process.env.TECHBAZAR_HEADLESS_NATIVE_IMPORT_ENABLED !== "true") {
      throw new AuthError("AUTH_UNAVAILABLE");
    }
    const input = inputSchema.safeParse(await readAuthJsonBody(request));
    if (!input.success) throw new AuthError("INVALID_INPUT");
    const owner = await requireCustomerCartOwner(request);
    const secret = process.env.TECHBAZAR_AUTH_SERVICE_SECRET;
    if (!secret || !/^[a-f0-9]{64}$/.test(secret)) throw new AuthError("AUTH_UNAVAILABLE");
    const url = new URL(`${env.WORDPRESS_URL.replace(/\/+$/, "")}/wp-json/techbazar/v1/auth/cart/native-import`);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
      throw new AuthError("AUTH_UNAVAILABLE");
    }
    const response = await fetch(url, {
      method: "POST", credentials: "omit", redirect: "error", cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json",
        "X-TechBazar-Auth-Key": secret, "X-TechBazar-Session": owner.authToken },
      body: JSON.stringify(input.data), signal: AbortSignal.timeout(30000),
    });
    if (response.status === 401) throw new AuthError("SESSION_EXPIRED");
    if (response.status === 409) return authJson({ code: "NATIVE_IMPORT_BLOCKED", error: "Import blocked or incomplete. Inspect both carts before retrying." }, 409);
    if (!response.ok || !(response.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) {
      throw new AuthError("AUTH_UNAVAILABLE");
    }
    const parsed = resultSchema.safeParse(await response.json());
    if (!parsed.success || parsed.data.ownerId !== owner.customer.id || parsed.data.revision !== input.data.revision) {
      throw new AuthError("AUTH_UNAVAILABLE");
    }
    const current = await requireCustomerCartOwner(request);
    if (current.customer.id !== owner.customer.id || current.authToken !== owner.authToken) throw new AuthError("SESSION_EXPIRED");
    return authJson(parsed.data);
  } catch (error) {
    return handleAuthError(error);
  }
}
