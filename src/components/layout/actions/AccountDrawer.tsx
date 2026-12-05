"use client";

import {
  UserRound,
  Heart,
  ShoppingBag,
  Package,
  MapPin,
  ChevronRight,
  LogIn,
  UserPlus,
} from "lucide-react";

import Drawer from "@/components/ui/Drawer";

import Button from "@/components/ui/Button";

import { useUIStore } from
  "@/stores/ui-store";

export default function AccountDrawer() {
  const open = useUIStore(
    (state) =>
      state.activeDrawer === "account",
  );

  const openDrawer = useUIStore(
    (state) => state.openDrawer,
  );

  const closeDrawer = useUIStore(
    (state) => state.closeDrawer,
  );

  return (
    <Drawer
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          openDrawer("account");
        } else {
          closeDrawer("account");
        }
      }}
      title="My Account"
      description="Manage your TechBazar account."
      side="right"
      size="md"
    >
      {/* Welcome Section */}

      <div className="rounded-xl border border-border bg-background p-5 text-center">

        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">

          <UserRound
            size={30}
            strokeWidth={1.5}
          />

        </div>

        <h2 className="text-lg font-semibold">
          Welcome to TechBazar
        </h2>

        <p className="mt-2 text-sm text-muted">
          Customer account integration
          is coming soon.
        </p>

        <div className="mt-5 grid gap-3">

          <Button fullWidth disabled>

            <LogIn size={17} />

            Sign In

          </Button>

          <Button
            variant="outline"
            fullWidth
            disabled
          >

            <UserPlus size={17} />

            Create Account

          </Button>

        </div>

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