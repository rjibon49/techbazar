import "server-only";

import ProductGrid from "@/components/product/ProductGrid";
import { getProductRecommendations } from "@/lib/product-details/recommendations";
import type { WooProduct } from "@/types/woocommerce";

export default async function ProductRecommendations({
  product,
}: {
  product: WooProduct;
}) {
  const recommendations = await getProductRecommendations(product);

  const sections = [
    { id: "product-upsells", title: "You May Also Like", products: recommendations.upsells },
    { id: "product-cross-sells", title: "Complete Your Purchase", products: recommendations.crossSells },
    { id: "related-products", title: "Related Products", products: recommendations.related },
  ].filter((section) => section.products.length > 0);

  if (sections.length === 0) return null;

  return (
    <div className="mt-8 space-y-8 md:mt-12 md:space-y-12">
      {sections.map((section) => (
        <section key={section.id} aria-labelledby={section.id}>
          <h2 id={section.id} className="mb-4 text-xl font-bold tracking-tight text-foreground md:mb-5 md:text-2xl">
            {section.title}
          </h2>
          <ProductGrid products={section.products} />
        </section>
      ))}
    </div>
  );
}
