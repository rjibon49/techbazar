import { z } from "zod";

export const SEARCH_CONFIG = {
  minLength: 2,

  maxLength: 120,

  debounceMs: 350,

  suggestionLimit: 6,

  categoryLimit: 4,

  resultsPerPage: 24,

  maxPage: 1000,
} as const;

export const searchQuerySchema = z
  .string()
  .trim()
  .transform((value) =>
    value.normalize("NFC").replace(/\s+/g, " "),
  )
  .pipe(
    z
      .string()
      .min(SEARCH_CONFIG.minLength)
      .max(SEARCH_CONFIG.maxLength)
      .refine(
        (value) =>
          !/[\u0000-\u001f\u007f]/.test(value),
        "Invalid search query",
      ),
  );

export const searchModeSchema = z.enum([
  "text",
  "sku",
]);

export const searchPageSchema = z.coerce
  .number()
  .int()
  .min(1)
  .max(SEARCH_CONFIG.maxPage);

export function normalizeSearchQuery(
  value: unknown,
): string | null {
  const result =
    searchQuerySchema.safeParse(value);

  return result.success
    ? result.data
    : null;
}

export function isPotentialSku(
  value: string,
): boolean {
  return (
    value.length >= 2 &&
    value.length <= 64 &&
    /^[a-zA-Z0-9._-]+$/.test(value)
  );
}