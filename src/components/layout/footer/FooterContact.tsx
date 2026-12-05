import {
  Phone,
  Mail,
  MapPin,
  Clock,
} from "lucide-react";

import {
  FaWhatsapp,
} from "react-icons/fa6";

import type {
  SiteContact,
} from "@/types/wordpress";

interface FooterContactProps {
  contact: SiteContact;

  heading?: string;
}

function normalizePhone(
  value: string,
): string | null {
  const phone = value.replace(
    /[^\d+]/g,
    "",
  );

  return /^\+?\d{5,15}$/.test(phone)
    ? phone
    : null;
}

function normalizeWhatsApp(
  value: string,
): string | null {
  const phone = value.replace(
    /\D/g,
    "",
  );

  if (/^01\d{9}$/.test(phone)) {
    return `88${phone}`;
  }

  return /^[1-9]\d{6,14}$/.test(phone)
    ? phone
    : null;
}

function normalizeEmail(
  value: string,
): string | null {
  const email = value.trim();

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    /[?#\r\n]/.test(email)
  ) {
    return null;
  }

  return email;
}

export default function FooterContact({
  contact,

  heading = "Contact Us",
}: FooterContactProps) {
  const phone =
    normalizePhone(contact.phone);

  const whatsapp =
    normalizeWhatsApp(contact.whatsapp);

  const email =
    normalizeEmail(contact.email);

  const hasContact =
    phone ||
    whatsapp ||
    email ||
    contact.address ||
    contact.business_hours;

  if (!hasContact) {
    return null;
  }

  return (
    <section className="min-w-0">

      <h2 className="footer-heading mb-5 text-base font-semibold">

        {heading}

      </h2>

      <div className="footer-text space-y-4 text-sm leading-6">

        {/* Store Address */}

        {contact.address && (
          <div className="flex items-start gap-3">

            <MapPin
              size={18}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />

            <span className="whitespace-pre-line">

              {contact.address}

            </span>

          </div>
        )}

        {/* Support Phone */}

        {phone && (
          <a
            href={`tel:${phone}`}
            className="footer-link flex items-center gap-3"
          >

            <Phone
              size={17}
              className="shrink-0"
              aria-hidden="true"
            />

            <span>
              {contact.phone}
            </span>

          </a>
        )}

        {/* Support Email */}

        {email && (
          <a
            href={`mailto:${email}`}
            className="footer-link flex items-start gap-3"
          >

            <Mail
              size={17}
              className="mt-1 shrink-0"
              aria-hidden="true"
            />

            <span className="break-all">

              {email}

            </span>

          </a>
        )}

        {/* WhatsApp */}

        {whatsapp && (
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link flex items-center gap-3"
          >

            <FaWhatsapp
              size={19}
              className="shrink-0"
              aria-hidden="true"
            />

            <span>

              WhatsApp Support

            </span>

          </a>
        )}

        {/* Business Hours */}

        {contact.business_hours && (
          <div className="flex items-start gap-3">

            <Clock
              size={17}
              className="mt-1 shrink-0"
              aria-hidden="true"
            />

            <span className="whitespace-pre-line">

              {contact.business_hours}

            </span>

          </div>
        )}

      </div>

    </section>
  );
}