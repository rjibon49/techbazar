# Shop and archive QA

Record actual observations; do not mark unexecuted tests as passed.

- [ ] Shop, nested category and brand archives display correct products, counts, metadata and breadcrumbs; invalid paths handled.
- [ ] Pagination, page sizes and all eight sort modes work; applied filters survive navigation and history.
- [ ] Price, brand, stock, sale and attribute filters work individually and together; dynamic facet counts and active chips are correct.
- [ ] Category/brand scope cannot be overridden; invalid parameters and unsupported taxonomy/terms are rejected or normalized.
- [ ] Mobile drawer supports apply, reset, close without commit, focus, scroll lock and viewport transitions.
- [ ] Normal and paginated canonicals, filtered/sorted noindex, empty collection and JSON-LD policies match [SEO rules](../seo/shop-archive-seo.md).
- [ ] Cold/warm cache, request count, responsiveness and production performance are recorded in [baseline](../performance/shop-baseline.md).
