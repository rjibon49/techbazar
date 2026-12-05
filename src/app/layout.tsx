import type { Metadata } from "next";

import { Suspense } from "react";

import { siteConfig } from "@/config/site";

import ThemeProvider from
  "@/components/providers/theme-provider";

import ToastProvider from
  "@/components/providers/toast-provider";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),

  title: {
    default: siteConfig.name,

    template: `%s | ${siteConfig.name}`,
  },

  description: siteConfig.description,

  applicationName: siteConfig.name,

  robots:
    process.env.APP_ENV === "production" &&
    process.env.ENABLE_SEARCH_INDEXING === "true"
      ? {
          index: true,
          follow: true,
        }
      : {
          index: false,
          follow: false,
        },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-BD">
      <body className="min-h-screen antialiased">
        <Suspense
          fallback={
            <div className="site-theme">
              {children}
            </div>
          }
        >
          <ThemeProvider>
            {children}

            <ToastProvider />
          </ThemeProvider>
        </Suspense>
      </body>
    </html>
  );
}