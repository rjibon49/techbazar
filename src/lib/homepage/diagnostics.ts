import type {
  HomepageSection,
} from "./types";

import {
  isImplementedHomepageSection,
} from "./types";

export interface HomepageDiagnostic {
  sectionId: number;

  level: "warning" | "error";

  message: string;
}

const VALID_BANNER_POSITIONS = new Set([
  "promo_left",
  "promo_center",
  "promo_right",
  "homepage_mid",
  "homepage_bottom",
]);

export function getHomepageDiagnostics(
  sections: HomepageSection[],
): HomepageDiagnostic[] {
  const diagnostics: HomepageDiagnostic[] = [];

  const seenIds = new Set<number>();

  const seenOrders = new Set<string>();

  let heroCount = 0;

  for (const section of sections) {
    function add(
      level: HomepageDiagnostic["level"],

      message: string,
    ) {
      diagnostics.push({
        sectionId: section.id,

        level,

        message,
      });
    }

    // Duplicate section IDs.

    if (seenIds.has(section.id)) {
      add(
        "error",
        "Duplicate homepage section ID.",
      );
    }

    seenIds.add(section.id);

    // Unsupported renderer.

    if (
      !isImplementedHomepageSection(
        section.type,
      )
    ) {
      add(
        "error",
        "Unsupported homepage section type.",
      );
    }

    // Item limit.

    if (
      !Number.isSafeInteger(
        section.item_limit,
      ) ||
      section.item_limit <= 0
    ) {
      add(
        "warning",
        "Invalid section item limit.",
      );
    }

    // Hero section count.

    if (section.type === "hero") {
      heroCount++;

      if (heroCount > 1) {
        add(
          "warning",
          "Multiple hero sections are configured.",
        );
      }
    }

    // Category-wise product validation.

    if (
      section.type === "category_products" &&
      (
        !Number.isSafeInteger(
          section.category_id,
        ) ||
        section.category_id <= 0
      )
    ) {
      add(
        "error",
        "A valid product category is required.",
      );
    }

    // Selected product validation.

    if (
      section.type === "selected_products" &&
      !(section.product_ids ?? []).some(
        (id) =>
          Number.isSafeInteger(id) &&
          id > 0,
      )
    ) {
      add(
        "error",
        "No valid selected product IDs.",
      );
    }

    // Promotional banner configuration.

    if (
      section.type === "banners" &&
      section.banner_position &&
      !VALID_BANNER_POSITIONS.has(
        section.banner_position,
      )
    ) {
      add(
        "warning",
        "Review the promotional banner position.",
      );
    }

    // View All configuration.

    if (
      section.view_all?.enabled &&
      !section.view_all.url?.trim() &&
      section.type !== "category_products"
    ) {
      add(
        "warning",
        "View All is enabled without a destination URL.",
      );
    }

    // Duplicate type and display order.

    const orderKey =
      `${section.type}:${section.sort_order}`;

    if (seenOrders.has(orderKey)) {
      add(
        "warning",
        "Another section has the same type and display order.",
      );
    }

    seenOrders.add(orderKey);
  }

  return diagnostics;
}