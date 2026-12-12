"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { useCartStore } from "@/stores/cart-store";
import { useAuthStore } from "@/stores/auth-store";

export default function CartSessionRecovery() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const running = useRef(false);
  const cartBusy = useCartStore(s => s.isMutating || s.status === "loading");
  const authReady = useAuthStore(s => s.initialized && s.activeOperation === null && (s.status === "guest" || s.status === "authenticated"));

  async function recover() {
    if (running.current || cartBusy || !authReady) return;
    if (!window.confirm("Clear the imported or expired browser cart reference and its guest checkout draft? Your saved account cart will remain unchanged.")) return;
    running.current = true;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/cart/retire-browser", {
        method: "POST", credentials: "same-origin", cache: "no-store", redirect: "error",
        headers: { Accept: "application/json", "Content-Type": "application/json", "X-TechBazar-Auth": "1" },
        body: JSON.stringify({ confirm: true }), signal: AbortSignal.timeout(45000),
      });
      const data: unknown = await response.json();
      if (!response.ok || typeof data !== "object" || data === null || !("success" in data) || data.success !== true) {
        const message = typeof data === "object" && data !== null && "error" in data && typeof data.error === "string" ? data.error : "Browser cart recovery failed.";
        throw new Error(message);
      }
      setDone(true);
      // A full reload clears the in-memory cart context without replaying any mutation.
      window.location.assign("/cart");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Browser cart recovery failed.");
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  return <section className="mx-auto max-w-xl space-y-4 rounded-xl border border-border bg-surface p-5">
    <h1 className="text-xl font-semibold">Recover Browser Cart</h1>
    <p className="text-sm text-muted">Use this only after importing a browser cart, or if its session is invalid or expired. Active, unimported carts are preserved. This clears the local browser reference and guest checkout draft, not the saved account cart or WooCommerce database.</p>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {done && <p role="status">Browser cart reference cleared. Returning to your cart...</p>}
    <Button type="button" loading={busy} disabled={busy || done || cartBusy || !authReady} onClick={() => void recover()}>Clear Imported or Expired Browser Cart</Button>
    <Link href="/cart" className="block text-sm font-medium text-primary">Return to Cart</Link>
  </section>;
}
