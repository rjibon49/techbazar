const INTERNAL_HOSTS = [
  "techbazar.com.bd",
  "www.techbazar.com.bd",
];

export function normalizeNavigationLink(
  value?: string | null,
): string | null {
  if (!value) {
    return null;
  }

  const link = value.trim();

  if (
    !link ||
    link.startsWith("//") ||
    /[\u0000-\u0020\u007f\\]/.test(link)
  ) {
    return null;
  }

  if (
    link.startsWith("/") ||
    link.startsWith("#")
  ) {
    return link;
  }

  try {
    const url = new URL(link);

    if (
      ![
        "https:",
        "http:",
        "mailto:",
        "tel:",
      ].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      return null;
    }

    if (
      ["https:", "http:"].includes(url.protocol) &&
      INTERNAL_HOSTS.includes(url.hostname) &&
      !url.port
    ) {
      const path = url.pathname;

      if (
        path.startsWith("//") ||
        path.includes("\\")
      ) {
        return null;
      }

      return `${path}${url.search}${url.hash}`;
    }

    return url.toString();
  } catch {
    return null;
  }
}

export function isInternalNavigationLink(
  url: string,
): boolean {
  return (
    url.startsWith("/") &&
    !url.startsWith("//")
  );
}