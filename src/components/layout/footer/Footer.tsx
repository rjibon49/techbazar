import "server-only";

import type {
  CSSProperties,
} from "react";

import {
  getSiteFooterSafe,
  getSiteSettingsSafe,
  getNavigationMenusSafe,
} from "@/lib/wordpress";

import {
  normalizeHexColor,
  getContrastColor,
} from "@/lib/theme/colors";

import type {
  NavigationItem,
} from "@/types/wordpress";

import Container from
  "@/components/layout/Container";

import FooterBrand from "./FooterBrand";

import FooterLinks from "./FooterLinks";

import FooterContact from "./FooterContact";

import FooterSocial from "./FooterSocial";

import FooterNewsletter from "./FooterNewsletter";

import FooterTrustBadges from "./FooterTrustBadges";

import FooterBottom from "./FooterBottom";

// ==========================================
// Footer Navigation Types
// ==========================================

type FooterMenuLocation =
  | "footer_company"
  | "footer_support"
  | "footer_categories";

interface FooterNavigationColumn {
  location: string;

  heading: string;

  items: NavigationItem[];
}

const FOOTER_MENU_LOCATIONS: {
  location: FooterMenuLocation;
  heading: string;
}[] = [
  {
    location: "footer_company",
    heading: "Company",
  },

  {
    location: "footer_support",
    heading: "Customer Support",
  },

  {
    location: "footer_categories",
    heading: "Categories",
  },
];

// ==========================================
// Footer Media Normalization
// ==========================================

function getMediaUrl(
  media: unknown,
): string {
  if (typeof media === "string") {
    return media;
  }

  if (
    media &&
    typeof media === "object" &&
    "url" in media &&
    typeof media.url === "string"
  ) {
    return media.url;
  }

  return "";
}

// ==========================================
// Copyright Normalization
// ==========================================

function getCopyrightText(
  value: unknown,
): string {
  if (typeof value === "string") {
    return value;
  }

  if (
    value &&
    typeof value === "object" &&
    "text" in value &&
    typeof value.text === "string"
  ) {
    return value.text;
  }

  return "";
}

// ==========================================
// Central Dynamic Footer
// ==========================================

export default async function Footer() {
  const [
    footer,
    settings,
    menus,
  ] = await Promise.all([
    getSiteFooterSafe(),

    getSiteSettingsSafe(),

    getNavigationMenusSafe(),
  ]);

  if (!footer.enabled) {
    return null;
  }

  // ==========================================
  // Dynamic Footer Colors
  // ==========================================

  const backgroundColor =
    normalizeHexColor(
      footer.appearance.background_color,
      "#111827",
    );

  const foregroundFallback =
    getContrastColor(
      backgroundColor,
    );

  const textColor =
    normalizeHexColor(
      footer.appearance.text_color,
      foregroundFallback === "#ffffff"
        ? "#cbd5e1"
        : "#334155",
    );

  const headingColor =
    normalizeHexColor(
      footer.appearance.heading_color,
      foregroundFallback,
    );

  const styles = {
    "--footer-background":
      backgroundColor,

    "--footer-text":
      textColor,

    "--footer-heading":
      headingColor,
  } as CSSProperties;

  // ==========================================
  // Footer Branding
  // ==========================================

  const siteName =
    footer.branding.site_name ||
    settings.branding.site_name ||
    "TechBazar";

  const logo =
    getMediaUrl(
      footer.branding.logo,
    ) ||
    getMediaUrl(
      settings.branding.logo,
    );

  const description =
    footer.branding.description || "";

  // ==========================================
  // Footer Contact and Social
  // ==========================================

  const showContact =
    footer.contact.enabled &&
    Boolean(
      settings.contact.phone ||
      settings.contact.email ||
      settings.contact.address ||
      settings.contact.whatsapp ||
      settings.contact.business_hours,
    );

  const showSocial =
    footer.social.enabled;

  // ==========================================
  // Dynamic Footer Navigation
  // ==========================================

  const columns: FooterNavigationColumn[] =
    [];

  for (const config of FOOTER_MENU_LOCATIONS) {
    const footerColumn =
      footer.columns.find(
        (column) =>
          column.location === config.location,
      );

    const assignedMenu =
      menus[config.location] ?? [];

    // Prefer Footer Builder items.
    // Fall back to assigned navigation menus.

    const items =
      footerColumn?.items?.length
        ? footerColumn.items
        : assignedMenu;

    if (!items.length) {
      continue;
    }

    columns.push({
      location: config.location,

      heading:
        footerColumn?.heading?.trim() ||
        config.heading,

      items,
    });
  }

  // Preserve additional custom footer columns.

  for (const column of footer.columns) {
    const alreadyIncluded =
      FOOTER_MENU_LOCATIONS.some(
        (config) =>
          config.location === column.location,
      );

    if (
      !alreadyIncluded &&
      column.items.length > 0
    ) {
      columns.push({
        location: column.location,

        heading: column.heading,

        items: column.items,
      });
    }
  }

  // ==========================================
  // Copyright and Payment
  // ==========================================

  const copyright =
    getCopyrightText(
      footer.copyright,
    );

  const paymentImage =
    getMediaUrl(
      footer.payment_methods.image,
    );

  // ==========================================
  // Render Footer
  // ==========================================

  return (
    <footer
      className="site-footer"
      style={styles}
    >

      {/* Trust Badges */}

      <FooterTrustBadges
        badges={footer.trust_badges}
      />

      {/* Newsletter */}

      <FooterNewsletter
        enabled={
          footer.newsletter.enabled
        }
        heading={
          footer.newsletter.heading
        }
        description={
          footer.newsletter.description
        }
        placeholder={
          footer.newsletter.placeholder
        }
        buttonText={
          footer.newsletter.button_text
        }
      />

      {/* Main Footer */}

      <div className="footer-main">

        <Container>

          <div className="footer-main-grid py-10 md:py-14">

            {/* Brand and Social Media */}

            <div className="footer-brand-column">

              <FooterBrand
                siteName={siteName}
                logo={logo}
                description={description}
              />

              {showSocial && (
                <FooterSocial
                  social={settings.social}
                />
              )}

            </div>

            {/* Dynamic Navigation Columns */}

            {columns.map((column, index) => (

              <FooterLinks
                key={`${column.location}-${index}`}
                heading={column.heading}
                items={column.items}
              />

            ))}

            {/* Contact Information */}

            {showContact && (
              <FooterContact
                contact={settings.contact}
              />
            )}

          </div>

        </Container>

      </div>

      {/* Copyright and Payment Methods */}

      <FooterBottom
        copyright={copyright}
        paymentEnabled={
          footer.payment_methods.enabled
        }
        paymentImage={paymentImage}
      />

    </footer>
  );
}