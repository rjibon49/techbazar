import "server-only";

import {
  getHomepage,
} from "@/lib/wordpress/homepage";

import {
  homepageConfig,
} from "./config";

import type {
  HomepageSection,
} from "./types";

export interface HomepageSectionResult {
  status: "ready" | "empty" | "unavailable";

  sections: HomepageSection[];
}

export async function getStorefrontHomepage():
  Promise<HomepageSectionResult> {
  const homepage =
    await getHomepage().catch(() => null);

  if (homepage === null) {
    return {
      status: "unavailable",

      sections: [],
    };
  }

  const sorted = [...homepage.sections]
    .sort(
      (a, b) =>
        a.sort_order - b.sort_order ||
        a.id - b.id,
    );

  const seen = new Set<number>();

  const sections = sorted
    .filter((section) => {
      if (seen.has(section.id)) {
        return false;
      }

      seen.add(section.id);

      return true;
    })
    .slice(
      0,
      homepageConfig.maxSections,
    );

  return {
    status:
      sections.length > 0
        ? "ready"
        : "empty",

    sections,
  };
}