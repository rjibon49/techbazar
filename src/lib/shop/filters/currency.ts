import type {
  ShopFilterCurrency,
} from "./types";

// ==========================================
// Validate Minor Unit
// ==========================================

function normalizeMinorUnit(
  minorUnit: number,
): number {
  return Number.isSafeInteger(minorUnit)
    ? Math.min(
        Math.max(minorUnit, 0),
        6,
      )
    : 2;
}

// ==========================================
// Minor Unit to Display Amount
// ==========================================

export function minorToMajor(
  amount: number,
  minorUnit: number,
): number {
  const unit =
    normalizeMinorUnit(minorUnit);

  return amount / 10 ** unit;
}

// ==========================================
// Display Amount to Minor Unit
// ==========================================

export function majorToMinor(
  amount: string | number,
  minorUnit: number,
): number | null {
  const value =
    String(amount).trim();

  const unit =
    normalizeMinorUnit(minorUnit);

  if (
    !/^\d{1,12}(?:\.\d{1,6})?$/.test(
      value,
    )
  ) {
    return null;
  }

  const [whole, fraction = ""] =
    value.split(".");

  if (fraction.length > unit) {
    return null;
  }

  const digits =
    whole +
    fraction.padEnd(unit, "0");

  const result =
    Number(digits);

  return (
    Number.isSafeInteger(result) &&
    result >= 0
  )
    ? result
    : null;
}

// ==========================================
// Format Filter Price
// ==========================================

export function formatFilterPrice(
  amount: number,

  currency: ShopFilterCurrency,
): string {
  const major = minorToMajor(
    amount,
    currency.minorUnit,
  );

  try {
    return new Intl.NumberFormat(
      "en-BD",
      {
        style: "currency",

        currency: currency.code,

        minimumFractionDigits:
          currency.minorUnit,

        maximumFractionDigits:
          currency.minorUnit,
      },
    ).format(major);
  } catch {
    return (
      currency.prefix +
      major.toFixed(
        normalizeMinorUnit(
          currency.minorUnit,
        ),
      ) +
      currency.suffix
    );
  }
}