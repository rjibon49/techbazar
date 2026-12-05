import Container from
  "@/components/layout/Container";

// ==========================================
// Product Gallery Skeleton
// ==========================================

function ProductGallerySkeleton() {
  return (
    <div
      aria-hidden="true"
      className="min-w-0 space-y-4 motion-safe:animate-pulse"
    >

      {/* Main Image Skeleton */}

      <div className="product-details-primary-image bg-slate-100" />

      {/* Gallery Hint Skeleton */}

      <div className="mx-auto h-3 w-44 max-w-full rounded bg-slate-200" />

      {/* Thumbnail Skeletons */}

      <div className="flex gap-2 overflow-hidden">

        {Array.from(
          { length: 5 },
          (_, index) => (
            <div
              key={index}
              className="product-gallery-thumbnail shrink-0 bg-slate-100"
            />
          ),
        )}

      </div>

    </div>
  );
}

// ==========================================
// Product Summary Skeleton
// ==========================================

function ProductSummarySkeleton() {
  return (
    <div
      aria-hidden="true"
      className="min-w-0 space-y-5 motion-safe:animate-pulse"
    >

      {/* Product Title */}

      <div className="space-y-2">

        <div className="h-8 w-full rounded bg-slate-200" />

        <div className="h-6 w-2/3 rounded bg-slate-200" />

      </div>

      {/* Product Rating */}

      <div className="h-4 w-36 rounded bg-slate-100" />

      {/* Product Price */}

      <div className="h-8 w-32 rounded bg-slate-200" />

      {/* Product Stock */}

      <div className="h-4 w-24 rounded bg-slate-100" />

      {/* Short Description */}

      <div className="space-y-3">

        <div className="h-4 w-full rounded bg-slate-100" />

        <div className="h-4 w-full rounded bg-slate-100" />

        <div className="h-4 w-3/4 rounded bg-slate-100" />

      </div>

      {/* Product Metadata */}

      <div className="space-y-3 border-y border-border py-4">

        <div className="h-4 w-40 max-w-full rounded bg-slate-100" />

        <div className="h-4 w-48 max-w-full rounded bg-slate-100" />

      </div>

      {/* Quantity and Subtotal */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="h-11 w-32 rounded-md bg-slate-100" />

        <div className="h-8 w-28 rounded bg-slate-200" />

      </div>

      {/* Add to Cart */}

      <div className="h-12 rounded-md bg-slate-200" />

      {/* Add to Wishlist */}

      <div className="h-12 rounded-md bg-slate-100" />

    </div>
  );
}

// ==========================================
// Product Information Tabs Skeleton
// ==========================================

function ProductInformationSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="product-information-section motion-safe:animate-pulse"
    >

      {/* ==================================
          Information Tab Navigation
      ================================== */}

      <div className="product-information-tablist">

        {/* Description Tab */}

        <div className="flex min-h-[50px] shrink-0 items-center md:min-h-[58px]">

          <div className="h-4 w-24 rounded bg-slate-200" />

        </div>

        {/* Specifications Tab */}

        <div className="flex min-h-[50px] shrink-0 items-center md:min-h-[58px]">

          <div className="h-4 w-28 rounded bg-slate-200" />

        </div>

        {/* Additional Information Tab */}

        <div className="flex min-h-[50px] shrink-0 items-center md:min-h-[58px]">

          <div className="h-4 w-40 rounded bg-slate-200" />

        </div>

      </div>

      {/* ==================================
          Information Content
      ================================== */}

      <div className="product-information-panel space-y-5">

        {/* Description Heading */}

        <div className="h-6 w-52 max-w-full rounded bg-slate-200" />

        {/* Description Paragraph */}

        <div className="space-y-3">

          <div className="h-4 w-full rounded bg-slate-100" />

          <div className="h-4 w-full rounded bg-slate-100" />

          <div className="h-4 w-3/4 rounded bg-slate-100" />

          <div className="h-4 w-5/6 rounded bg-slate-100" />

        </div>

        {/* Secondary Heading */}

        <div className="h-5 w-40 max-w-full rounded bg-slate-200" />

        {/* Additional Description Content */}

        <div className="space-y-3">

          <div className="h-4 w-full rounded bg-slate-100" />

          <div className="h-4 w-5/6 rounded bg-slate-100" />

          <div className="h-4 w-2/3 rounded bg-slate-100" />

        </div>

      </div>

    </div>
  );
}

// ==========================================
// Product Details Loading
// ==========================================

export default function ProductDetailsLoading() {
  return (
    <div
      role="status"
      aria-label="Loading product details"
      aria-busy="true"
      className="product-details-page"
    >

      <Container className="py-6 md:py-8">

        {/* Accessible Loading Message */}

        <span className="sr-only">

          Loading product details. Please wait.

        </span>

        {/* Breadcrumb Skeleton */}

        <div
          aria-hidden="true"
          className="mb-6 h-4 w-64 max-w-full rounded bg-slate-200 motion-safe:animate-pulse"
        />

        {/* ==================================
            Main Product Grid
        ================================== */}

        <div className="product-details-grid">

          <ProductGallerySkeleton />

          <ProductSummarySkeleton />

        </div>

        {/* ==================================
            Phase 9.5
            Product Information Tabs Skeleton
        ================================== */}

        <ProductInformationSkeleton />

      </Container>

    </div>
  );
}