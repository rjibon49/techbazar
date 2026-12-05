const WORDPRESS_HOSTS = [
  "techbazar.com.bd",
  "www.techbazar.com.bd",
];

const CDN_HOSTS = [
  "i0.wp.com",
  "i1.wp.com",
  "i2.wp.com",
];

export function isWordPressCdnImage(
  source: string,
): boolean {
  try {
    const url = new URL(source);

    return (
      url.protocol === "https:" &&
      CDN_HOSTS.includes(url.hostname)
    );
  } catch {
    return false;
  }
}

export function getSafeProductImage(
  source?: string | null,
): string | null {
  if (!source) {
    return null;
  }

  try {
    const url = new URL(source);

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port
    ) {
      return null;
    }

    const isDirectImage =
      WORDPRESS_HOSTS.includes(
        url.hostname,
      ) &&
      url.pathname.startsWith(
        "/wp-content/uploads/",
      );

    const isCdnImage =
      CDN_HOSTS.includes(url.hostname) &&
      WORDPRESS_HOSTS.some((hostname) =>
        url.pathname.startsWith(
          `/${hostname}/wp-content/uploads/`,
        ),
      );

    if (!isDirectImage && !isCdnImage) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}