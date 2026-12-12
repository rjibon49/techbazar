import { notFound } from "next/navigation";
import CartSessionRecovery from "@/components/cart/CartSessionRecovery";

export const metadata = { title: "Recover Browser Cart", robots: { index: false, follow: false } };

export default function CartRecoveryPage() {
  if (process.env.NODE_ENV !== "development" || process.env.TECHBAZAR_GUEST_CONTEXT_ENABLED !== "true") notFound();
  return <CartSessionRecovery />;
}
