import type {
  Metadata,
} from "next";

import AuthPageLayout from
  "@/components/auth/AuthPageLayout";

import CustomerAuthForm from
  "@/components/auth/CustomerAuthForm";

export const metadata: Metadata = {
  title: "Create Account",

  robots: {
    index: false,
    follow: false,
  },
};

export default function RegisterPage() {
  return (
    <AuthPageLayout>

      <CustomerAuthForm mode="register" />

    </AuthPageLayout>
  );
}