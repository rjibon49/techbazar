import type {
  ProductInformationRow,
} from "@/lib/product-details/information-types";

interface ProductSpecificationsProps {
  specifications:
    ProductInformationRow[];
}

export default function ProductSpecifications({
  specifications,
}: ProductSpecificationsProps) {
  if (!specifications.length) {
    return (
      <p className="text-sm leading-7 text-muted">

        Technical specifications are
        currently unavailable for
        this product.

      </p>
    );
  }

  return (
    <section
      aria-label="Technical specifications"

      className="product-specifications"
    >

      <h2 className="product-information-heading">

        Technical Specifications

      </h2>

      <div className="product-information-table-wrapper">

        <table className="product-information-table">

          <tbody>

            {specifications.map(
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

          </tbody>

        </table>

      </div>

    </section>
  );
}