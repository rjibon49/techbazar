# Homepage performance baseline

Environment: Next.js production build, `/`, Chrome Lighthouse. Record date, browser version, commit, device and network profile. No measurements supplied.

| Metric | Mobile | Desktop | Target |
|---|---|---|---|
| Lighthouse performance | — | — | ≥90 |
| LCP | — | — | ≤2.5 s |
| FCP | — | — | ≤1.8 s |
| CLS | — | — | ≤0.1 |
| TBT | — | — | ≤200 ms |
| Speed Index | — | — | ≤3.4 s |
| Field INP | — | — | ≤200 ms |

Record transfer size (document, JS, images), request count, duplicate requests and LCP element. Measure cold/warm caches and production CDN separately. TBT is a lab metric, not field INP. Image budgets are in [Phase 7.7](../phases/07-07-homepage-performance-optimization.md).
