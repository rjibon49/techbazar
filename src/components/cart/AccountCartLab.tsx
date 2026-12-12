"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { useAuthStore } from "@/stores/auth-store";
import { formatCartAmount } from "@/lib/cart/format";
import { requestAccountCart, type AccountCartCommand, type AccountCartRecord } from "@/lib/cart/account-client";

function identityMatches(id: number) {
  const auth = useAuthStore.getState();
  return auth.initialized && auth.status === "authenticated" &&
    auth.activeOperation === null && auth.customer?.id === id;
}

function AccountCartSession({ ownerId }: { ownerId: number }) {
  const [record, setRecord] = useState<AccountCartRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [productId, setProductId] = useState("");
  const mounted = useRef(false);
  const active = useRef<AbortController | null>(null);
  const current = useRef<AccountCartRecord | null>(null);

  const load = useCallback(async (signal: AbortSignal) => {
    try {
      const result = await requestAccountCart(ownerId, undefined, signal);
      if (!mounted.current || signal.aborted || !identityMatches(ownerId)) return;
      current.current = result;
      setRecord(result);
      setError(null);
    } catch (cause) {
      if (!mounted.current || signal.aborted || !identityMatches(ownerId)) return;
      current.current = null;
      setRecord(null);
      setError(cause instanceof Error ? cause.message : "Unable to load account cart.");
    }
  }, [ownerId]);

  useEffect(() => {
    mounted.current = true;
    const controller = new AbortController();
    active.current = controller;
    void requestAccountCart(ownerId, undefined, controller.signal)
      .then((result) => {
        if (!mounted.current || controller.signal.aborted ||
            active.current !== controller || !identityMatches(ownerId)) return;
        current.current = result;
        setRecord(result);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!mounted.current || controller.signal.aborted ||
            active.current !== controller || !identityMatches(ownerId)) return;
        current.current = null;
        setRecord(null);
        setError(cause instanceof Error ? cause.message : "Unable to load account cart.");
      })
      .finally(() => {
        if (active.current === controller) active.current = null;
      });
    return () => {
      mounted.current = false;
      active.current?.abort();
      active.current = null;
      current.current = null;
    };
  }, [ownerId]);

  async function refresh() {
    if (active.current || !identityMatches(ownerId)) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setNotice(null);
    try { await load(controller.signal); }
    finally {
      if (active.current === controller) {
        active.current = null;
        if (mounted.current) setBusy(false);
      }
    }
  }

  async function mutate(command: AccountCartCommand) {
    if (active.current || !identityMatches(ownerId) || current.current?.scope !== command.scope) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await requestAccountCart(ownerId, command, controller.signal);
      if (!mounted.current || controller.signal.aborted || !identityMatches(ownerId)) return;
      current.current = result;
      setRecord(result);
      setNotice(result.migration
        ? result.migration.replayed ? "This guest cart was already imported." : "Guest cart snapshot imported."
        : "Account cart updated.");
    } catch (cause) {
      if (!mounted.current || controller.signal.aborted || !identityMatches(ownerId)) return;
      // Never replay a mutation automatically: it may already have committed.
      current.current = null;
      setRecord(null);
      setError((cause instanceof Error ? cause.message : "Account cart request failed.") + " Refresh before attempting another change.");
    } finally {
      if (active.current === controller) {
        active.current = null;
        if (mounted.current) setBusy(false);
      }
    }
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!record) return;
    const id = Number(productId);
    if (!Number.isSafeInteger(id) || id <= 0) {
      setError("Enter a valid simple product ID.");
      return;
    }
    void mutate({ action: "add", scope: record.scope, input: { id, quantity: 1 } });
  }

  return (
    <div className="space-y-5 rounded-xl border border-border bg-surface p-5">
      <h1 className="text-2xl font-bold">Account Cart — Development Test</h1>
      <p className="text-sm text-muted">This saved account cart is used by the storefront when unified cart mode is enabled. Native account checkout, variations and coupons are not enabled.</p>
      <Button variant="outline" disabled={busy || (!record && !error)} onClick={() => void refresh()}>Refresh account cart</Button>
      {!record && !error && <p role="status">Loading account cart...</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="text-sm text-green-700">{notice}</p>}
      {record && <>
        <p className="text-sm text-muted">Revision: {record.revision}</p>
        <Button disabled={busy} onClick={() => {
          if (window.confirm("Import the current browser cart into your saved account cart? The original browser cart will remain unchanged.")) {
            void mutate({ action: "migrate", scope: record.scope });
          }
        }}>Import browser cart</Button>
        <form className="flex flex-wrap gap-2" onSubmit={add}>
          <label className="flex items-center gap-2 text-sm">Simple product ID
            <input className="rounded-md border border-border bg-background p-2" required type="number" min={1} step={1} value={productId} disabled={busy} onChange={event => setProductId(event.target.value)} />
          </label>
          <Button type="submit" disabled={busy}>Add test product</Button>
        </form>
        {record.cart.items.length === 0 && <p>Saved account cart is empty.</p>}
        {record.cart.items.map(item => {
          const step = item.quantity_limits.multiple_of;
          const next = item.quantity + step;
          const previous = item.quantity - step;
          return <div key={item.key} className="space-y-2 rounded-md border border-border p-3">
            <p className="font-medium">{item.name}</p>
            <p className="text-sm">Quantity: {item.quantity} · {formatCartAmount(item.totals.line_total, record.cart.totals)}</p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" disabled={busy || !item.quantity_limits.editable || previous < Math.max(1, item.quantity_limits.minimum)} onClick={() => void mutate({ action: "update", scope: record.scope, input: { key: item.key, quantity: previous } })}>Decrease</Button>
              <Button size="sm" variant="outline" disabled={busy || !item.quantity_limits.editable || item.sold_individually || next > Math.min(9999, item.quantity_limits.maximum)} onClick={() => void mutate({ action: "update", scope: record.scope, input: { key: item.key, quantity: next } })}>Increase</Button>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => void mutate({ action: "remove", scope: record.scope, input: { key: item.key } })}>Remove</Button>
            </div>
          </div>;
        })}
        <p className="font-semibold">Estimated total: {formatCartAmount(record.cart.totals.total_price, record.cart.totals)}</p>
      </>}
      <Link href="/cart" className="text-sm text-primary underline">Return to shopping cart</Link>
      <Link href="/cart-session-recovery" className="block text-sm text-primary underline">Recover imported or expired browser cart</Link>
    </div>
  );
}

export default function AccountCartLab() {
  const initialized = useAuthStore(s => s.initialized);
  const status = useAuthStore(s => s.status);
  const operation = useAuthStore(s => s.activeOperation);
  const customerId = useAuthStore(s => s.customer?.id ?? null);
  if (!initialized || operation !== null || status === "loading" || status === "idle") return <p role="status">Checking account session...</p>;
  if (status !== "authenticated" || customerId === null) return <Link href="/login" className="text-primary underline">Sign in to test your account cart</Link>;
  return <AccountCartSession key={customerId} ownerId={customerId} />;
}
