import {
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  Clock,
} from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
} from "react-icons/fa6";

import type {
  SiteContact,
  SiteSocial,
} from "@/types/wordpress";

interface MobileContactProps {
  contact: SiteContact;

  social: SiteSocial;
}

function getPhoneNumber(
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

function getWhatsAppNumber(
  value: string,
): string | null {
  const phone = value.replace(
    /\D/g,
    "",
  );

  // Bangladesh local mobile number.
  if (/^01\d{9}$/.test(phone)) {
    return `88${phone}`;
  }

  return /^[1-9]\d{6,14}$/.test(phone)
    ? phone
    : null;
}

function getSafeSocialLink(
  value: string,
): string | null {
  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password
    ) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

export default function MobileContact({
  contact,

  social,
}: MobileContactProps) {
  const phone = getPhoneNumber(
    contact.phone,
  );

  const whatsapp = getWhatsAppNumber(
    contact.whatsapp,
  );

  const email =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      contact.email,
    ) &&
    !/[?#\r\n]/.test(contact.email)
      ? contact.email
      : null;

  const socials = [
    {
        label: "Facebook",
        url: getSafeSocialLink(social.facebook),
        icon: FaFacebookF,
    },

    {
        label: "Instagram",
        url: getSafeSocialLink(social.instagram),
        icon: FaInstagram,
    },

    {
        label: "YouTube",
        url: getSafeSocialLink(social.youtube),
        icon: FaYoutube,
    },

    {
        label: "LinkedIn",
        url: getSafeSocialLink(social.linkedin),
        icon: FaLinkedinIn,
    },
    ].filter((item) => item.url !== null);

  const hasContact =
    phone ||
    email ||
    whatsapp ||
    contact.address ||
    contact.business_hours;

  if (!hasContact && !socials.length) {
    return null;
  }

  return (
    <div className="mt-6 border-t border-border px-3 pt-5">

      {hasContact && (
        <>

          <h3 className="mb-4 text-sm font-semibold text-foreground">
            Customer Support
          </h3>

          <div className="space-y-4 text-sm text-muted">

            {phone && (
              <a
                href={`tel:${phone}`}
                className="flex items-center gap-3 hover:text-primary"
              >

                <Phone
                  size={17}
                  className="shrink-0"
                />

                <span>
                  {contact.phone}
                </span>

              </a>
            )}

            {email && (
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-3 hover:text-primary"
              >

                <Mail
                  size={17}
                  className="shrink-0"
                />

                <span className="break-all">
                  {email}
                </span>

              </a>
            )}

            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 hover:text-primary"
              >

                <MessageCircle
                  size={17}
                  className="shrink-0"
                />

                WhatsApp Support

              </a>
            )}

            {contact.address && (
              <div className="flex items-start gap-3">

                <MapPin
                  size={17}
                  className="mt-0.5 shrink-0"
                />

                <span className="whitespace-pre-line">
                  {contact.address}
                </span>

              </div>
            )}

            {contact.business_hours && (
              <div className="flex items-start gap-3">

                <Clock
                  size={17}
                  className="mt-0.5 shrink-0"
                />

                <span className="whitespace-pre-line">
                  {contact.business_hours}
                </span>

              </div>
            )}

          </div>

        </>
      )}

      {socials.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-3">

          {socials.map((item) => {
            const Icon = item.icon;

            return (
              <a
                key={item.label}
                href={item.url!}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                className="flex h-10 w-10 items-center justify-center rounded-md border border-border text-muted transition-colors hover:border-primary hover:text-primary"
              >

                <Icon size={18} />

              </a>
            );
          })}

        </div>
      )}

    </div>
  );
}