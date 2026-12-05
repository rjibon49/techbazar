import "server-only";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import { CACHE_TAGS } from "@/lib/cache/tags";

import { wordpressGet } from "./client";

import { settingsSchema } from "./schemas";

import type {
  SiteSettings,
} from "@/types/wordpress";

// ==========================================
// Fallback Settings
// ==========================================

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  branding: {
    site_name: "TechBazar",

    tagline: "",

    logo: "",

    favicon: "",

    primary_color: "#2563eb",

    secondary_color: "#111827",
  },

  contact: {
    email: "",

    phone: "",

    whatsapp: "",

    address: "",

    business_hours: "",
  },

  social: {
    facebook: "",

    instagram: "",

    youtube: "",

    linkedin: "",
  },

  announcement: {
    enabled: false,

    text: "",

    link: "",
  },
};

// ==========================================
// Cached Settings
// ==========================================

export async function getSiteSettings():
  Promise<SiteSettings> {
  "use cache";

  cacheLife({
    stale: 300,
    revalidate: 3600,
    expire: 7200,
  });

  cacheTag(CACHE_TAGS.SETTINGS);

  return wordpressGet(
    "settings",
    settingsSchema,
  );
}

// ==========================================
// Resilient Settings
// ==========================================

export async function getSiteSettingsSafe():
  Promise<SiteSettings> {
  try {
    return await getSiteSettings();
  } catch {
    console.warn(
      "[TechBazar] Using fallback site settings",
    );

    return DEFAULT_SITE_SETTINGS;
  }
}