import type {
  Metadata,
} from "next";

import AuthPageLayout from
  "@/components/auth/AuthPageLayout";

import CustomerAuthForm from
  "@/components/auth/CustomerAuthForm";

export const metadata: Metadata = {
  title: "Verify Email",

  robots: {
    index: false,
    follow: false,
  },
};

export default function VerifyEmailPage() {
  return (
    <AuthPageLayout>

      <CustomerAuthForm mode="verify" />

    </AuthPageLayout>
  );
}