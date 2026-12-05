import NavigationLink from
  "@/components/layout/navigation/NavigationLink";

import {
  prepareNavigationItems,
} from "@/lib/navigation/menu-utils";

import type {
  NavigationItem,
} from "@/types/wordpress";

interface FooterLinksProps {
  heading: string;

  items: NavigationItem[];
}

function FooterLinkList({
  items,

  depth = 1,
}: {
  items: NavigationItem[];

  depth?: number;
}) {
  if (
    !items.length ||
    depth > 5
  ) {
    return null;
  }

  return (
    <ul className="space-y-2.5">

      {items.map((item) => (

        <li key={item.id}>

          <NavigationLink
            item={item}
            className="footer-link block text-sm leading-6"
          />

          {item.children.length > 0 && (
            <div className="ml-3 mt-2 border-l border-current/15 pl-3">

              <FooterLinkList
                items={item.children}
                depth={depth + 1}
              />

            </div>
          )}

        </li>

      ))}

    </ul>
  );
}

export default function FooterLinks({
  heading,

  items,
}: FooterLinksProps) {
  const navigation =
    prepareNavigationItems(items);

  if (!navigation.length) {
    return null;
  }

  return (
    <nav
      aria-label={
        heading || "Footer navigation"
      }
      className="min-w-0"
    >

      {heading && (
        <h2 className="footer-heading mb-5 text-base font-semibold">

          {heading}

        </h2>
      )}

      <FooterLinkList
        items={navigation}
      />

    </nav>
  );
}