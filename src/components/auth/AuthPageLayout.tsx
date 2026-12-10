import type {
  ReactNode,
} from "react";

import Container from
  "@/components/layout/Container";

interface AuthPageLayoutProps {
  children: ReactNode;
}

export default function AuthPageLayout({
  children,
}: AuthPageLayoutProps) {
  return (
    <Container className="py-8 md:py-14">

      <div className="mx-auto w-full max-w-[480px]">

        {children}

      </div>

    </Container>
  );
}