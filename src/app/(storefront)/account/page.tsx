import type {
  Metadata,
} from "next";

import Container from
  "@/components/layout/Container";

import CustomerAccountPanel from
  "@/components/auth/CustomerAccountPanel";

export const metadata: Metadata = {
  title: "My Account",

  robots: {
    index: false,
    follow: false,
  },
};

export default function AccountPage() {
  return (
    <Container className="py-8 md:py-14">

      <div className="mx-auto max-w-3xl">

        <CustomerAccountPanel />

      </div>

    </Container>
  );
}