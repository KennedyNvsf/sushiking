# Site shell: header, mobile menu, reserve bar, footer

The frame around every public page (ticket #3). It lives in `src/app/(site)/layout.tsx`, so
everything under `(site)` gets it and `/dev/ui` and future `/mesa` and `/staff` routes don't.

```
<div class="flex min-h-dvh flex-col">
  SkipLink        first tab stop → #conteudo
  SiteHeader      fixed; Nav / Desktop 89:190 (≥ 1024 px) or Nav / Mobile 89:202
  <main id="conteudo">   padded by --site-header-h
  SiteFooter      dark band, Home desktop 37:557
  ReserveBar      phones only, Reserve bar 23:73
</div>
```

Strings: `src/content/shell.ts`. Components: `src/components/site/`.

## How it behaves

| Part               | Behaviour                                                                                                                                                                                                                               |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header over a hero | If the page has `<section data-nav-hero data-section="dark">`, the header is transparent and takes the dark-band colours while the hero is under it.                                                                                    |
| Header elsewhere   | Solid: canvas + 1 px hairline (not drawn in Figma; tech-debt #17).                                                                                                                                                                      |
| Hide on scroll     | Slides up when scrolling down past 120 px, back on scroll up, and on any focus so keyboard users see where they are. With reduced motion it never moves.                                                                                |
| Active page        | `aria-current="page"` and a 1 px underline (Figma note on 89:190).                                                                                                                                                                      |
| Mobile menu        | "Menu" opens a full-screen Radix Dialog: focus trapped, Esc and "Fechar" close it, focus returns to the trigger. Slides up on the sheet curve (400 ms); reduced motion leaves only the fade. Layout not drawn in Figma (tech-debt #16). |
| Reserve bar        | Phones only; slides up once the hero is gone (immediately on pages without one), not on `/reservar`. `inert` while hidden. Static copy until live availability exists (#9, tech-debt #19).                                              |
| Footer             | Dark band. Links without a destination yet (Uber Eats, Bolt Food, Privacidade) render as text (tech-debt #20). 44 px tap targets on phones.                                                                                             |

`useScrollChrome()` (`src/components/site/use-scroll-chrome.ts`) is the one source for "over the
hero", "past the hero" and "hidden". The layout persists across client navigation, so the hero
reading is keyed by pathname and ignored once the route changes.

## Keeping focus visible under fixed layers

- `--site-header-h` (globals.css) is the solid header height; `html` gets
  `scroll-padding-top` equal to it, so focused elements and `#anchor` jumps land below the header.
- On phones `scroll-padding-bottom` is the reserve bar height, and an in-flow spacer after the
  footer lets the last links scroll above the bar.
- The e2e harness checks every focus stop is not covered by another layer.

## Building a page

```tsx
// A page with a dark hero (Home, #4):
<section data-nav-hero data-section="dark" className="-mt-(--site-header-h)">
  {' '}
  …{' '}
</section>
```

Pages without a hero need nothing: main is already padded below the header.

## Tests

- `e2e/pages.spec.ts` runs the page checks (axe, one H1, overflow, focus, reduced motion) on
  every route, now with the shell around it.
- `e2e/shell.spec.ts`: skip link first and moving focus to main; nav order by keyboard; menu focus
  trap, Esc and focus return; no slide with reduced motion; reserve bar link; header hide/show and
  never hiding with reduced motion.
- `src/components/site/nav-links.test.ts`: the active-page rule.
