"use client";

import { Heart } from "lucide-react";

import Drawer from "@/components/ui/Drawer";

import Button from "@/components/ui/Button";

import EmptyState from
  "@/components/shared/EmptyState";

import { useUIStore } from
  "@/stores/ui-store";

export default function WishlistDrawer() {
  const open = useUIStore(
    (state) =>
      state.activeDrawer === "wishlist",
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
          openDrawer("wishlist");
        } else {
          closeDrawer("wishlist");
        }
      }}
      title="My Wishlist"
      description="Save and manage your favorite products."
      side="right"
      size="md"
      footer={
        <Button
          fullWidth
          onClick={() =>
            closeDrawer("wishlist")
          }
        >
          Continue Browsing
        </Button>
      }
    >
      <EmptyState
        title="Save Your Favorites"
        description="Wishlist functionality is coming soon."
        icon={
          <Heart
            size={32}
            strokeWidth={1.5}
          />
        }
        className="border-none"
      />
    </Drawer>
  );
}