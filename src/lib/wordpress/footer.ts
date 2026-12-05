import "server-only";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import { CACHE_TAGS } from "@/lib/cache/tags";

import { wordpressGet } from "./client";

import { footerSchema } from "./schemas";

import type {
  SiteFooter,
} from "@/types/wordpress";

export const DEFAULT_FOOTER: SiteFooter = {
  schema_version: 1,

  enabled: true,

  branding: {
    site_name: "TechBazar",

    logo: "",

    description: "",
  },

  appearance: {
    background_color: "#111827",

    text_color: "#d1d5db",

    heading_color: "#ffffff",
  },

  columns: [],

  contact: {
    enabled: false,

    email: "",

    phone: "",

    whatsapp: "",

    address: "",

    business_hours: "",
  },

  social: {
    enabled: false,

    facebook: "",

    instagram: "",

    youtube: "",

    linkedin: "",
  },

  newsletter: {
    enabled: false,

    heading: "Subscribe to Our Newsletter",

    description: "",

    button_text: "Subscribe",

    placeholder: "Enter your email address",
  },

  trust_badges: [],

  payment_methods: {
    enabled: false,

    image: "",
  },

  copyright:
    `© ${new Date().getFullYear()} TechBazar. All rights reserved.`,
};

// ==========================================
// Cached Footer Configuration
// ==========================================

export async function getSiteFooter():
  Promise<SiteFooter> {
  "use cache";

  cacheLife({
    stale: 300,
    revalidate: 3600,
    expire: 7200,
  });

  cacheTag(
    CACHE_TAGS.FOOTER,

    CACHE_TAGS.SETTINGS,

    CACHE_TAGS.MENUS,
  );

  return wordpressGet(
    "footer",
    footerSchema,
  );
}

// ==========================================
// Resilient Footer Retrieval
// ==========================================

export async function getSiteFooterSafe():
  Promise<SiteFooter> {
  try {
    return await getSiteFooter();
  } catch {
    console.warn(
      "[TechBazar] Using fallback footer",
    );

    return DEFAULT_FOOTER;
  }
}