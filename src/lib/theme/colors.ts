export function isValidHexColor(
  color: string,
): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(color);
}

export function normalizeHexColor(
  color: string,
  fallback: string,
): string {
  return isValidHexColor(color)
    ? color.toLowerCase()
    : fallback;
}

function hexToRgb(color: string) {
  const hex = color.replace("#", "");

  return {
    r: parseInt(hex.slice(0, 2), 16),

    g: parseInt(hex.slice(2, 4), 16),

    b: parseInt(hex.slice(4, 6), 16),
  };
}

function linearize(value: number): number {
  const normalized = value / 255;

  return normalized <= 0.04045
    ? normalized / 12.92
    : Math.pow(
        (normalized + 0.055) / 1.055,
        2.4,
      );
}

export function getContrastColor(
  color: string,
): "#000000" | "#ffffff" {
  if (!isValidHexColor(color)) {
    return "#ffffff";
  }

  const { r, g, b } = hexToRgb(color);

  const luminance =
    0.2126 * linearize(r) +
    0.7152 * linearize(g) +
    0.0722 * linearize(b);

  const whiteContrast =
    1.05 / (luminance + 0.05);

  const blackContrast =
    (luminance + 0.05) / 0.05;

  return whiteContrast >= blackContrast
    ? "#ffffff"
    : "#000000";
}