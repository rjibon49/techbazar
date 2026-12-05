import Link from "next/link";

import {
  Phone,
  Mail,
} from "lucide-react";

import Container from "@/components/layout/Container";

import {
  normalizeNavigationLink,
} from "@/lib/navigation/links";

import type {
  SiteContact,
  NavigationItem,
} from "@/types/wordpress";

interface TopBarProps {
  contact: SiteContact;

  items: NavigationItem[];
}

function normalizePhone(
  phone: string,
): string {
  return phone.replace(
    /[^\d+]/g,
    "",
  );
}

export default function TopBar({
  contact,
  items,
}: TopBarProps) {
  const phone = normalizePhone(
    contact.phone,
  );

  const links = items.flatMap((item) => {
    const href = normalizeNavigationLink(
      item.url,
    );

    return href
      ? [{ ...item, href }]
      : [];
  });

  if (
    !contact.phone &&
    !contact.email &&
    !links.length
  ) {
    return null;
  }

  return (
    <div className="hidden border-b border-border bg-surface lg:block">
      <Container>

        <div className="flex min-h-9 items-center justify-between gap-5 text-xs text-muted">

          {/* Contact Information */}

          <div className="flex items-center gap-5">

            {phone && (
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center gap-1.5 hover:text-primary"
              >
                <Phone size={13} />

                {contact.phone}
              </a>
            )}

            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center gap-1.5 hover:text-primary"
              >
                <Mail size={13} />

                {contact.email}
              </a>
            )}

          </div>

          {/* Dynamic Topbar Navigation */}

          {links.length > 0 && (
            <nav aria-label="Top navigation">

              <ul className="flex items-center gap-4">

                {links.map((item) => (
                  <li key={item.id}>

                    <Link
                      href={item.href}
                      target={item.target}
                      rel={
                        item.target === "_blank"
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="transition-colors hover:text-primary"
                    >
                      {item.label}
                    </Link>

                  </li>
                ))}

              </ul>

            </nav>
          )}

        </div>

      </Container>
    </div>
  );
}