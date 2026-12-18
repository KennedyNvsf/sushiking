# Image register

Every image committed to the repository is listed here **in the same commit that adds it**
(CLAUDE.md, Content and assets). Sources are in Kennedy's `sushimood/` folder (handoff §9).
Photos go through `next/image` as AVIF/WebP; the hero is at most 250 KB.

The repository is public: no client-private material and no images of identifiable guests
without consent.

| File                           | Used on                                             | Source                                             | Licence / permission        | Alt text (pt-PT)                                              | Status |
| ------------------------------ | --------------------------------------------------- | -------------------------------------------------- | --------------------------- | ------------------------------------------------------------- | ------ |
| `public/ui/spinner.svg`        | Button loading state (all variants), via `MaskIcon` | Figma 22:35 (Spinner, node 22:12), exported 15 Dec | NortBrand design (own work) | none: decorative, `aria-hidden`; the button sets `aria-busy`  | final  |
| `public/ui/arrow-outbound.svg` | Text link outbound arrow                            | Figma 90:7 (Arrow, node 90:5), exported 15 Dec     | NortBrand design (own work) | none: decorative; new-tab links add "(abre noutro separador)" | final  |
| `public/ui/status-ring.svg`    | Toast status ring (success, info, error)            | Figma 23:72 (Ellipse, node 23:63), exported 15 Dec | NortBrand design (own work) | none: decorative; the toast text carries the message          | final  |

Status values: **final**, **provisional** (to be replaced by client material), **placeholder**
(design gap, see `docs/tech-debt.md`).
