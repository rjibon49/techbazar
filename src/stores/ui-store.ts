"use client";

import { create } from "zustand";

export type StorefrontDrawer =
  | "cart"
  | "wishlist"
  | "account"
  | "mobile-menu";

interface UIState {
  activeDrawer: StorefrontDrawer | null;

  openDrawer: (
    drawer: StorefrontDrawer,
  ) => void;

  closeDrawer: (
    drawer?: StorefrontDrawer,
  ) => void;

  toggleDrawer: (
    drawer: StorefrontDrawer,
  ) => void;
}

export const useUIStore = create<UIState>()(
  (set) => ({
    activeDrawer: null,

    openDrawer: (drawer) =>
      set({
        activeDrawer: drawer,
      }),

    closeDrawer: (drawer) =>
      set((state) => {
        if (
          drawer &&
          state.activeDrawer !== drawer
        ) {
          return state;
        }

        return {
          activeDrawer: null,
        };
      }),

    toggleDrawer: (drawer) =>
      set((state) => ({
        activeDrawer:
          state.activeDrawer === drawer
            ? null
            : drawer,
      })),
  }),
);