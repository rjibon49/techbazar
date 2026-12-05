import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
} from "react-icons/fa6";

import type {
  SiteSocial,
} from "@/types/wordpress";

interface FooterSocialProps {
  social: SiteSocial;

  heading?: string;
}

const socialHosts = {
  facebook: [
    "facebook.com",
    "www.facebook.com",
    "m.facebook.com",
    "fb.com",
  ],

  instagram: [
    "instagram.com",
    "www.instagram.com",
  ],

  youtube: [
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "youtu.be",
  ],

  linkedin: [
    "linkedin.com",
    "www.linkedin.com",
  ],
};

function getSafeSocialUrl(
  value: string,

  allowedHosts: readonly string[],
): string | null {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      !allowedHosts.includes(url.hostname)
    ) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

export default function FooterSocial({
  social,

  heading = "Follow Us",
}: FooterSocialProps) {
  const links = [
    {
      label: "Facebook",

      url: getSafeSocialUrl(
        social.facebook,
        socialHosts.facebook,
      ),

      icon: FaFacebookF,
    },

    {
      label: "Instagram",

      url: getSafeSocialUrl(
        social.instagram,
        socialHosts.instagram,
      ),

      icon: FaInstagram,
    },

    {
      label: "YouTube",

      url: getSafeSocialUrl(
        social.youtube,
        socialHosts.youtube,
      ),

      icon: FaYoutube,
    },

    {
      label: "LinkedIn",

      url: getSafeSocialUrl(
        social.linkedin,
        socialHosts.linkedin,
      ),

      icon: FaLinkedinIn,
    },
  ].filter(
    (item) => item.url !== null,
  );

  if (!links.length) {
    return null;
  }

  return (
    <div className="mt-6">

      <h3 className="footer-heading mb-3 text-sm font-semibold">

        {heading}

      </h3>

      <div className="flex flex-wrap gap-2.5">

        {links.map((item) => {
          const Icon = item.icon;

          return (
            <a
              key={item.label}
              href={item.url ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              className="footer-social-link"
            >

              <Icon
                size={17}
                aria-hidden="true"
              />

            </a>
          );
        })}

      </div>

    </div>
  );
}