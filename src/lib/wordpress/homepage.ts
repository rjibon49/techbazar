import "server-only";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import { CACHE_TAGS } from "@/lib/cache/tags";

import { wordpressGet } from "./client";

import { homepageSchema } from "./schemas";

import type {
  HomepageResponse,
  HomepageSection,
  HomepageSectionType,
} from "@/types/wordpress";

export const DEFAULT_HOMEPAGE: HomepageResponse = {
  schema_version: 1,

  count: 0,

  sections: [],
};

// ==========================================
// Retrieve Homepage Configuration
// ==========================================

export async function getHomepage():
  Promise<HomepageResponse> {
  "use cache";

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 600,
  });

  cacheTag(CACHE_TAGS.HOMEPAGE);

  const response = await wordpressGet(
    "homepage",
    homepageSchema,
  );

  return {
    ...response,

    sections: [...response.sections].sort(
      (a, b) =>
        a.sort_order - b.sort_order ||
        a.id - b.id,
    ),
  };
}

// ==========================================
// Retrieve All Homepage Sections
// ==========================================

export async function getHomepageSections():
  Promise<HomepageSection[]> {
  const homepage = await getHomepage();

  return homepage.sections;
}

// ==========================================
// Retrieve Sections by Type
// ==========================================

export async function getHomepageSectionsByType(
  type: HomepageSectionType,
): Promise<HomepageSection[]> {
  const homepage = await getHomepage();

  return homepage.sections.filter(
    (section) => section.type === type,
  );
}

// ==========================================
// Safe Homepage Retrieval
// ==========================================

export async function getHomepageSafe():
  Promise<HomepageResponse> {
  try {
    return await getHomepage();
  } catch {
    console.warn(
      "[TechBazar] Homepage configuration unavailable",
    );

    return DEFAULT_HOMEPAGE;
  }
}