"use client";

import { cn } from "@/lib/utils";

import {
  RotateCcw,
} from "lucide-react";

import {
  isVariationOptionAvailable,
} from "@/lib/product-details/variation-selection";

import type {
  VariationAttributeGroup,
  VariationSelection,
  ProductVariation,
} from "@/lib/product-details/variation-types";

// ==========================================
// Component Props
// ==========================================

interface ProductVariationSelectorProps {
  groups: VariationAttributeGroup[];

  variations: ProductVariation[];

  selection: VariationSelection;

  onSelect: (
    key: string,
    value: string,
  ) => void;

  onReset: () => void;
}

// ==========================================
// Product Variation Selector
// ==========================================

export default function ProductVariationSelector({
  groups,

  variations,

  selection,

  onSelect,

  onReset,
}: ProductVariationSelectorProps) {
  const hasSelection =
    Object.values(
      selection,
    ).some(Boolean);

  return (
    <div className="product-variation-selector">

      <div className="flex items-center justify-between gap-3">

        <h2 className="text-sm font-bold">

          Product Options

        </h2>

        {hasSelection && (

          <button
            type="button"
            onClick={onReset}
            className="product-variation-reset"
          >

            <RotateCcw
              size={14}
              aria-hidden="true"
            />

            Clear

          </button>

        )}

      </div>

      {groups.map((group) => {
        const selectedValue =
          selection[group.key];

        const selectedOption =
          group.options.find(
            (option) =>
              option.value ===
              selectedValue,
          );

        return (
          <fieldset
            key={group.key}
            className="product-variation-group"
          >

            <legend className="product-variation-label">

              {group.name}

              {selectedOption && (

                <span className="font-normal text-muted">

                  {": "}

                  {selectedOption.label}

                </span>

              )}

            </legend>

            <div className="product-variation-options">

              {group.options.map(
                (option) => {
                  const active =
                    selectedValue ===
                    option.value;

                  const available =
                    isVariationOptionAvailable(
                      group.key,

                      option.value,

                      selection,

                      variations,
                    );

                  return (
                    <button
                      key={option.value}

                      type="button"

                      disabled={
                        !available &&
                        !active
                      }

                      aria-pressed={
                        active
                      }

                      onClick={() =>
                        onSelect(
                          group.key,

                          active
                            ? ""
                            : option.value,
                        )
                      }

                      className={cn(
                        "product-variation-option",

                        active &&
                          "product-variation-option-active",
                      )}

                    >

                      {option.label}

                    </button>
                  );
                },
              )}

            </div>

          </fieldset>
        );
      })}

    </div>
  );
}