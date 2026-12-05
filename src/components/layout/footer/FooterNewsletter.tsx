import {
  Mail,
  ArrowRight,
} from "lucide-react";

import Container from
  "@/components/layout/Container";

import Button from
  "@/components/ui/Button";

interface FooterNewsletterProps {
  enabled: boolean;

  heading: string;

  description: string;

  placeholder: string;

  buttonText: string;
}

export default function FooterNewsletter({
  enabled,

  heading,

  description,

  placeholder,

  buttonText,
}: FooterNewsletterProps) {
  if (!enabled) {
    return null;
  }

  return (
    <section
      aria-label="Newsletter"
      className="footer-newsletter"
    >

      <Container>

        <div className="flex flex-col gap-6 py-7 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex items-start gap-4">

            <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-current/20 sm:flex">

              <Mail
                size={28}
                strokeWidth={1.5}
                aria-hidden="true"
              />

            </div>

            <div>

              <h2 className="footer-heading text-xl font-semibold">

                {heading || "Newsletter"}

              </h2>

              {description && (
                <p className="footer-text mt-2 text-sm leading-6">

                  {description}

                </p>
              )}

            </div>

          </div>

          <div className="w-full lg:max-w-lg">

            <div className="flex flex-col gap-2 sm:flex-row sm:gap-0">

              <input
                type="email"
                disabled
                aria-label="Newsletter email address"
                placeholder={
                  placeholder ||
                  "Your email address"
                }
                className="h-12 min-w-0 flex-1 rounded-md border border-border bg-white px-4 text-sm text-slate-900 placeholder:text-slate-500 disabled:cursor-not-allowed sm:rounded-r-none"
              />

              <Button
                disabled
                className="h-12 shrink-0 sm:rounded-l-none"
                title="Newsletter subscription integration pending"
              >

                {buttonText || "Subscribe"}

                <ArrowRight
                  size={16}
                  aria-hidden="true"
                />

              </Button>

            </div>

            <p className="footer-text mt-2 text-xs">

              Newsletter subscription coming soon.

            </p>

          </div>

        </div>

      </Container>

    </section>
  );
}