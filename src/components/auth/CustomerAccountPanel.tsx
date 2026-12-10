"use client";

import { useState } from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  UserRound,
  LogOut,
  Heart,
  ShoppingCart,
  ShieldCheck,
  Package,
  MapPin,
  LoaderCircle,
} from "lucide-react";

import Button from "@/components/ui/Button";

import {
  useAuthStore,
} from "@/stores/auth-store";

// ==========================================
// Customer Account Panel
// ==========================================

export default function CustomerAccountPanel() {
  const router =
    useRouter();

  const customer =
    useAuthStore(
      (state) => state.customer,
    );

  const status =
    useAuthStore(
      (state) => state.status,
    );

  const initialized =
    useAuthStore(
      (state) => state.initialized,
    );

  const activeOperation =
    useAuthStore(
      (state) => state.activeOperation,
    );

  const [error, setError] =
    useState<string | null>(null);

  const busy =
    activeOperation !== null;

  // ========================================
  // Sign Out
  // ========================================

  async function handleLogout(
    allDevices = false,
  ) {
    if (busy) {
      return;
    }

    if (
      allDevices &&
      !window.confirm(
        "Sign out from all your devices?",
      )
    ) {
      return;
    }

    setError(null);

    const auth =
      useAuthStore.getState();

    const result =
      allDevices

        ? await auth.logoutAll()

        : await auth.logout();

    if (!result.success) {
      setError(
        result.message,
      );

      return;
    }

    router.replace("/login");
  }

  // ========================================
  // Error State
  // ========================================

  if (status === "error") {
    return (
      <div className="space-y-4 rounded-xl border border-border p-6">

        <p role="alert">
          Unable to verify your account session.
        </p>

        <Button
          disabled={busy}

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

  // ========================================
  // Loading State
  // ========================================

  if (
    !initialized ||
    status === "loading" ||
    busy
  ) {
    return (
      <div
        role="status"

        className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted"
      >

        <LoaderCircle
          size={20}
          className="animate-spin"
        />

        Checking your account...

      </div>
    );
  }

  // ========================================
  // Guest State
  // ========================================

  if (
    status !== "authenticated" ||
    customer === null
  ) {
    return (
      <div className="space-y-4 rounded-xl border border-border p-6 text-center">

        <UserRound
          size={36}
          className="mx-auto text-muted"
        />

        <h1 className="text-xl font-semibold">
          My Account
        </h1>

        <p className="text-sm text-muted">
          Sign in to access your customer account.
        </p>

        <Link
          href="/login"

          className="inline-flex rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
        >
          Sign In
        </Link>

      </div>
    );
  }

  // ========================================
  // Authenticated Customer
  // ========================================

  const customerName =
    customer.firstName ||
    customer.displayName ||
    "Customer";

  return (
    <div className="space-y-6">

      <section className="rounded-xl border border-border bg-surface p-6">

        <div className="flex items-start gap-4">

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">

            <UserRound size={28} />

          </div>

          <div className="min-w-0">

            <h1 className="text-xl font-bold">

              Welcome, {customerName}

            </h1>

            <p className="mt-1 break-all text-sm text-muted">

              {customer.email}

            </p>

            <p className="mt-2 flex items-center gap-1 text-xs">

              <ShieldCheck size={15} />

              {customer.emailVerified
                ? "Verified email"
                : "Email verification required"}

            </p>

          </div>

        </div>

      </section>

      {/* Account Details */}

      <section className="space-y-4 rounded-xl border border-border p-6">

        <h2 className="font-semibold">
          Account Information
        </h2>

        <dl className="grid gap-4 text-sm sm:grid-cols-2">

          <div>
            <dt className="text-muted">
              First name
            </dt>

            <dd className="mt-1 font-medium">
              {customer.firstName || "—"}
            </dd>
          </div>

          <div>
            <dt className="text-muted">
              Last name
            </dt>

            <dd className="mt-1 font-medium">
              {customer.lastName || "—"}
            </dd>
          </div>

          <div className="sm:col-span-2">

            <dt className="text-muted">
              Email address
            </dt>

            <dd className="mt-1 break-all font-medium">
              {customer.email}
            </dd>

          </div>

        </dl>

      </section>

      {/* Customer Navigation */}

      <section className="grid gap-3 sm:grid-cols-2">

        <Link
          href="/wishlist"

          className="flex items-center gap-3 rounded-lg border border-border p-4 hover:border-primary"
        >
          <Heart size={22} />

          My Wishlist

        </Link>

        <Link
          href="/cart"

          className="flex items-center gap-3 rounded-lg border border-border p-4 hover:border-primary"
        >
          <ShoppingCart size={22} />

          Shopping Cart

        </Link>

        <div className="rounded-lg border border-border p-4 text-muted">

          <div className="flex items-center gap-3">

            <Package size={22} />

            My Orders

          </div>

          <p className="mt-2 text-xs">
            Coming soon
          </p>

        </div>

        <div className="rounded-lg border border-border p-4 text-muted">

          <div className="flex items-center gap-3">

            <MapPin size={22} />

            Saved Addresses

          </div>

          <p className="mt-2 text-xs">
            Coming soon
          </p>

        </div>

      </section>

      {/* Account Security */}

      <section className="space-y-3 rounded-xl border border-border p-6">

        <h2 className="font-semibold">
          Account Security
        </h2>

        {error && (
          <p
            role="alert"
            className="text-sm text-red-600"
          >
            {error}
          </p>
        )}

        <Button
          fullWidth

          variant="outline"

          disabled={busy}

          onClick={() =>
            void handleLogout(false)
          }
        >

          <LogOut size={17} />

          Sign Out

        </Button>

        <Button
          fullWidth

          variant="danger"

          disabled={busy}

          onClick={() =>
            void handleLogout(true)
          }
        >
          Sign Out From All Devices
        </Button>

      </section>

    </div>
  );
}