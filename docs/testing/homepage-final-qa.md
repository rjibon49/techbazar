# Homepage QA

Record commit, environment, date, browser and observed results. Items below are verification requirements, not completed tests.

- [ ] All configured section types render in CMS order; unsupported/empty sections degrade gracefully.
- [ ] Hero desktop/mobile images, autoplay, controls, swipe, pause and reduced motion work.
- [ ] Promotional section type is `banners`; placement, schedule, links and responsive layout match CMS.
- [ ] Category and brand fallback imagery, counts, links and configured order are correct; native brand/WoodMart compatibility verified.
- [ ] Product collections respect item limits, selected order, visibility and duplicate rules.
- [ ] Independent loading and aggregate fallback work; keyboard focus and header/footer remain functional.
- [ ] Webhook invalidation refreshes homepage data; record cold/warm and Lighthouse results in [baseline](../performance/homepage-baseline.md).
