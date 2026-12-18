# Image register

Every image committed to the repository is listed here **in the same commit that adds it**
(CLAUDE.md, Content and assets). Sources are in Kennedy's `sushimood/` folder (handoff §9).
Photos go through `next/image` as AVIF/WebP; the hero is at most 250 KB.

The repository is public: no client-private material and no images of identifiable guests
without consent.

| File                               | Used on                                                       | Source                                                              | Licence / permission                                                          | Alt text (pt-PT)                                              | Status      |
| ---------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------- | ----------- |
| `public/ui/spinner.svg`            | Button loading state (all variants), via `MaskIcon`           | Figma 22:35 (Spinner, node 22:12), exported 15 Dec                  | NortBrand design (own work)                                                   | none: decorative, `aria-hidden`; the button sets `aria-busy`  | final       |
| `public/ui/arrow-outbound.svg`     | Text link outbound arrow                                      | Figma 90:7 (Arrow, node 90:5), exported 15 Dec                      | NortBrand design (own work)                                                   | none: decorative; new-tab links add "(abre noutro separador)" | final       |
| `public/ui/status-ring.svg`        | Toast status ring (success, info, error)                      | Figma 23:72 (Ellipse, node 23:63), exported 15 Dec                  | NortBrand design (own work)                                                   | none: decorative; the toast text carries the message          | final       |
| `public/brand/logo.svg`            | Header logo (48 px desktop, 40 px phones) and the mobile menu | Figma Nav / Desktop 89:177 (= Nav / Mobile 89:195), exported 15 Dec | Concept rebuild of the Sushi King logo by NortBrand; client originals pending | none: the logo link is labelled "Sushi King, página inicial"  | provisional |
| `public/brand/lockup-emblem.svg`   | Footer lockup (emblem)                                        | Figma 37:559, exported 15 Dec                                       | Concept rebuild, as above                                                     | none: the lockup link carries the label                       | provisional |
| `public/brand/lockup-wordmark.svg` | Footer lockup (SUSHIKING wordmark)                            | Figma 37:561, exported 15 Dec                                       | Concept rebuild, as above                                                     | none                                                          | provisional |
| `public/brand/lockup-asiafood.svg` | Footer lockup (ASIA FOOD)                                     | Figma 37:563, exported 15 Dec                                       | Concept rebuild, as above                                                     | none                                                          | provisional |

Status values: **final**, **provisional** (to be replaced by client material), **placeholder**
(design gap, see `docs/tech-debt.md`).
