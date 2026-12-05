import type { ReactNode } from "react";

import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

import Container from "./Container";

import {
  normalizeNavigationLink,
  isInternalNavigationLink,
} from "@/lib/navigation/links";

interface SectionProps {
  children: ReactNode;

  id?: string;

  title?: string;

  subtitle?: string;

  viewAllUrl?: string;

  viewAllText?: string;

  headerActions?: ReactNode;

  className?: string;

  containerClassName?: string;

  fullWidth?: boolean;
}

export default function Section({
  children,

  id,

  title,

  subtitle,

  viewAllUrl,

  viewAllText = "View All",

  headerActions,

  className,

  containerClassName,

  fullWidth = false,
}: SectionProps) {
  const href =
    normalizeNavigationLink(
      viewAllUrl,
    );

  const linkClassName =
    "inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-primary transition-colors hover:underline md:text-sm";

  const linkContent = (
    <>
      {viewAllText}

      <ArrowRight
        size={15}
        aria-hidden="true"
      />
    </>
  );

  return (
    <section
      id={id}
      className={cn(
        "site-section",
        className,
      )}
    >
      <Container
        size={
          fullWidth
            ? "fluid"
            : "default"
        }
        className={containerClassName}
      >
        {(title ||
          subtitle ||
          href ||
          headerActions) && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 md:mb-5">

            <div className="min-w-0 flex-1">

              {title && (
                <h2 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">
                  {title}
                </h2>
              )}

              {subtitle && (
                <p className="mt-1 text-sm text-muted">
                  {subtitle}
                </p>
              )}

            </div>

            {(href || headerActions) && (
              <div className="flex shrink-0 items-center gap-2">

                {href && (
                  isInternalNavigationLink(href) ? (
                    <Link
                      href={href}
                      prefetch={false}
                      className={linkClassName}
                    >
                      {linkContent}
                    </Link>
                  ) : (
                    <a
                      href={href}
                      className={linkClassName}
                    >
                      {linkContent}
                    </a>
                  )
                )}

                {headerActions}

              </div>
            )}

          </div>
        )}

        {children}

      </Container>
    </section>
  );
}