"use client";

import { useEffect } from "react";

import { usePathname } from
  "next/navigation";

import { useUIStore } from
  "@/stores/ui-store";

import CartDrawer from "./CartDrawer";

import WishlistDrawer from "./WishlistDrawer";

import AccountDrawer from "./AccountDrawer";

export default function StorefrontDrawers() {
  const pathname = usePathname();

  useEffect(() => {
    return () => {
      useUIStore.getState().closeDrawer();
    };
  }, [pathname]);

  return (
    <>
      <CartDrawer />

      <WishlistDrawer />

      <AccountDrawer />
    </>
  );
}