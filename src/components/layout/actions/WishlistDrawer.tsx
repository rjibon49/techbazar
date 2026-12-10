"use client";

import Link from "next/link";

import Drawer from
  "@/components/ui/Drawer";

import Button from
  "@/components/ui/Button";

import StorefrontWishlistProductList from
  "@/components/wishlist/StorefrontWishlistProductList";

import {
  useUIStore,
} from "@/stores/ui-store";

import {
  useWishlistStore,
  selectWishlistCount,
} from "@/stores/wishlist-store";

import {
  ACCOUNT_WISHLIST_UI_ENABLED,
} from "@/lib/wishlist/account-config";

import {
  useStorefrontWishlistCount,
} from "@/lib/wishlist/account-hooks";

// ==========================================
// Wishlist Drawer
// ==========================================

export default function WishlistDrawer() {
  const open =
    useUIStore(
      (state) =>
        state.activeDrawer === "wishlist",
    );

  const openDrawer =
    useUIStore(
      (state) => state.openDrawer,
    );

  const closeDrawer =
    useUIStore(
      (state) => state.closeDrawer,
    );

  const guestCount =
    useWishlistStore(
      selectWishlistCount,
    );

  const accountCount =
    useStorefrontWishlistCount();

  const count =
    ACCOUNT_WISHLIST_UI_ENABLED

      ? accountCount

      : guestCount;

  const title =
    count > 0

      ? `My Wishlist (${count})`

      : "My Wishlist";

  function handleClose() {
    closeDrawer("wishlist");
  }

  return (
    <Drawer
      open={open}

      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          openDrawer("wishlist");
        } else {
          handleClose();
        }
      }}

      title={title}

      description="Your favorite products, all in one place."

      side="right"

      size="md"

      footer={
        <div className="space-y-3">

          {count > 0 && (
            <Link
              href="/wishlist"

              onClick={handleClose}

              className="flex w-full items-center justify-center rounded-md bg-primary px-4 py-3 text-sm font-semibold text-white hover:opacity-90"
            >
              View Full Wishlist
            </Link>
          )}

          <Button
            fullWidth

            variant={
              count > 0
                ? "outline"
                : "primary"
            }

            onClick={handleClose}
          >
            Continue Shopping
          </Button>

        </div>
      }
    >
      {open && (
        <StorefrontWishlistProductList
          variant="drawer"

          onNavigate={handleClose}
        />
      )}
    </Drawer>
  );
}