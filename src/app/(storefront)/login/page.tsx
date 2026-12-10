import type {
  Metadata,
} from "next";

import AuthPageLayout from
  "@/components/auth/AuthPageLayout";

import CustomerAuthForm from
  "@/components/auth/CustomerAuthForm";

export const metadata: Metadata = {
  title: "Sign In",

  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <AuthPageLayout>

      <CustomerAuthForm mode="login" />

    </AuthPageLayout>
  );
}