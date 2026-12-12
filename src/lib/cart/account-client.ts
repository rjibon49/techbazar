"use client";

import { z } from "zod";
import { cartSchema } from "./schemas";
import { CartClientError } from "./client";
import {
  addCartItemSchema,
  updateCartItemSchema,
  removeCartItemSchema,
} from "./mutation-schemas";

const scopeSchema = z.string().regex(/^[a-f0-9]{64}$/);
const responseSchema = z.object({
  ownerId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  cart: cartSchema,
  revision: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  scope: scopeSchema,
  migration: z.object({ committed: z.literal(true), replayed: z.boolean() }).optional(),
});
const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("add"), input: addCartItemSchema, scope: scopeSchema }).strict(),
  z.object({ action: z.literal("update"), input: updateCartItemSchema, scope: scopeSchema }).strict(),
  z.object({ action: z.literal("remove"), input: removeCartItemSchema, scope: scopeSchema }).strict(),
  z.object({ action: z.literal("migrate"), scope: scopeSchema }).strict(),
]);
export type AccountCartRecord = z.infer<typeof responseSchema>;
export type AccountCartCommand = z.infer<typeof actionSchema>;

export async function requestAccountCart(
  ownerId: number,
  command?: AccountCartCommand,
  signal?: AbortSignal,
): Promise<AccountCartRecord> {
  const timeout = AbortSignal.timeout(90000);
  const response = await fetch("/api/account/cart", {
    method: command ? "POST" : "GET",
    credentials: "same-origin",
    cache: "no-store",
    redirect: "error",
    headers: {
      Accept: "application/json",
      "X-TechBazar-Auth": "1",
      ...(command ? { "Content-Type": "application/json" } : {}),
    },
    ...(command ? { body: JSON.stringify(actionSchema.parse(command)) } : {}),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  const payload: unknown = await response.json();
  if (!response.ok) {
    const error = z.object({ error: z.string().optional(), code: z.string().optional() }).safeParse(payload);
    throw new CartClientError(
      error.success ? error.data.error ?? "Account cart request failed." : "Account cart request failed.",
      response.status,
      error.success ? error.data.code ?? "ACCOUNT_CART_FAILED" : "ACCOUNT_CART_FAILED",
    );
  }
  const parsed = responseSchema.safeParse(payload);
  if (!parsed.success || parsed.data.ownerId !== ownerId) {
    throw new CartClientError("Account cart identity could not be verified.", 409, "ACCOUNT_CART_OWNER_MISMATCH");
  }
  return parsed.data;
}
