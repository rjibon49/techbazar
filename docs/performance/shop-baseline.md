# Shop performance baseline

Measure production-mode builds and deployed traffic separately. No measured results supplied. Record commit, device, environment and network conditions.

Targets: LCP ≤2.5 s, field INP ≤200 ms, CLS ≤0.1, Lighthouse performance ≥90, accessibility/SEO ≥95. TBT is a lab metric, not INP.

| Route | Device | LCP | CLS | TBT | Score |
|---|---|---|---|---|---|
| `/shop` | Mobile / desktop | — | — | — | — |
| Category archive | Mobile / desktop | — | — | — | — |
| Brand archive | Mobile / desktop | — | — | — | — |
| Filtered shop | Mobile / desktop | — | — | — | — |

Record cold/warm response, upstream requests, RSC payload, filter interaction, server memory and cache cardinality. Request memoization does not eliminate duplicate component rendering or serialized payloads. See [architecture](../architecture.md).
