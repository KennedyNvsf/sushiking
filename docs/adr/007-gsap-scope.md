# ADR-007: GSAP only for the desktop O salão sequence

- **Status:** Accepted, 12 Dec 2026 (decisions log 11 Dec; motion-spec v0.7 §4b)

## Context

Motion everywhere uses Motion (`motion/react`) and CSS. The O salão walk on desktop is a
scroll-scrubbed canvas image sequence that ends on the logo wall and hands the emblem to the
Reservar ring; this is what GSAP ScrollTrigger is built for.

## Decision

- **GSAP + ScrollTrigger** only for the O salão sequence on **desktop (≥ 1024 px)**, loaded with a
  dynamic import so it is never downloaded on mobile.
- The **koi pond** is a plain `requestAnimationFrame` loop, no library.
- No Lenis, no WebGL. Mobile has no O salão section.

## Consequences

- Ticket #18 must prove GSAP is absent from mobile bundles and that reduced motion shows the
  static version.
- Any other GSAP use needs a new ADR.
