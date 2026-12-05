import Link from "next/link";

import type {
  ReactNode,
} from "react";

import {
  normalizeNavigationLink,
  isInternalNavigationLink,
} from "@/lib/navigation/links";

import type {
  NavigationItem,
} from "@/types/wordpress";

interface NavigationLinkProps {
  item: NavigationItem;

  children?: ReactNode;

  className?: string;

  onClick?: () => void;
}

export default function NavigationLink({
  item,

  children,

  className,

  onClick,
}: NavigationLinkProps) {
  const href = normalizeNavigationLink(
    item.url,
  );

  if (!href) {
    return null;
  }

  const content =
    children ?? item.label;

  const target =
    item.target === "_blank"
      ? "_blank"
      : undefined;

  const rel =
    target === "_blank"
      ? "noopener noreferrer"
      : undefined;

  if (isInternalNavigationLink(href)) {
    return (
      <Link
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        prefetch={false}
        className={className}
      >
        {content}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      className={className}
    >
      {content}
    </a>
  );
}