import "server-only";

import type {
  CSSProperties,
  ReactNode,
} from "react";

import {
  getSiteSettingsSafe,
} from "@/lib/wordpress/settings";

import {
  designConfig,
} from "@/config/design";

import {
  normalizeHexColor,
  getContrastColor,
} from "@/lib/theme/colors";

interface ThemeProviderProps {
  children: ReactNode;
}

export default async function ThemeProvider({
  children,
}: ThemeProviderProps) {
  const settings =
    await getSiteSettingsSafe();

  const primary = normalizeHexColor(
    settings.branding.primary_color,
    designConfig.colors.primary,
  );

  const secondary = normalizeHexColor(
    settings.branding.secondary_color,
    designConfig.colors.secondary,
  );

  const primaryForeground =
    getContrastColor(primary);

  const secondaryForeground =
    getContrastColor(secondary);

  const themeStyles = {
    "--site-primary": primary,

    "--site-primary-foreground":
      primaryForeground,

    "--site-secondary": secondary,

    "--site-secondary-foreground":
      secondaryForeground,

    "--site-container":
      designConfig.container.default,

    "--site-container-wide":
      designConfig.container.wide,

    "--site-container-narrow":
      designConfig.container.narrow,
  } as CSSProperties;

  const globalTheme = `
    :root {
      --site-primary: ${primary};
      --site-primary-foreground: ${primaryForeground};
      --site-secondary: ${secondary};
      --site-secondary-foreground: ${secondaryForeground};
    }
  `;

  return (
    <>

      <style id="techbazar-dynamic-theme">

        {globalTheme}

      </style>

      <div
        className="site-theme"
        style={themeStyles}
      >

        {children}

      </div>

    </>
  );
}