"use client";

import { useAuthStore } from "@/stores/auth-store";

export const UNIFIED_CART_ENABLED =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_UNIFIED_CART_ENABLED === "true";

/** undefined means authentication is not settled. */
export function currentCartOwner(): string | undefined {
  if (!UNIFIED_CART_ENABLED) return "browser";
  const state = useAuthStore.getState();
  if (!state.initialized || state.activeOperation !== null) return undefined;
  if (state.status === "guest") return "guest";
  if (state.status === "authenticated" && state.customer) return String(state.customer.id);
  return undefined;
}
