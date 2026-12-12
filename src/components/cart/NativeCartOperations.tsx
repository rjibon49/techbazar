"use client";

import { useRef, useState, type FormEvent } from "react";
import { useAuthStore } from "@/stores/auth-store";

type NativeCart = {
  ownerId: number;
  scope: string;
  items: { key: string; id: number; variationId: number; quantity: number; name: string; lineTotal: string }[];
  coupons: string[];
  currency: string;
  total: string;
  needsShipping: boolean;
  shippingMethods: string[];
  shippingRates: { packageId: number; rateId: string; label: string; cost: string }[];
  paymentReady: false;
  reviewed: boolean;
};

const headers = { "X-TechBazar-Auth": "1", "Content-Type": "application/json", Accept: "application/json" };
const button = "rounded-md border border-border bg-surface px-3 py-2 text-sm disabled:opacity-50";
const input = "rounded-md border border-border bg-background px-3 py-2 text-sm";
const section = "space-y-3 rounded-xl border border-border bg-surface p-4";

function identityMatches(id: number) {
  const auth = useAuthStore.getState();
  return auth.initialized && auth.status === "authenticated" && auth.activeOperation === null && auth.customer?.id === id;
}

async function call(path: string, body?: Record<string, unknown>) {
  const response = await fetch(path, { method: body ? "POST" : "GET", credentials: "same-origin", cache: "no-store", redirect: "error", headers, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(45000) });
  const data = await response.json();
  if (!response.ok) throw new Error(typeof data?.error === "string" ? data.error : `Request failed (${response.status}). Reload before retrying.`);
  return data;
}

function Operations({ ownerId }: { ownerId: number }) {
  const [record, setRecord] = useState<NativeCart | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [product, setProduct] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [coupon, setCoupon] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [postcode, setPostcode] = useState("");
  const [terms, setTerms] = useState(false);
  const pending = useRef(false);
  const disabled = busy || record === null;

  async function perform(action: string, fields: Record<string, unknown> = {}) {
    if (pending.current || !identityMatches(ownerId) || (action !== "read" && !record)) return;
    pending.current = true;
    setBusy(true);
    setMessage("");
    try {
      const data: NativeCart = await call("/api/account/cart/native-operations", action === "read" ? {action} : {action, scope:record!.scope, ...fields});
      if (!identityMatches(ownerId) || data.ownerId !== ownerId || data.paymentReady !== false) { setRecord(null); return; }
      setRecord(data);
      setTerms(false);
      setMessage(data.reviewed ? "Cart review passed. Payment is still disabled." : "Native cart refreshed.");
    } catch (error) {
      setRecord(null);
      setTerms(false);
      setMessage(error instanceof Error ? error.message : "Native cart unavailable. Reload before retrying.");
    } finally { pending.current = false; setBusy(false); }
  }

  async function importSaved() {
    if (pending.current || !identityMatches(ownerId) || !window.confirm("Import saved account cart into native cart? Use a dedicated staging account only.")) return;
    pending.current = true; setBusy(true); setMessage(""); setRecord(null); setTerms(false);
    try {
      const preflight = await call("/api/account/cart/native-preflight");
      if (!identityMatches(ownerId) || !Number.isSafeInteger(preflight.snapshotRevision)) throw new Error("Preflight unavailable.");
      const result = await call("/api/account/cart/native-import", {revision:preflight.snapshotRevision});
      if (!identityMatches(ownerId) || result.ownerId !== ownerId || result.paymentReady !== false) throw new Error("Owner mismatch.");
      setMessage("Import reported success. Reload native cart to verify persistence.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Import blocked. Inspect both carts."); }
    finally { pending.current = false; setBusy(false); }
  }

  function submitAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = Number(product); const qty = Number(quantity);
    if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(qty) || qty < 1 || qty > 9999) { setMessage("Enter a valid simple product ID and quantity."); return; }
    void perform("add", {id,quantity:qty});
  }

  return <div className="space-y-4">
    <h1 className="text-2xl font-semibold">Native Cart Operations (Staging)</h1>
    <p className="text-sm text-muted">Use a dedicated test customer. This changes the actual native WooCommerce cart, not the saved account snapshot. Payment remains disabled.</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className={button} disabled={busy} onClick={() => void perform("read")}>Load native cart</button>
      <button type="button" className={button} disabled={busy} onClick={() => void importSaved()}>Import saved account cart</button>
    </div>
    {message && <p role="status" className="text-sm">{message}</p>}
    {record && <>
      <section className={section}>
        <h2 className="font-semibold">Native cart items</h2>
        {record.items.length === 0 && <p>Cart is empty.</p>}
        {record.items.map(item => <div key={item.key} className="flex flex-wrap items-center gap-2 border-b border-border pb-2">
          <span className="flex-1">{item.name} — {item.quantity} × · {record.currency} {item.lineTotal} line total</span>
          <button type="button" className={button} disabled={disabled || item.quantity <= 1 || item.variationId !== 0} onClick={() => void perform("update", {key:item.key,quantity:item.quantity-1})}>−</button>
          <button type="button" className={button} disabled={disabled || item.variationId !== 0 || item.quantity >= 9999} onClick={() => void perform("update", {key:item.key,quantity:item.quantity+1})}>+</button>
          <button type="button" className={button} disabled={disabled} onClick={() => { if (window.confirm("Remove this native cart item?")) void perform("remove", {key:item.key}); }}>Remove</button>
        </div>)}
        <form className="flex flex-wrap items-end gap-2" onSubmit={submitAdd}>
          <label className="grid gap-1 text-sm">Simple product ID<input className={input} value={product} onChange={e=>setProduct(e.target.value)} inputMode="numeric" required disabled={disabled}/></label>
          <label className="grid gap-1 text-sm">Quantity<input className={input} value={quantity} onChange={e=>setQuantity(e.target.value)} inputMode="numeric" required disabled={disabled}/></label>
          <button className={button} disabled={disabled}>Add product</button>
        </form>
      </section>
      <section className={section}>
        <h2 className="font-semibold">Coupons</h2>
        <form className="flex flex-wrap gap-2" onSubmit={event=>{event.preventDefault();void perform("apply-coupon",{code:coupon.trim()});}}>
          <input className={input} aria-label="Coupon code" value={coupon} onChange={e=>setCoupon(e.target.value)} disabled={disabled} required maxLength={200}/>
          <button className={button} disabled={disabled}>Apply coupon</button>
        </form>
        {record.coupons.map(code=><div key={code} className="flex gap-2 items-center"><span>{code}</span><button type="button" className={button} disabled={disabled} onClick={()=>void perform("remove-coupon",{code})}>Remove coupon</button></div>)}
      </section>
      {record.needsShipping && <section className={section}>
        <h2 className="font-semibold">Delivery estimate</h2>
        <form className="grid gap-2" onSubmit={event=>{event.preventDefault();void perform("delivery",{state:district.trim(),city:city.trim(),postcode:postcode.trim()});}}>
          <label className="grid gap-1 text-sm">Bangladesh district code (WooCommerce)<input className={input} value={district} onChange={e=>setDistrict(e.target.value)} required disabled={disabled} maxLength={20}/></label>
          <label className="grid gap-1 text-sm">City<input className={input} value={city} onChange={e=>setCity(e.target.value)} required disabled={disabled} maxLength={100}/></label>
          <label className="grid gap-1 text-sm">Postcode<input className={input} value={postcode} onChange={e=>setPostcode(e.target.value)} disabled={disabled} maxLength={20}/></label>
          <button className={button} disabled={disabled}>Calculate delivery</button>
        </form>
        {record.shippingRates.map(rate=><button key={`${rate.packageId}:${rate.rateId}`} type="button" className={`${button} block w-full text-left`} disabled={disabled} onClick={()=>void perform("shipping",{packageId:rate.packageId,rateId:rate.rateId})}>{record.shippingMethods[rate.packageId]===rate.rateId ? "Selected: " : ""}{rate.label} — {record.currency} {rate.cost}</button>)}
      </section>}
      <section className={section}>
        <p className="font-semibold">Native cart total: {record.currency} {record.total}</p>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={terms} disabled={disabled} onChange={e=>setTerms(e.target.checked)}/>I confirm this staging cart review.</label>
        <button type="button" className={button} disabled={disabled || !terms || !record.items.length} onClick={()=>void perform("review",{acceptTerms:true})}>Review native cart</button>
        <p className="text-sm text-muted">This is not a payment authorization. Use the normal WooCommerce checkout for final validation only after migration is verified.</p>
      </section>
    </>}
  </div>;
}

export default function NativeCartOperations() {
  const initialized = useAuthStore(s=>s.initialized);
  const status = useAuthStore(s=>s.status);
  const customer = useAuthStore(s=>s.customer);
  const activeOperation = useAuthStore(s=>s.activeOperation);
  if (!initialized || activeOperation !== null || status === "loading" || status === "idle") return <p>Checking session...</p>;
  if (status !== "authenticated" || !customer) return <p>Sign in using a dedicated staging customer.</p>;
  return <Operations key={customer.id} ownerId={customer.id}/>;
}
