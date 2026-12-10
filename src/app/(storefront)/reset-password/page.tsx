import type {
  Metadata,
} from "next";

import AuthPageLayout from
  "@/components/auth/AuthPageLayout";

import CustomerAuthForm from
  "@/components/auth/CustomerAuthForm";

export const metadata: Metadata = {
  title: "Reset Password",

  robots: {
    index: false,
    follow: false,
  },
};

export default function ResetPasswordPage() {
  return (
    <AuthPageLayout>

      <CustomerAuthForm mode="reset" />

    </AuthPageLayout>
  );
}