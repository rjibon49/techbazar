"use client";

import Link from "next/link";

import type {
  ComponentProps,
} from "react";

import {
  useFilterDrawer,
} from "./FilterDrawerContext";

// ==========================================
// Component Props
// ==========================================

type FilterNavigationLinkProps =
  ComponentProps<typeof Link>;

// ==========================================
// Filter Navigation Link
// ==========================================

export default function FilterNavigationLink({
  onClick,

  ...props
}: FilterNavigationLinkProps) {
  const drawer =
    useFilterDrawer();

  return (
    <Link
      {...props}

      onClick={(event) => {
        onClick?.(event);

        if (
          event.defaultPrevented ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0 ||
          props.target === "_blank"
        ) {
          return;
        }

        drawer?.closeDrawer();
      }}
    />
  );
}