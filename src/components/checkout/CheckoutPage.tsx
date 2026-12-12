"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";
import { UNIFIED_CART_ENABLED } from "@/lib/cart/storefront-cart-mode";

import {
  LockKeyhole,
  Loader2,
  AlertCircle,
  ShoppingBag,
  UserCheck,
  Save,
} from "lucide-react";

import Button from "@/components/ui/Button";

import {
  CHECKOUT_UI_ENABLED,
  CHECKOUT_CONFIG,
} from "@/lib/checkout/config";

import {
  checkoutActionSchema,
  type CheckoutAction,
  type CheckoutResponse,
  type ShippingAddress,
} from "@/lib/checkout/schemas";

import type {
  Customer,
} from "@/lib/auth/schemas";

import {
  getCheckout,
  updateCheckout,
} from "@/lib/checkout/client";

import {
  fetchCustomerAddresses,
  persistCustomerAddresses,
} from "@/lib/checkout/address-client";

import {
  saveCustomerAddressesSchema,
} from "@/lib/checkout/address-schemas";

import {
  createCheckoutAddress,
  buildCheckoutAddressPrefill,
  type CheckoutAddressPrefill,
} from "@/lib/checkout/address-prefill";

import {
  useAuthStore,
} from "@/stores/auth-store";

import {
  useCartStore,
} from "@/stores/cart-store";

import CheckoutAddressForm from "./CheckoutAddressForm";

import CheckoutShippingMethods from "./CheckoutShippingMethods";

import CheckoutOrderSummary from "./CheckoutOrderSummary";

import {
  useCheckoutDraft,
  type InitialCheckoutDraft,
} from "@/lib/checkout/use-checkout-draft";

import {
  checkoutDraftSchema,
} from "@/lib/checkout/draft-schemas";

import {
  checkoutReviewInputSchema,
} from "@/lib/checkout/validation";

import {
  reviewCheckout,
} from "@/lib/checkout/validation-client";

import { loadUnifiedDraft } from "@/lib/checkout/unified-draft-client";

import CheckoutDraftControls
  from "./CheckoutDraftControls";

import CheckoutTerms
  from "./CheckoutTerms";

import CheckoutReviewControls
  from "./CheckoutReviewControls";

// ==========================================
// Component Configuration
// ==========================================

interface CheckoutInitialData {
  prefill: CheckoutAddressPrefill;
  draft: InitialCheckoutDraft;
  addressError: string | null;
  addressNotice: string | null;
  notes: string;
}

interface CheckoutFormProps {
  customer: Customer | null;
  initial: CheckoutInitialData;
}

const sectionClass =
  "space-y-4 rounded-xl border border-border bg-surface p-5";

const inputClass =
  "h-11 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-primary disabled:opacity-50";

// ==========================================
// Authentication Identity
// ==========================================

function matchesIdentity(
  customerId: number | null,
): boolean {

  const auth =
    useAuthStore.getState();

  if (
    !auth.initialized ||
    auth.activeOperation !== null
  ) {

    return false;
  }

  if (customerId === null) {

    return auth.status === "guest";
  }

  return (
    auth.status === "authenticated" &&
    auth.customer?.id === customerId
  );
}

// ==========================================
// Checkout Form
// ==========================================

function CheckoutForm({
  customer,
  initial,
}: CheckoutFormProps) {

  const customerId =
    customer?.id ?? null;

  // Checkout state.

  const [cart, setCart] =
    useState<CheckoutResponse | null>(
      null,
    );

  const [loading, setLoading] =
    useState(true);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState<string | null>(
      null,
    );

  const [notice, setNotice] =
    useState<string | null>(
      null,
    );

  const [retry, setRetry] =
    useState(0);

  // Initial values are resolved before the form mounts.
  const [email, setEmail] = useState(initial.prefill.email);
  const [phone, setPhone] = useState(initial.prefill.phone);
  const [billing, setBilling] = useState<ShippingAddress>(initial.prefill.billing);
  const [shipping, setShipping] = useState<ShippingAddress>(initial.prefill.shipping);
  const [separateShipping, setSeparateShipping] = useState(initial.prefill.separateShipping);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(initial.addressError);
  const [addressNotice, setAddressNotice] = useState<string | null>(initial.addressNotice);
  const [addressConfirmed, setAddressConfirmed] = useState(false);
  const [notes, setNotes] = useState(initial.notes);

  // Operation lifecycle.

  const operationRef =
    useRef(false);

  const addressOperationRef =
    useRef(false);

  const addressRequestRef =
    useRef<AbortController | null>(
      null,
    );

  const mountedRef =
    useRef(false);

  const externalCartChange =
    useRef(false);

  const cartBusy = useCartStore(
    (state) =>
      state.isMutating ||
      state.status === "loading",
  );

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [reviewValidated, setReviewValidated] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const reviewOperationRef = useRef(false);
  const draftOperationRef = useRef(false);
  const reviewInvalidatedRef = useRef(false);
  const checkoutDraft = useCheckoutDraft(customerId, initial.draft);

  // ========================================
  // Component Lifecycle
  // ========================================

  useEffect(() => {

    mountedRef.current = true;

    return () => {

      mountedRef.current = false;

      addressRequestRef.current?.abort();
    };

  }, []);

  // ========================================
  // Retrieve Checkout Cart
  // ========================================

  useEffect(() => {

    const controller =
      new AbortController();

    async function loadCheckout() {

      try {

        const result =
          await getCheckout(
            controller.signal,
          );

        if (
          controller.signal.aborted ||
          !matchesIdentity(
            customerId,
          )
        ) {

          return;
        }

        setCart(result);

        setAddressConfirmed(false);

        setError(null);

      } catch (cause) {

        if (
          !controller.signal.aborted &&
          matchesIdentity(
            customerId,
          )
        ) {

          setCart(null);

          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load checkout.",
          );
        }

      } finally {

        if (
          !controller.signal.aborted
        ) {

          setLoading(false);
        }
      }
    }

    void loadCheckout();

    return () => {

      controller.abort();
    };

  }, [retry, customerId]);

  // ========================================
  // Monitor External Cart Changes
  // ========================================

  useEffect(() => {

    return useCartStore.subscribe(
      (state, previous) => {

        if (
          state.isMutating &&
          !previous.isMutating &&
          operationRef.current
        ) {

          externalCartChange.current =
            true;
        }

        if (
          state.cart !== previous.cart &&
          !operationRef.current
        ) {

          reviewInvalidatedRef.current = true;
          setReviewValidated(false);
          setAddressConfirmed(false);
          setLoading(
            true,
          );

          setRetry(
            (value) => value + 1,
          );
        }
      },
    );

  }, []);

  // ========================================
  // Invalidate Delivery Confirmation
  // ========================================

  function invalidateReview() {
    reviewInvalidatedRef.current = true;
    setReviewValidated(false);
    setReviewError(null);
  }

  function invalidateAddress() {
    invalidateReview();

    setAddressConfirmed(false);

    setNotice(null);

    setAddressNotice(null);
  }

  // ========================================
  // Effective Shipping Address
  // ========================================

  function effectiveShippingAddress():
    ShippingAddress {

    if (
      cart?.needs_shipping &&
      separateShipping
    ) {

      return shipping;
    }

    return billing;
  }

  // Draft actions are event-driven; no effect copies data into form state.
  async function saveCurrentDraft() {
    if (draftOperationRef.current || operationRef.current || addressOperationRef.current || reviewOperationRef.current || !matchesIdentity(customerId)) return;
    const parsed = checkoutDraftSchema.safeParse({
      billing_address: { ...billing, email, phone: phone.trim() },
      shipping_address: effectiveShippingAddress(),
      separate_shipping: Boolean(cart?.needs_shipping && separateShipping),
      shipping_methods: [], customer_note: notes, accept_terms: false,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Complete your contact and address information before saving.");
      return;
    }
    draftOperationRef.current = true;
    setError(null);
    try { await checkoutDraft.save(parsed.data); }
    finally { draftOperationRef.current = false; }
  }

  async function restoreCurrentDraft() {
    if (draftOperationRef.current || operationRef.current || addressOperationRef.current || reviewOperationRef.current || !matchesIdentity(customerId)) return;
    if (!window.confirm("Reload saved checkout information? Unsaved changes will be replaced.")) return;
    draftOperationRef.current = true;
    try {
      const result = await checkoutDraft.reload();
      if (!result || !mountedRef.current || !matchesIdentity(customerId)) return;
      if (!result.draft) { setError("No saved checkout information was found."); return; }
      const saved = result.draft;
      const { email: savedEmail, phone: savedPhone, ...savedBilling } = saved.billing_address;
      setEmail(savedEmail);
      setPhone(savedPhone);
      setBilling(savedBilling);
      setShipping(saved.shipping_address);
      setSeparateShipping(saved.separate_shipping);
      setNotes(saved.customer_note);
      setAcceptedTerms(false);
      setError(null);
      invalidateAddress();
    } finally { draftOperationRef.current = false; }
  }

  async function runCheckoutReview() {
    if (!cart || reviewOperationRef.current || operationRef.current || addressOperationRef.current || draftOperationRef.current || !matchesIdentity(customerId) || useCartStore.getState().isMutating) return;
    if (!CHECKOUT_CONFIG.termsUrl || !addressConfirmed || !acceptedTerms || cart.errors.length > 0) {
      setReviewError("Confirm your address, resolve cart errors and accept the terms before reviewing checkout.");
      return;
    }
    const selectedShipping = cart.needs_shipping ? cart.shipping_rates.flatMap((item) => item.shipping_rates.filter((rate) => rate.selected).map((rate) => ({ package_id: item.package_id, rate_id: rate.rate_id }))) : [];
    const parsed = checkoutReviewInputSchema.safeParse({
      billing_address: { ...billing, email, phone: phone.trim() },
      shipping_address: effectiveShippingAddress(), shipping_methods: selectedShipping,
      customer_note: notes, accept_terms: acceptedTerms,
      expected_total: cart.totals.total_price, expected_currency: cart.totals.currency_code,
    });
    if (!parsed.success) { setReviewError(parsed.error.issues[0]?.message ?? "Invalid checkout information."); return; }
    reviewOperationRef.current = true;
    reviewInvalidatedRef.current = false;
    setReviewing(true);
    setReviewValidated(false);
    setReviewError(null);
    try {
      const result = await reviewCheckout(parsed.data, cart);
      if (!mountedRef.current || !matchesIdentity(customerId)) return;
      if (result.ownerId !== customerId) throw new Error("Checkout owner mismatch.");
      if (reviewInvalidatedRef.current) { setReviewError("Your cart changed during review. Confirm checkout again."); return; }
      setReviewValidated(result.validated);
    } catch (cause) {
      if (mountedRef.current && matchesIdentity(customerId)) setReviewError(cause instanceof Error ? cause.message : "Checkout review failed.");
    } finally {
      reviewOperationRef.current = false;
      if (mountedRef.current) setReviewing(false);
    }
  }

  // ========================================
  // Save Permanent WooCommerce Addresses
  // ========================================

  async function saveAddressesToAccount() {

    if (
      customerId === null ||
      !matchesIdentity(customerId) ||
      addressOperationRef.current ||
      operationRef.current ||
      draftOperationRef.current ||
      reviewOperationRef.current ||
      cartBusy
    ) {

      return;
    }

    const parsed =
      saveCustomerAddressesSchema.safeParse({
        billing_address: {

          ...billing,

          email,

          phone: phone.trim(),
        },

        shipping_address:
          effectiveShippingAddress(),

        save_to_account:
          true,
      });

    if (!parsed.success) {

      setAddressError(
        parsed.error.issues[0]?.message ??
          "Please complete your address information.",
      );

      return;
    }

    addressOperationRef.current =
      true;

    setAddressSaving(true);

    setAddressError(null);

    setAddressNotice(null);

    const controller =
      new AbortController();

    addressRequestRef.current =
      controller;

    try {

      const saved =
        await persistCustomerAddresses(
          customerId,
          parsed.data,
          controller.signal,
        );

      if (
        controller.signal.aborted ||
        !mountedRef.current ||
        !matchesIdentity(
          customerId,
        )
      ) {

        return;
      }

      if (
        saved.ownerId !== customerId
      ) {

        throw new Error(
          "Customer address ownership mismatch.",
        );
      }

      setAddressNotice(
        "Your billing and shipping addresses have been saved to your account.",
      );

    } catch (cause) {

      if (
        !controller.signal.aborted &&
        mountedRef.current &&
        matchesIdentity(
          customerId,
        )
      ) {

        setAddressError(
          cause instanceof Error
            ? cause.message
            : "Unable to save your addresses.",
        );
      }

    } finally {

      addressOperationRef.current =
        false;

      if (mountedRef.current) {

        setAddressSaving(false);
      }
    }
  }

  // ========================================
  // Execute Checkout Mutation
  // ========================================

  async function execute(
    action: CheckoutAction,
  ): Promise<boolean> {

    if (
      operationRef.current ||
      addressOperationRef.current ||
      draftOperationRef.current ||
      reviewOperationRef.current ||
      useCartStore.getState().isMutating ||
      useCartStore.getState().status === "loading" ||
      !matchesIdentity(customerId)
    ) {

      return false;
    }

    const parsed =
      checkoutActionSchema.safeParse(
        action,
      );

    if (!parsed.success) {

      setError(
        parsed.error.issues[0]?.message ??
          "Check your checkout information.",
      );

      return false;
    }

    invalidateReview();
    operationRef.current = true;

    externalCartChange.current = false;

    setBusy(true);

    setError(null);

    setNotice(null);

    try {

      const result =
        await updateCheckout(
          parsed.data,
        );

      if (
        !mountedRef.current ||
        !matchesIdentity(customerId)
      ) {

        return false;
      }

      setCart(result);

      const refreshed =
        await useCartStore
          .getState()
          .refresh();

      if (
        !mountedRef.current ||
        !matchesIdentity(customerId)
      ) {

        return false;
      }

      if (!refreshed.success) {

        setAddressConfirmed(false);

        setError(
          "Cart synchronization failed. Refresh checkout.",
        );

        return false;
      }

      const latest =
        await getCheckout();

      if (
        !mountedRef.current ||
        !matchesIdentity(customerId)
      ) {

        return false;
      }

      setCart(latest);

      if (externalCartChange.current) {

        setAddressConfirmed(false);

        setError(
          "Your cart changed during checkout. Confirm the delivery address again.",
        );

        return false;
      }

      if (
        action.action === "update-address"
      ) {

        setAddressConfirmed(true);

        setNotice(
          "Delivery estimate updated successfully.",
        );
      }

      return true;

    } catch (cause) {

      if (
        mountedRef.current &&
        matchesIdentity(customerId)
      ) {

        setAddressConfirmed(false);

        setError(
          cause instanceof Error
            ? cause.message
            : "Checkout could not be updated.",
        );
      }

      return false;

    } finally {

      operationRef.current = false;

      if (mountedRef.current) {

        setBusy(false);
      }
    }
  }

  // ========================================
  // Calculate Delivery Charges
  // ========================================

  async function calculateShipping(
    event: FormEvent<HTMLFormElement>,
  ) {

    event.preventDefault();

    setAddressConfirmed(false);

    await execute({

      action:
        "update-address",

      billing_address: {

        ...billing,

        email,

        phone:
          phone.trim(),
      },

      shipping_address:
        effectiveShippingAddress(),
    });
  }

  // ========================================
  // Refresh Checkout
  // ========================================

  function refreshCheckout() {

    if (
      busy ||
      addressSaving ||
      operationRef.current ||
      addressOperationRef.current ||
      draftOperationRef.current ||
      reviewOperationRef.current
    ) {
      return;
    }
    invalidateReview();
    setAddressConfirmed(false);

    setNotice(null);

    setLoading(true);

    setRetry(
      (value) => value + 1,
    );
  }

  // ========================================
  // Loading State
  // ========================================

  if (loading) {

    return (

      <div
        role="status"
        className="flex min-h-64 items-center justify-center gap-3"
      >

        <Loader2
          size={24}
          className="animate-spin text-primary"
        />

        Loading checkout...

      </div>

    );
  }

  // ========================================
  // Checkout Error
  // ========================================

  if (!cart) {

    return (

      <div className={`${sectionClass} text-center`}>

        <AlertCircle
          size={36}
          className="mx-auto text-danger"
        />

        <h2 className="text-xl font-semibold">

          Unable to load checkout

        </h2>

        <p
          role="alert"
          className="text-sm text-muted"
        >

          {error}

        </p>

        <Button
          onClick={refreshCheckout}
        >

          Try Again

        </Button>

        <Link
          href="/cart"
          className="block text-sm text-primary"
        >

          Return to Shopping Cart

        </Link>

      </div>

    );
  }

  // ========================================
  // Empty Cart
  // ========================================

  if (cart.items.length === 0) {

    return (

      <div className={`${sectionClass} text-center`}>

        <ShoppingBag
          size={40}
          className="mx-auto text-muted"
        />

        <h2 className="text-xl font-semibold">

          Your cart is empty

        </h2>

        <Link
          href="/shop"
          className="font-semibold text-primary"
        >

          Continue Shopping

        </Link>

      </div>

    );
  }

  const disabled =
    busy ||
    cartBusy ||
    addressSaving ||
    checkoutDraft.loading ||
    checkoutDraft.saving ||
    reviewing;

  // ========================================
  // Main Checkout Interface
  // ========================================

  return (

    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <h1 className="text-2xl font-bold md:text-3xl">

          Checkout

        </h1>

        <span className="flex items-center gap-2 text-sm text-muted">

          <LockKeyhole size={16} />

          Secure checkout

        </span>

      </div>

      {/* Customer Information */}

      {customer ? (

        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4">

          <UserCheck
            size={24}
            className="shrink-0 text-primary"
          />

          <div className="min-w-0">

            <p className="text-sm font-semibold">

              Welcome, {customer.displayName}

            </p>

            <p className="break-all text-xs text-muted">

              {customer.email}

            </p>

          </div>

        </div>

      ) : (

        <div className="rounded-xl border border-border bg-surface p-4 text-sm">

          You are checking out as a guest.

          <Link
            href="/login"
            className="ml-2 font-semibold text-primary hover:underline"
          >

            Sign in to your account

          </Link>

        </div>

      )}

      {/* Checkout Feedback */}

      {error && (

        <div
          role="alert"
          className="space-y-2 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >

          <p>{error}</p>

          <button
            type="button"
            disabled={disabled}
            onClick={refreshCheckout}
            className="font-semibold underline"
          >

            Refresh checkout

          </button>

        </div>

      )}

      {notice && (

        <div
          role="status"
          className="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >

          {notice}

        </div>

      )}

      {cart.errors.length > 0 && (

        <div
          role="alert"
          className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >

          Some items need your attention.

          <Link
            href="/cart"
            className="ml-2 font-semibold underline"
          >

            Review Cart

          </Link>

        </div>

      )}

      {/* Main Layout */}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">

        <div className="min-w-0 space-y-6">

          <form
            onSubmit={calculateShipping}
            className="space-y-6"
          >

            {/* Contact Information */}

            <section className={sectionClass}>

              <h2 className="text-lg font-semibold">

                Contact Information

              </h2>

              <label className="block space-y-2">

                <span className="text-sm font-medium">

                  Email address *

                </span>

                <input
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={254}
                  disabled={disabled}
                  value={email}
                  className={inputClass}
                  onChange={(event) => {

                    setEmail(
                      event.target.value,
                    );

                    invalidateAddress();
                  }}
                />

              </label>

              <label className="block space-y-2">

                <span className="text-sm font-medium">

                  Mobile number *

                </span>

                <input
                  type="tel"
                  required
                  autoComplete="tel"
                  maxLength={14}
                  disabled={disabled}
                  value={phone}
                  placeholder="01XXXXXXXXX"
                  className={inputClass}
                  onChange={(event) => {

                    setPhone(
                      event.target.value,
                    );

                    invalidateAddress();
                  }}
                />

              </label>

            </section>

            {/* Billing Address */}

            <section className={sectionClass}>

              <h2 className="text-lg font-semibold">

                Billing Address

              </h2>

              <CheckoutAddressForm
                value={billing}
                disabled={disabled}
                onChange={(value) => {

                  setBilling(value);

                  invalidateAddress();
                }}
              />

              {cart.needs_shipping && (

                <label className="flex items-center gap-2 text-sm">

                  <input
                    type="checkbox"
                    checked={separateShipping}
                    disabled={disabled}
                    className="accent-primary"
                    onChange={(event) => {

                      setSeparateShipping(
                        event.target.checked,
                      );

                      invalidateAddress();
                    }}
                  />

                  Ship to a different address

                </label>

              )}

            </section>

            {/* Separate Shipping Address */}

            {cart.needs_shipping &&
              separateShipping && (

                <section className={sectionClass}>

                  <h2 className="text-lg font-semibold">

                    Shipping Address

                  </h2>

                  <CheckoutAddressForm
                    value={shipping}
                    disabled={disabled}
                    onChange={(value) => {

                      setShipping(value);

                      invalidateAddress();
                    }}
                  />

                </section>

              )}

            {/* Permanent Account Addresses */}

            {customer && (

              <section className={sectionClass}>

                <h2 className="text-base font-semibold">

                  Save Addresses to My Account

                </h2>

                <p className="text-sm leading-6 text-muted">

                  Save your current billing and
                  shipping information for future
                  purchases.

                </p>

                {addressError && (

                  <p
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >

                    {addressError}

                  </p>

                )}

                {addressNotice && (

                  <p
                    role="status"
                    className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800"
                  >

                    {addressNotice}

                  </p>

                )}

                <Button
                  type="button"
                  variant="outline"
                  fullWidth
                  disabled={disabled}
                  loading={addressSaving}
                  onClick={() =>
                    void saveAddressesToAccount()
                  }
                >

                  <Save size={16} />

                  Save Addresses

                </Button>

                <p className="text-xs leading-5 text-muted">

                  Your account addresses are updated
                  only when you select Save Addresses.

                </p>

              </section>

            )}

            {/* Calculate Delivery */}

            <Button
              type="submit"
              fullWidth
              loading={busy}
              disabled={disabled}
            >

              {cart.needs_shipping
                ? "Calculate Delivery Charges"
                : "Confirm Billing Address"}

            </Button>

          </form>

          {/* Shipping Methods */}

          <section className={sectionClass}>

            <h2 className="text-lg font-semibold">

              Delivery Method

            </h2>

            <CheckoutShippingMethods
              cart={cart}
              addressConfirmed={addressConfirmed}
              disabled={disabled}
              onSelect={(packageId, rateId) => {

                void execute({
                  action:
                    "select-shipping",

                  package_id:
                    packageId,

                  rate_id:
                    rateId,
                });
              }}
            />

          </section>

          {/* Order Notes */}

          <section className={sectionClass}>

            <label className="block space-y-3">

              <span className="font-semibold">

                Order Notes (optional)

              </span>

              <textarea
                rows={4}
                maxLength={1000}
                disabled={disabled}
                value={notes}
                placeholder="Special delivery instructions"
                className="w-full rounded-md border border-border bg-background p-3 text-sm"
                onChange={(event) => {
                  setNotes(event.target.value);
                  invalidateReview();
                }}
              />

            </label>

            <p className="text-xs text-muted">

              Save checkout information to keep delivery instructions for later.

            </p>

          </section>

          <CheckoutDraftControls
            customer={customer !== null}
            loading={checkoutDraft.loading}
            saving={checkoutDraft.saving}
            disabled={disabled}
            hasDraft={Boolean(checkoutDraft.record?.draft)}
            canSave={checkoutDraft.canSave}
            updatedAt={checkoutDraft.record?.updatedAt ?? null}
            error={checkoutDraft.error}
            notice={checkoutDraft.notice}
            onSave={() => void saveCurrentDraft()}
            onRestore={() => void restoreCurrentDraft()}
          />
        </div>

        {/* Order Summary */}

        <div className="space-y-4 lg:sticky lg:top-24">

          <CheckoutOrderSummary
            cart={cart}
            busy={disabled}
            addressConfirmed={addressConfirmed}
            onApplyCoupon={(code) =>
              execute({
                action:
                  "apply-coupon",

                code,
              })
            }
            onRemoveCoupon={(code) =>
              execute({
                action:
                  "remove-coupon",

                code,
              })
            }
          />

          <CheckoutTerms
            accepted={acceptedTerms}
            disabled={disabled}
            onChange={(accepted) => {
              setAcceptedTerms(accepted);
              invalidateReview();
            }}
          />
          <CheckoutReviewControls
            disabled={disabled || !CHECKOUT_CONFIG.termsUrl || !acceptedTerms || !addressConfirmed || cart.errors.length > 0}
            reviewing={reviewing}
            validated={reviewValidated}
            error={reviewError}
            onReview={() => void runCheckoutReview()}
          />

          <Link
            href="/cart"
            className="block text-center text-sm font-medium text-primary"
          >

            Return to Shopping Cart

          </Link>

        </div>

      </div>

    </div>

  );
}

// Load saved addresses and draft before mounting editable form fields.
// A saved checkout draft takes precedence over permanent account addresses.
function CheckoutInitializer({ customer }: { customer: Customer | null }) {
  const [initialCustomer] = useState(customer);
  const ownerId = initialCustomer?.id ?? null;
  const [initial, setInitial] = useState<CheckoutInitialData | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    async function initialize() {
      const [addresses, draft] = await Promise.allSettled([
        initialCustomer ? fetchCustomerAddresses(initialCustomer.id, signal) : Promise.resolve(null),
        loadUnifiedDraft(ownerId, signal),
      ]);
      if (signal.aborted || !matchesIdentity(ownerId)) return;
      const fallback = createCheckoutAddress(initialCustomer);
      let prefill: CheckoutAddressPrefill = {
        email: initialCustomer?.email ?? "", phone: "", billing: fallback,
        shipping: { ...fallback }, separateShipping: false,
      };
      let addressError: string | null = null;
      let addressNotice: string | null = null;
      if (addresses.status === "fulfilled" && addresses.value && initialCustomer) {
        try {
          prefill = buildCheckoutAddressPrefill(initialCustomer, addresses.value);
          if (prefill.billing.address_1 || prefill.shipping.address_1) addressNotice = "Your saved addresses have been loaded.";
        } catch { addressError = "Saved addresses could not be loaded. Enter your address manually."; }
      } else if (addresses.status === "rejected") {
        addressError = "Saved addresses could not be loaded. Enter your address manually.";
      }
      const record = draft.status === "fulfilled" && draft.value.ownerId === ownerId ? draft.value : null;
      const draftError = record ? null : draft.status === "rejected" && draft.reason instanceof Error ? draft.reason.message : "Unable to load checkout draft.";
      const saved = record?.draft;
      if (saved) {
        const { email, phone, ...billing } = saved.billing_address;
        prefill = { email, phone, billing, shipping: saved.shipping_address, separateShipping: saved.separate_shipping };
        addressNotice = null;
      }
      setInitial({ prefill, draft: { record, error: draftError }, addressError, addressNotice, notes: saved?.customer_note ?? "" });
    }
    void initialize();
    return () => controller.abort();
  }, [initialCustomer, ownerId]);

  if (!initial) return <div role="status" className="flex min-h-64 items-center justify-center gap-3"><Loader2 size={24} className="animate-spin text-primary" />Loading checkout information...</div>;
  return <CheckoutForm customer={initialCustomer} initial={initial} />;
}

// ==========================================
// Authentication Boundary
// ==========================================

export default function CheckoutPage() {

  const initialized =
    useAuthStore(
      (state) => state.initialized,
    );

  const status =
    useAuthStore(
      (state) => state.status,
    );

  const customer =
    useAuthStore(
      (state) => state.customer,
    );

  const activeOperation =
    useAuthStore(
      (state) => state.activeOperation,
    );

  if (!CHECKOUT_UI_ENABLED) {

    return (

      <div className={`${sectionClass} text-center`}>

        Checkout is currently unavailable.

      </div>

    );
  }

  if (status === "error") {

    return (

      <div className={`${sectionClass} text-center`}>

        <p>

          Unable to verify your checkout session.

        </p>

        <Button
          onClick={() =>
            void useAuthStore
              .getState()
              .refresh()
          }
        >

          Try Again

        </Button>

      </div>

    );
  }

  if (
    !initialized ||
    activeOperation !== null ||
    status === "loading" ||
    status === "idle"
  ) {

    return (

      <div
        role="status"
        className="flex min-h-64 items-center justify-center gap-3"
      >

        <Loader2
          className="animate-spin"
        />

        Checking your session...

      </div>

    );
  }

  if (status === "authenticated" && customer && UNIFIED_CART_ENABLED && process.env.NEXT_PUBLIC_UNIFIED_NATIVE_ENABLED !== "true") {
    return (
      <div className={`${sectionClass} text-center`}>
        <h1 className="text-xl font-semibold">Account Checkout</h1>
        <p className="text-sm text-muted">Your saved account cart is available, but native WooCommerce customer checkout is not enabled. Your cart and saved addresses are preserved.</p>
        <Link href="/cart" className="block text-sm font-medium text-primary">Return to Shopping Cart</Link>
        <Link href="/cart-session-recovery" className="block text-sm font-medium text-primary">Recover imported or expired browser cart</Link>
      </div>
    );
  }

  if (
    status === "authenticated" &&
    customer
  ) {

    return (

      <CheckoutInitializer
        key={`customer-${customer.id}`}
        customer={customer}
      />

    );
  }

  if (status === "guest") {

    return (

      <CheckoutInitializer
        key="guest"
        customer={null}
      />

    );
  }

  return (

    <div className={`${sectionClass} text-center`}>

      <p>

        Your checkout session is unavailable.

      </p>

      <Link
        href="/cart"
        className="block text-sm font-medium text-primary"
      >

        Return to Shopping Cart

      </Link>

    </div>

  );
}