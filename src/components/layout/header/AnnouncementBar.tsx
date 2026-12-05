import Link from "next/link";

import { ArrowRight } from "lucide-react";

import Container from "@/components/layout/Container";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import type {
  SiteAnnouncement,
} from "@/types/wordpress";

interface AnnouncementBarProps {
  announcement: SiteAnnouncement;
}

export default function AnnouncementBar({
  announcement,
}: AnnouncementBarProps) {
  if (
    !announcement.enabled ||
    !announcement.text.trim()
  ) {
    return null;
  }

  const href = normalizeNavigationLink(
    announcement.link,
  );

  return (
    <div className="bg-primary text-primary-foreground">
      <Container>
        <div className="flex min-h-9 items-center justify-center py-2 text-center text-xs font-medium md:text-sm">

          {href ? (
            <Link
              href={href}
              className="inline-flex items-center justify-center gap-2 hover:underline"
            >
              {announcement.text}

              <ArrowRight
                size={14}
                className="shrink-0"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <span>
              {announcement.text}
            </span>
          )}

        </div>
      </Container>
    </div>
  );
}