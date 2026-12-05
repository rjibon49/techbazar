import Link from "next/link";

import type {
  ProductInformationRow,

  ProductInformationCategory,
} from "@/lib/product-details/information-types";

interface ProductAdditionalInfoProps {
  information:
    ProductInformationRow[];

  categories:
    ProductInformationCategory[];
}

export default function ProductAdditionalInfo({
  information,

  categories,
}: ProductAdditionalInfoProps) {
  const hasInformation =
    information.length > 0 ||
    categories.length > 0;

  if (!hasInformation) {
    return (
      <p className="text-sm leading-7 text-muted">

        Additional product information
        is currently unavailable.

      </p>
    );
  }

  return (
    <section
      aria-label="Additional product information"

      className="product-additional-information"
    >

      <h2 className="product-information-heading">

        Additional Information

      </h2>

      <div className="product-information-table-wrapper">

        <table className="product-information-table">

          <tbody>

            {information.map(
              (item) => (

                <tr key={item.key}>

                  <th scope="row">

                    {item.label}

                  </th>

                  <td>

                    {item.value}

                  </td>

                </tr>

              ),
            )}

            {categories.length > 0 && (

              <tr>

                <th scope="row">

                  Categories

                </th>

                <td>

                  <div className="product-information-categories">

                    {categories.map(
                      (category) => (

                        category.href ? (

                          <Link
                            key={category.id}

                            href={category.href}

                            prefetch={false}

                            className="product-information-category"
                          >

                            {category.name}

                          </Link>

                        ) : (

                          <span
                            key={category.id}

                            className="product-information-category"
                          >

                            {category.name}

                          </span>

                        )

                      ),
                    )}

                  </div>

                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

    </section>
  );
}