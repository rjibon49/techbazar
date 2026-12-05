import {
  Truck,
  ShieldCheck,
  Headphones,
  PackageCheck,
  CreditCard,
  RefreshCw,
  Clock,
  Award,
  CheckCircle,
  LockKeyhole,
  type LucideIcon,
} from "lucide-react";

import Container from
  "@/components/layout/Container";

export interface FooterTrustBadgeItem {
  icon: string;

  title: string;

  description: string;
}

interface FooterTrustBadgesProps {
  badges: FooterTrustBadgeItem[];
}

const badgeIcons: Record<
  string,
  LucideIcon
> = {
  truck: Truck,

  delivery: Truck,

  shipping: Truck,

  "shield-check": ShieldCheck,

  shield: ShieldCheck,

  security: ShieldCheck,

  headphones: Headphones,

  support: Headphones,

  "package-check": PackageCheck,

  package: PackageCheck,

  quality: Award,

  award: Award,

  "credit-card": CreditCard,

  payment: CreditCard,

  "refresh-cw": RefreshCw,

  returns: RefreshCw,

  clock: Clock,

  lock: LockKeyhole,

  "check-circle": CheckCircle,
};

function resolveBadgeIcon(
  value: string,
): LucideIcon {
  const key = value
    .trim()
    .toLowerCase()
    .replaceAll("_", "-");

  return Object.hasOwn(
    badgeIcons,
    key,
  )
    ? badgeIcons[key]
    : CheckCircle;
}

export default function FooterTrustBadges({
  badges,
}: FooterTrustBadgesProps) {
  const visibleBadges = badges
    .filter(
      (badge) =>
        badge.title.trim().length > 0,
    )
    .slice(0, 12);

  if (!visibleBadges.length) {
    return null;
  }

  return (
    <section
      aria-label="Store benefits"
      className="border-t border-border bg-surface text-foreground"
    >

      <Container>

        <div className="footer-trust-grid py-7 md:py-9">

          {visibleBadges.map((badge, index) => {
            const Icon =
              resolveBadgeIcon(badge.icon);

            return (
              <div
                key={`${badge.title}-${index}`}
                className="flex min-w-0 items-center gap-3 md:gap-4"
              >

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">

                  <Icon
                    size={26}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />

                </div>

                <div className="min-w-0">

                  <h3 className="text-sm font-semibold text-foreground">

                    {badge.title}

                  </h3>

                  {badge.description && (
                    <p className="mt-1 text-xs leading-5 text-muted">

                      {badge.description}

                    </p>
                  )}

                </div>

              </div>
            );
          })}

        </div>

      </Container>

    </section>
  );
}