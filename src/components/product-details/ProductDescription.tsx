import "server-only";

// ==========================================
// Component Props
// ==========================================

interface ProductDescriptionProps {
  html: string;

  fallbackHtml?: string;

  isPasswordProtected?: boolean;
}

// ==========================================
// Product Description
// ==========================================

export default function ProductDescription({
  html,

  fallbackHtml,

  isPasswordProtected = false,
}: ProductDescriptionProps) {
  if (isPasswordProtected) {
    return (
      <p className="text-sm leading-7 text-muted">

        This product description is
        protected and is not publicly
        available.

      </p>
    );
  }

  const content =
    html.trim() ||
    fallbackHtml?.trim() ||
    "";

  if (!content) {
    return (
      <p className="text-sm leading-7 text-muted">

        A detailed description is
        currently unavailable for
        this product.

      </p>
    );
  }

  return (
    <div
      className="product-rich-description"

      dangerouslySetInnerHTML={{
        __html: content,
      }}
    />
  );
}