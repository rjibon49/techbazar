import Badge from "@/components/ui/Badge";

import {
  getDiscountPercentage,
} from "@/lib/product/pricing";

import type {
  WooProduct,
} from "@/types/woocommerce";

interface ProductDiscountProps {
  product: WooProduct;

  className?: string;
}

export default function ProductDiscount({
  product,

  className,
}: ProductDiscountProps) {
  if (!product.on_sale) {
    return null;
  }

  const discount =
    getDiscountPercentage(product);

  return (
    <Badge
      variant="sale"
      className={className}
    >
      {discount > 0
        ? `-${discount}%`
        : "SALE"}
    </Badge>
  );
}