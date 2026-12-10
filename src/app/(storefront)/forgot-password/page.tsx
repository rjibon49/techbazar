import type {
  Metadata,
} from "next";

import AuthPageLayout from
  "@/components/auth/AuthPageLayout";

import CustomerAuthForm from
  "@/components/auth/CustomerAuthForm";

export const metadata: Metadata = {
  title: "Forgot Password",

  robots: {
    index: false,
    follow: false,
  },
};

export default function ForgotPasswordPage() {
  return (
    <AuthPageLayout>

      <CustomerAuthForm mode="forgot" />

    </AuthPageLayout>
  );
}