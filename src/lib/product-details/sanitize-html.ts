import "server-only";

import sanitizeHtml from "sanitize-html";

import {
  getSafeProductImage,
} from "@/lib/product/images";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

// ==========================================
// HTML Configuration
// ==========================================

const MAX_HTML_LENGTH = 250000;

// ==========================================
// Normalize Description Link
// ==========================================

function normalizeDescriptionLink(
  value?: string,
): string | null {
  if (!value) {
    return null;
  }

  const href = value.trim();

  if (
    !href ||
    /[\u0000-\u001F\u007F\\]/.test(
      href,
    ) ||
    href.startsWith("//")
  ) {
    return null;
  }

  // Allow page-local anchors.

  if (href.startsWith("#")) {
    return href;
  }

  // Normalize existing WordPress
  // and internal storefront links.

  try {
    const normalized =
      normalizeNavigationLink(
        href,
      );

    if (
      normalized?.startsWith("/") &&
      !normalized.startsWith("//") &&
      !normalized.includes("\\")
    ) {
      return normalized;
    }
  } catch {
    return null;
  }

  // Allow explicitly validated
  // external HTTPS links.

  try {
    const url = new URL(href);

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password
    ) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

// ==========================================
// Normalize Image Dimension
// ==========================================

function normalizeImageDimension(
  value?: string,
): string | undefined {
  if (
    !value ||
    !/^\d{1,4}$/.test(value)
  ) {
    return undefined;
  }

  const size = Number(value);

  if (
    !Number.isSafeInteger(size) ||
    size < 1 ||
    size > 4096
  ) {
    return undefined;
  }

  return String(size);
}

// ==========================================
// Normalize Table Span
// ==========================================

function normalizeTableSpan(
  value?: string,
): string | undefined {
  if (
    !value ||
    !/^\d{1,2}$/.test(value)
  ) {
    return undefined;
  }

  const size = Number(value);

  return size >= 1 && size <= 20
    ? String(size)
    : undefined;
}

// ==========================================
// Sanitize Product HTML
// ==========================================

export function sanitizeProductHtml(
  value?: string | null,
): string {
  if (
    typeof value !== "string" ||
    !value.trim()
  ) {
    return "";
  }

  // Reject unexpectedly large content.

  if (value.length > MAX_HTML_LENGTH) {
    return "";
  }

  return sanitizeHtml(value, {
    // ======================================
    // Allowed HTML Elements
    // ======================================

    allowedTags: [
      "p",
      "div",
      "span",

      "h2",
      "h3",
      "h4",
      "h5",
      "h6",

      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "del",

      "sub",
      "sup",

      "br",
      "hr",

      "ul",
      "ol",
      "li",

      "dl",
      "dt",
      "dd",

      "blockquote",

      "pre",
      "code",

      "table",
      "caption",
      "thead",
      "tbody",
      "tfoot",
      "tr",
      "th",
      "td",

      "figure",
      "figcaption",

      "img",
      "a",
    ],

    // ======================================
    // Allowed HTML Attributes
    // ======================================

    allowedAttributes: {
      a: [
        "href",
        "title",
        "rel",
        "target",
      ],

      img: [
        "src",
        "alt",
        "title",
        "width",
        "height",
        "loading",
        "decoding",
      ],

      th: [
        "colspan",
        "rowspan",
        "scope",
      ],

      td: [
        "colspan",
        "rowspan",
      ],

      ol: [
        "start",
      ],
    },

    // ======================================
    // URL Security
    // ======================================

    allowedSchemes: [
      "https",
    ],

    allowedSchemesByTag: {
      img: [
        "https",
      ],

      a: [
        "https",
      ],
    },

    allowedSchemesAppliedToAttributes: [
      "href",
      "src",
    ],

    allowProtocolRelative: false,

    // ======================================
    // Remove Dangerous Content
    // ======================================

    nonTextTags: [
      "script",
      "style",
      "textarea",
      "option",
      "iframe",
      "object",
      "embed",
      "noscript",
      "template",
      "svg",
      "math",
      "form",
      "xmp",
    ],

    disallowedTagsMode: "discard",

    parseStyleAttributes: false,

    nestingLimit: 30,

    // ======================================
    // HTML Element Transformations
    // ======================================

    transformTags: {
      // Keep a single product page H1.

      h1: "h2",

      // Validate hyperlinks.

      a: (_tagName, attributes) => {
        const href =
          normalizeDescriptionLink(
            attributes.href,
          );

        if (!href) {
          return {
            tagName: "span",

            attribs: {},
          };
        }

        const external =
          href.startsWith("https://");

        const attribs:
          Record<string, string> = {
            href,
          };

        if (attributes.title) {
          attribs.title =
            attributes.title;
        }

        if (external) {
          attribs.target =
            "_blank";

          attribs.rel =
            "noopener noreferrer";
        }

        return {
          tagName: "a",

          attribs,
        };
      },

      // Validate embedded images.

      img: (_tagName, attributes) => {
        const src =
          getSafeProductImage(
            attributes.src,
          );

        if (!src) {
          return {
            tagName: "img",

            attribs: {},
          };
        }

        const attribs:
          Record<string, string> = {
            src,

            alt:
              attributes.alt?.trim() ||
              "",

            loading:
              "lazy",

            decoding:
              "async",
          };

        const width =
          normalizeImageDimension(
            attributes.width,
          );

        const height =
          normalizeImageDimension(
            attributes.height,
          );

        if (width && height) {
          attribs.width = width;

          attribs.height = height;
        }

        if (attributes.title) {
          attribs.title =
            attributes.title;
        }

        return {
          tagName: "img",

          attribs,
        };
      },

      // Validate table header attributes.

      th: (_tagName, attributes) => {
        const attribs:
          Record<string, string> = {};

        const colspan =
          normalizeTableSpan(
            attributes.colspan,
          );

        const rowspan =
          normalizeTableSpan(
            attributes.rowspan,
          );

        if (colspan) {
          attribs.colspan =
            colspan;
        }

        if (rowspan) {
          attribs.rowspan =
            rowspan;
        }

        if (
          attributes.scope === "row" ||
          attributes.scope === "col"
        ) {
          attribs.scope =
            attributes.scope;
        }

        return {
          tagName: "th",

          attribs,
        };
      },

      // Validate table cell attributes.

      td: (_tagName, attributes) => {
        const attribs:
          Record<string, string> = {};

        const colspan =
          normalizeTableSpan(
            attributes.colspan,
          );

        const rowspan =
          normalizeTableSpan(
            attributes.rowspan,
          );

        if (colspan) {
          attribs.colspan =
            colspan;
        }

        if (rowspan) {
          attribs.rowspan =
            rowspan;
        }

        return {
          tagName: "td",

          attribs,
        };
      },
    },

    // ======================================
    // Remove Invalid Images
    // ======================================

    exclusiveFilter: (frame) => {
      return (
        frame.tag === "img" &&
        !frame.attribs.src
      );
    },
  });
}