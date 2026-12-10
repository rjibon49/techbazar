"use client";

import Link from "next/link";

import {
  UserRound,
  Heart,
  ShoppingBag,
  Package,
  MapPin,
  ChevronRight,
  LogIn,
  UserPlus,
  LoaderCircle,
} from "lucide-react";

import Drawer from "@/components/ui/Drawer";

import Button from "@/components/ui/Button";

import {
  useUIStore,
} from "@/stores/ui-store";

import {
  useAuthStore,
} from "@/stores/auth-store";

import {
  AUTH_UI_CONFIG,
} from "@/lib/auth/ui-config";

// ==========================================
// Account Drawer
// ==========================================

export default function AccountDrawer() {
  const open =
    useUIStore(
      (state) =>
        state.activeDrawer === "account",
    );

  const openDrawer =
    useUIStore(
      (state) => state.openDrawer,
    );

  const closeDrawer =
    useUIStore(
      (state) => state.closeDrawer,
    );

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

  const busy =
    activeOperation !== null;

  const authenticated =
    initialized &&
    !busy &&
    status === "authenticated" &&
    customer !== null;

  function handleClose(): void {
    closeDrawer("account");
  }

  const linkClass =
    "flex h-11 w-full items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold";

  return (
    <Drawer
      open={open}

      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          openDrawer("account");
        } else {
          handleClose();
        }
      }}

      title="My Account"

      description="Manage your TechBazar account."

      side="right"

      size="md"
    >

      <div className="rounded-xl border border-border bg-background p-5 text-center">

        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">

          <UserRound
            size={30}
            strokeWidth={1.5}
          />

        </div>

        {status === "error" ? (
          <div className="space-y-3">

            <p
              role="alert"

              className="text-sm text-muted"
            >
              Unable to verify your session.
            </p>

            <Button
              fullWidth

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
        ) : (
          !initialized ||
          status === "loading" ||
          busy
        ) ? (
          <div
            role="status"

            className="flex items-center justify-center gap-2 text-sm text-muted"
          >

            <LoaderCircle
              size={18}
              className="animate-spin"
            />

            Checking your account...

          </div>
        ) : authenticated && customer ? (
          <div className="space-y-3">

            <h2 className="text-lg font-semibold">

              Welcome,{" "}

              {
                customer.firstName ||
                customer.displayName ||
                "Customer"
              }

            </h2>

            <p className="break-all text-sm text-muted">

              {customer.email}

            </p>

            <Link
              href="/account"

              onClick={handleClose}

              className={`${linkClass} bg-primary text-primary-foreground`}
            >
              My Account
            </Link>

          </div>
        ) : (
          <>

            <h2 className="text-lg font-semibold">
              Welcome to TechBazar
            </h2>

            <p className="mt-2 text-sm text-muted">
              Sign in or create your customer account.
            </p>

            <div className="mt-5 grid gap-3">

              {AUTH_UI_CONFIG.loginEnabled ? (
                <Link
                  href="/login"

                  onClick={handleClose}

                  className={`${linkClass} bg-primary text-primary-foreground`}
                >

                  <LogIn size={17} />

                  Sign In

                </Link>
              ) : (
                <Button
                  fullWidth
                  disabled
                >
                  Sign In
                </Button>
              )}

              {AUTH_UI_CONFIG.registrationEnabled && (
                <Link
                  href="/register"

                  onClick={handleClose}

                  className={`${linkClass} border border-border`}
                >

                  <UserPlus size={17} />

                  Create Account

                </Link>
              )}

            </div>

          </>
        )}

      </div>

      {/* Account Navigation */}

      <div className="mt-6 divide-y divide-border">

        <button
          type="button"

          disabled

          className="flex w-full items-center gap-3 px-2 py-4 text-left text-sm text-muted opacity-60"
        >

          <Package size={19} />

          <span className="flex-1">
            My Orders
          </span>

          <ChevronRight size={15} />

        </button>

        <button
          type="button"

          onClick={() =>
            openDrawer("wishlist")
          }

          className="flex w-full items-center gap-3 px-2 py-4 text-left text-sm hover:text-primary"
        >

          <Heart size={19} />

          <span className="flex-1">
            My Wishlist
          </span>

          <ChevronRight size={15} />

        </button>

        <button
          type="button"

          onClick={() =>
            openDrawer("cart")
          }

          className="flex w-full items-center gap-3 px-2 py-4 text-left text-sm hover:text-primary"
        >

          <ShoppingBag size={19} />

          <span className="flex-1">
            Shopping Cart
          </span>

          <ChevronRight size={15} />

        </button>

        <button
          type="button"

          disabled

          className="flex w-full items-center gap-3 px-2 py-4 text-left text-sm text-muted opacity-60"
        >

          <MapPin size={19} />

          <span className="flex-1">
            Saved Addresses
          </span>

          <ChevronRight size={15} />

        </button>

      </div>

    </Drawer>
  );
}