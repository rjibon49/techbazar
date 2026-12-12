import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { env } from "@/config/env";
import Container from "@/components/layout/Container";
import AccountCartLab from "@/components/cart/AccountCartLab";

export const metadata: Metadata = {
  title: "Account Cart Development Test",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function AccountCartLabPage() {
  if (process.env.TECHBAZAR_UNIFIED_NATIVE_ENABLED === "true" || process.env.NODE_ENV !== "development" || env.APP_ENV !== "development" || process.env.TECHBAZAR_CART_MIGRATION_ENABLED !== "true") notFound();
  return <Container className="py-8"><AccountCartLab /></Container>;
}
