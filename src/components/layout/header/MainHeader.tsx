import Container from
  "@/components/layout/Container";

import HeaderLogo from "./HeaderLogo";

import HeaderSearch from "./HeaderSearch";

import HeaderActions from "./HeaderActions";

import type {
  SiteBranding,
} from "@/types/wordpress";

interface MainHeaderProps {
  branding: SiteBranding;
}

export default function MainHeader({
  branding,
}: MainHeaderProps) {
  return (
    <div className="hidden border-b border-border bg-surface lg:block">

      <Container>

        <div className="flex items-center justify-between gap-8 py-5">

          {/* Desktop Logo */}

          <div className="shrink-0">

            <HeaderLogo
              branding={branding}
            />

          </div>

          {/* Desktop Product Search */}

          <HeaderSearch
            enabled
            className="min-w-0 flex-1"
          />

          {/* Desktop Header Actions */}

          <div className="shrink-0">

            <HeaderActions />

          </div>

        </div>

      </Container>

    </div>
  );
}