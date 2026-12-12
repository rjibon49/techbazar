import { notFound } from "next/navigation";
import { env } from "@/config/env";
import NativeCartOperations from "@/components/cart/NativeCartOperations";

export const metadata = { title: "Native Cart Operations", robots: { index: false, follow: false } };

export default function NativeCartOperationsPage() {
  if (process.env.TECHBAZAR_UNIFIED_NATIVE_ENABLED === "true" || process.env.NODE_ENV !== "development" || env.APP_ENV !== "development" || process.env.TECHBAZAR_NATIVE_OPERATIONS_ENABLED !== "true") notFound();
  return <main className="mx-auto max-w-4xl p-4 md:p-8"><NativeCartOperations/></main>;
}
