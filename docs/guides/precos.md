# Preços page

`/precos` (ticket #5), from Figma Preços / Desktop `118:718` and Mobile `118:851`. Static: the build
prerenders it (`○ /precos`).

```
src/app/(site)/precos/page.tsx          metadata + the two sections
src/features/precos/precos-intro.tsx    "Um preço, à vontade.": prices, actions, video
src/features/precos/rodizio-video.tsx   the muted video with its pause control (client)
src/features/precos/como-funciona.tsx   "Tudo à vontade, menos as bebidas.": copy left, rules right
src/content/precos.ts                   every string on the page
public/images/precos/                   video and poster (docs/guides/images.md)
```

## One source of truth for prices

The page never writes a price or an hour. Lunch, dinner and children's prices come from
`src/content/prices.ts` (cents, formatted with `formatPrice`) and the hours from
`src/content/restaurant.ts`; Home reads the same files. To change a price, change it there.

Prices are Jost Regular with tabular numbers (CLAUDE.md). The page sizes (56 px, 40 px on phones)
have no Regular token, so `text-price-lead` and `text-mobile-price-lead` are defined in
`src/app/globals.css` (tech-debt #28 asks design to add price styles to the tokens).

## The video

`preco-from-26s.mp4` from `sushimood/`, re-encoded for the web: H.264, 720 × 1280, **no audio
track** (so it can never play with sound), `faststart`, 3.6 MB.

- It **plays only on screen**, muted, looping, with motion allowed and without Save-Data
  (`IntersectionObserver`; it pauses when it scrolls away).
- **Reduced motion or Save-Data:** the source is never added, the poster shows, there is no button.
- **Pause control** (WCAG 2.2.2, moving content over 5 s): a 44 px button with a stable name
  ("Pausar o vídeo") and `aria-pressed`. Figma does not draw it (tech-debt #36).
- The server HTML renders the poster; the browser decides whether to play
  (`useSyncExternalStore`, server snapshot "still").

## Motion

The site-wide reveals (`src/components/reveal/`, see `docs/guides/home.md`): the intro copy slides
in from the left with the prices and actions staggered, the video from the right; in Como funciona
the copy comes from the left and the rules rise in a stagger (no photo since #40). Reduced motion shows
everything in place. `RevealObserver` and `reveal.css` now live in the site layout, so every page
can use `data-reveal`, and the observer re-scans on each route change.

## Phones

The same content stacks (Figma 118:851): prices without the hours, a full-width "Reservar mesa",
the video (342 × 420 on phones, 4:3 on tablets), then the Como funciona copy and its rules.
