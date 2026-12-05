import { Suspense } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";

import { env } from "@/config/env";

import { getProducts } from "@/lib/woocommerce/products";

import { getCategories } from "@/lib/woocommerce/categories";

import { formatWooPrice } from "@/lib/woocommerce/price";

async function WooCommerceTestContent() {
  if (env.APP_ENV !== "development") {
    notFound();
  }

  const [products, categories] = await Promise.all([
    getProducts({
      perPage: 12,
    }),

    getCategories({
      perPage: 20,
      parent: 0,
    }),
  ]);

  const wordpressHost = new URL(
    env.WORDPRESS_URL,
  ).hostname;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10">

        <div className="mb-8 rounded-2xl border border-green-200 bg-green-50 p-6">
          <h1 className="text-2xl font-bold text-green-900">
            WooCommerce Connected
          </h1>

          <p className="mt-2 text-green-700">
            Real product data received from the
            TechBazar WooCommerce backend.
          </p>
        </div>

        <div className="mb-10 grid gap-4 sm:grid-cols-3">

          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">
              Total Products
            </p>

            <p className="mt-2 text-3xl font-bold">
              {products.total ?? "N/A"}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">
              Parent Categories Fetched
            </p>

            <p className="mt-2 text-3xl font-bold">
              {categories.items.length}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">
              API Status
            </p>

            <p className="mt-2 text-2xl font-bold text-green-600">
              Connected
            </p>
          </div>

        </div>

        <section className="mb-10">

          <h2 className="mb-4 text-xl font-bold">
            Product Categories
          </h2>

          <div className="flex flex-wrap gap-3">

            {categories.items.map((category) => (
              <div
                key={category.id}
                className="rounded-lg border bg-white px-4 py-3"
              >
                <p className="font-medium">
                  {category.name}
                </p>

                <p className="text-xs text-slate-500">
                  {category.count} products
                </p>
              </div>
            ))}

          </div>

        </section>

        <section>

          <h2 className="mb-5 text-xl font-bold">
            Latest Products
          </h2>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">

            {products.items.map((product, index) => {
              const image = product.images[0];

              const imageUrl = image
                ? new URL(image.src)
                : null;

              const allowedCdnHosts = [
                "i0.wp.com",
                "i1.wp.com",
                "i2.wp.com",
                ];

                const allowedImage =
                imageUrl?.protocol === "https:" &&
                (
                    (
                    imageUrl.hostname === wordpressHost &&
                    imageUrl.pathname.startsWith(
                        "/wp-content/uploads/",
                    )
                    ) ||
                    (
                    allowedCdnHosts.includes(imageUrl.hostname) &&
                    imageUrl.pathname.startsWith(
                        `/${wordpressHost}/wp-content/uploads/`,
                    )
                    )
                );

              return (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >

                  <div className="relative aspect-square bg-white">

                    {image && allowedImage ? (
                      <Image
                        src={image.src}
                        alt={image.alt || product.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-contain p-4"
                        unoptimized={
                            imageUrl !== null &&
                            allowedCdnHosts.includes(imageUrl.hostname)
                        }
                        loading={index < 4 ? "eager" : "lazy"}
                        fetchPriority={index === 0 ? "high" : "auto"}
                        />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-slate-400">
                        No allowed image
                      </div>
                    )}

                    {product.on_sale && (
                      <span className="absolute top-3 left-3 rounded bg-red-600 px-2 py-1 text-xs text-white">
                        Sale
                      </span>
                    )}

                  </div>

                  <div className="border-t border-slate-100 p-4">

                    <h3 className="line-clamp-2 min-h-12 font-semibold">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-lg font-bold text-blue-700">
                      {formatWooPrice(product.prices)}
                    </p>

                    <p
                      className={
                        product.is_in_stock
                          ? "mt-2 text-xs text-green-600"
                          : "mt-2 text-xs text-red-600"
                      }
                    >
                      {product.is_in_stock
                        ? "In Stock"
                        : "Out of Stock"}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Product ID: {product.id}
                    </p>

                  </div>

                </article>
              );
            })}

          </div>

        </section>

      </div>
    </main>
  );
}

export default function WooCommerceTestPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center">
          Connecting to WooCommerce...
        </div>
      }
    >
      <WooCommerceTestContent />
    </Suspense>
  );
}