import type {
  ProductVariation,
  VariationAttributeGroup,
  VariationSelection,
  VariationMatchResult,
} from "./variation-types";

// ==========================================
// Normalize Attribute Value
// ==========================================

export function normalizeVariationValue(
  value: string,
): string {
  let normalized =
    value.trim();

  try {
    normalized =
      decodeURIComponent(
        normalized,
      );
  } catch {
    // Preserve the original value.
  }

  return normalized
    .normalize("NFC")
    .trim();
}

// ==========================================
// Check Partial Variation Match
// ==========================================

export function variationMatchesSelection(
  variation: ProductVariation,

  selection: VariationSelection,
): boolean {
  return Object.entries(
    selection,
  ).every(
    ([key, selectedValue]) => {
      if (!selectedValue) {
        return true;
      }

      if (
        !Object.prototype.hasOwnProperty.call(
          variation.attributes,
          key,
        )
      ) {
        return false;
      }

      const variationValue =
        variation.attributes[key];

      // Explicit null represents
      // a wildcard variation attribute.

      return (
        variationValue === null ||
        variationValue === selectedValue
      );
    },
  );
}

// ==========================================
// Check Selection Completeness
// ==========================================

export function isVariationSelectionComplete(
  groups: VariationAttributeGroup[],

  selection: VariationSelection,
): boolean {
  if (!groups.length) {
    return false;
  }

  return groups.every(
    (group) =>
      group.options.some(
        (option) =>
          option.value ===
          selection[group.key],
      ),
  );
}

// ==========================================
// Match Selected Variation
// ==========================================

export function resolveSelectedVariation(
  groups: VariationAttributeGroup[],

  variations: ProductVariation[],

  selection: VariationSelection,
): VariationMatchResult {
  if (
    !isVariationSelectionComplete(
      groups,
      selection,
    )
  ) {
    return {
      status: "incomplete",
    };
  }

  const matches =
    variations.filter(
      (variation) =>
        variationMatchesSelection(
          variation,
          selection,
        ),
    );

  if (!matches.length) {
    return {
      status: "no_match",
    };
  }

  if (matches.length > 1) {
    // Do not guess which overlapping
    // variation WooCommerce will select.

    return {
      status: "ambiguous",
    };
  }

  return {
    status: "matched",

    variation: matches[0],
  };
}

// ==========================================
// Check Attribute Option Availability
// ==========================================

export function isVariationOptionAvailable(
  groupKey: string,

  optionValue: string,

  selection: VariationSelection,

  variations: ProductVariation[],
): boolean {
  const nextSelection = {
    ...selection,

    [groupKey]: optionValue,
  };

  return variations.some(
    (variation) =>
      variationMatchesSelection(
        variation,
        nextSelection,
      ),
  );
}

// ==========================================
// Create Initial Empty Selection
// ==========================================

export function createInitialVariationSelection(
  groups: VariationAttributeGroup[],
): VariationSelection {
  return Object.fromEntries(
    groups.map(
      (group) => [
        group.key,

        // Automatically select a group
        // only when it has one option.

        group.options.length === 1
          ? group.options[0].value
          : "",
      ],
    ),
  );
}