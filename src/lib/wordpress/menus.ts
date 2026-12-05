import "server-only";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import { CACHE_TAGS } from "@/lib/cache/tags";

import { wordpressGet } from "./client";

import { menusSchema } from "./schemas";

import type {
  NavigationMenus,
  NavigationItem,
  MenuLocation,
} from "@/types/wordpress";

export const DEFAULT_MENUS: NavigationMenus = {
  primary: [],

  categories: [],

  topbar: [],

  mobile: [],

  footer_company: [],

  footer_support: [],

  footer_categories: [],
};

// ==========================================
// Retrieve All Navigation Menus
// ==========================================

export async function getNavigationMenus():
  Promise<NavigationMenus> {
  "use cache";

  cacheLife({
    stale: 300,
    revalidate: 3600,
    expire: 7200,
  });

  cacheTag(CACHE_TAGS.MENUS);

  return wordpressGet(
    "menus",
    menusSchema,
  );
}

// ==========================================
// Safe Navigation Retrieval
// ==========================================

export async function getNavigationMenusSafe():
  Promise<NavigationMenus> {
  try {
    return await getNavigationMenus();
  } catch {
    console.warn(
      "[TechBazar] Navigation menus unavailable",
    );

    return DEFAULT_MENUS;
  }
}

// ==========================================
// Retrieve Individual Menu Location
// ==========================================

export async function getMenuByLocation(
  location: MenuLocation,
): Promise<NavigationItem[]> {
  const menus =
    await getNavigationMenus();

  if (
    location === "mobile" &&
    menus.mobile.length === 0
  ) {
    return menus.primary;
  }

  return menus[location];
}