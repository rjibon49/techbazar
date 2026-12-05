// ==========================================
// Validate Product Slug
// ==========================================

export function normalizeProductSlug(
  value: string,
): string | null {
  let slug = value.trim();

  if (!slug) {
    return null;
  }

  // Normalize percent-encoded WordPress slugs.

  try {
    slug = decodeURIComponent(slug);
  } catch {
    return null;
  }

  if (
    !slug ||
    slug.length > 600 ||
    slug === "." ||
    slug === ".." ||
    /[/\\?#%,\s\u0000-\u001F\u007F]/.test(
      slug,
    )
  ) {
    return null;
  }

  return slug;
}

// ==========================================
// Build Internal Product URL
// ==========================================

export function buildProductPath(
  value: string,
): string | null {
  const slug =
    normalizeProductSlug(value);

  if (!slug) {
    return null;
  }

  return `/product/${encodeURIComponent(
    slug,
  )}`;
}