"use client";

import Link from "next/link";

import Drawer from
  "@/components/ui/Drawer";

import Button from
  "@/components/ui/Button";

import WishlistProductList from
  "@/components/wishlist/WishlistProductList";

import {
  useUIStore,
} from "@/stores/ui-store";

import {
  useWishlistStore,
  selectWishlistCount,
} from "@/stores/wishlist-store";

// ==========================================
// Wishlist Drawer
// ==========================================

export default function WishlistDrawer() {
  // ========================================
  // Drawer State
  // ========================================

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

  // ========================================
  // Wishlist Count
  // ========================================

  const count =
    useWishlistStore(
      selectWishlistCount,
    );

  const title =
    count > 0
      ? `My Wishlist (${count})`
      : "My Wishlist";

  function handleClose() {
    closeDrawer("wishlist");
  }

  // ========================================
  // Drawer Rendering
  // ========================================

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
        <WishlistProductList
          variant="drawer"

          onNavigate={handleClose}
        />
      )}
    </Drawer>
  );
}