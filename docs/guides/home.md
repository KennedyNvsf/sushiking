# Home page

`/` (ticket #4), from Figma Home / Desktop 35:401 and Home / Mobile 24:149. Static: the build
prerenders it (`○`), and all content is in the HTML with JavaScript off.

```
src/app/(site)/page.tsx              sections in handoff §6 order
src/features/home/sections/*.tsx     one file per section (all Server Components)
src/features/home/today*.ts(x)       the hero's "Hoje" line (Lisbon time)
src/features/home/illustrations/     phone mock-up and QR pattern (decorative)
src/components/site/price-card.tsx   Price card 23:32 (also for /precos)
src/content/home.ts                  every Home string; prices.ts and restaurant.ts for shared facts
public/images/home/                  photos and the Takeaway illustration (see images.md)
```

## Sections

| Section       | Figma           | Notes                                                                                                                                                                                 |
| ------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero          | 35:402 / 24:150 | Black band (photo shot on black), header transparent over it (`data-nav-hero`). Rail: lunch and dinner prices from `content/prices.ts`; "Hoje" from the clock. Ring-draw intro is #18 |
| Preços        | 35:427 / 24:172 | `PriceCard` ×2; prices appear at once (Figma: "no reveal delay")                                                                                                                      |
| Feito na hora | 35:455 / 41:598 | Static split at `--split` (56 % / 50 %); #18 scrubs the same variable                                                                                                                 |
| O cardápio    | 36:414 / 41:608 | Index links to `/cardapio#<slug>`; one booklet page of example dishes (`example()`); open booklet only at 1440                                                                        |
| O salão       | 70:2            | From 1024 px; no mobile version (decisions log 11 Dec); static still, the walk is #18 (GSAP, ADR-007)                                                                                 |
| Reservar      | 37:418 / 24:203 | Booking rules + "Reservar mesa"; the live picker replaces the panel in #10                                                                                                            |
| Peça na mesa  | 37:443 / 41:666 | Steps (02 active as drawn); `PhoneMock` scene on desktop, phone alone below 1440 (82 % on phones)                                                                                     |
| Takeaway      | 37:522 / 24:266 | Illustration composed from its 8 Figma parts at their insets; delivery rows link once URLs exist                                                                                      |
| Horário       | 37:535 / 24:279 | Divider rows, directions (Google Maps) and phone links; map panel pending, entrance photo on phones                                                                                   |

## How the responsive layout works

Figma draws 390 and 1440 only. From **1024 px (`lg:`)** every section uses the desktop
two-column composition, with the columns in Figma's proportions (`lg:grid-cols-[560fr_624fr]` and
so on, taken from the 1440 frame) and photos sized by aspect ratio, so the layout narrows without
changing. Content sits in the design's **1280 px column (`max-w-320`), centred** on wider screens;
the header and footer use the same column. Below 1024 sections stack like the mobile frame.

A few compositions only fit at full size and switch at the **`wide:` breakpoint (1440 px)**,
defined in `globals.css`: the open menu booklet (below it, the dish page alone), the full Peça na
mesa scene with table tent and toast (below it, the phone alone), and the two price cards side by
side. Vertical padding reaches the Figma values at 1440 (`wide:py-*`). Tech-debt #27 asks design
for 768/1024 frames.

## Reveals (motion-spec §3)

`src/features/home/reveal/`: CSS does the animating; one small client component decides when.

| Section  | Reveal                                                                                         | Trigger                               |
| -------- | ---------------------------------------------------------------------------------------------- | ------------------------------------- |
| Hero     | Photo fades up from black, headline rises word by word (700 ms, 60 ms stagger), info rail last | On load, CSS only (`data-hero-intro`) |
| Preços   | Photo unveils bottom to top (`clip-path`, 900 ms); text and prices shown at once               | In view                               |
| Reservar | Gold ring draws (700 ms), heading rises word by word, panel fades up 8 px (240 ms)             | In view                               |
| Horário  | Heading rises word by word                                                                     | In view                               |

How it fits together:

- **`RiseText`** (server) splits a heading into words, each in a clip mask (`.rise-mask`) with its
  stagger index as `--i`. Text rises out of the mask instead of fading, so it is never
  half-transparent (no contrast failures mid-animation).
- **`RevealObserver`** (client, rendered once on the page) marks every `[data-reveal]` section
  `data-revealed` the first time it enters the viewport, and sets `html[data-reveal-ready]`.
  Sections already on screen when it mounts are marked first, so nothing visible is hidden and
  replayed.
- **`reveal.css`** hides content only under `html[data-reveal-ready]` and
  `prefers-reduced-motion: no-preference`. Without JavaScript, or if the script fails, or with
  reduced motion, everything is simply shown (spec §8). A focused control inside a section that
  has not revealed yet is shown anyway (`:focus-within`).
- **`RevealRing`** is the section ring as inline SVG (`pathLength="1"`), so its stroke can draw.

To reveal another section: add `data-reveal` to it, then `RiseText` for a heading,
`reveal-unveil` for a photo, `reveal-fade` for a panel. Keep reveals `once` and only on
`transform`, `opacity` and `clip-path`.

## Scroll-driven motion (ticket #18, motion-spec §3–§4c, storyboards 40:489 and 57:569)

| Section             | What scroll does                                                                                                                                          | Where                                                       | Without motion (reduced, no JS, server HTML)                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------ |
| Hero                | Once per session: the emblem's ring draws, the emblem flies into the header logo (≤ 1.4 s, any scroll/key/tap skips)                                      | `hero-intro.tsx`                                            | Not shown                                                                |
| Feito na hora       | Desktop: pins ~1.2 screens, the wipe moves Cru → Braseado and back, the rail fills. Phones: same wipe while the photo crosses the screen                  | `sections/feito-na-hora.tsx`                                | The drawn split; reduced motion shows raw and seared side by side        |
| O cardápio          | Desktop: pins ~9 screens; the cover opens and each page turns in 3D (rotateY around the spine), the index follows and jumps, ← → turn pages               | `cardapio/booklet.tsx`, `sections/cardapio.tsx`             | Open spread, index as tabs, 200 ms crossfade                             |
| O cardápio (< 1024) | Swipe carousel with scroll-snap, sticky chips follow the page                                                                                             | `cardapio/carousel.tsx`                                     | Same (no motion needed)                                                  |
| O salão             | Desktop: GSAP pins O salão + Reservar ~4.2 screens: 156-frame canvas walk → panel grows to the wall → vector lockup → emblem flies into the Reservar ring | `src/features/salao/` (GSAP only here, ADR-007)             | Static section (frame 001); never downloaded on phones or with Save-Data |
| Peça na mesa        | Desktop: pins ~3.5 screens, scroll advances 01–04, the phone swaps screens                                                                                | `sections/peca-na-mesa.tsx`, `illustrations/phone-mock.tsx` | Rows are buttons that switch the phone; 02 by default                    |
| Takeaway            | 7 s CSS loop: scooter rides in, hands over the bag, rides off; paused off screen                                                                          | `takeaway/delivery-loop.*`                                  | The drawn handover frame                                                 |

How it fits together:

- **`Pinned`** (`motion/pinned.tsx`) is the Motion-based sticky track: `viewports` screens tall, it
  hands its children the scroll progress (0 → 1). It only pins when `enabled`; sections pass
  `useMedia(DESKTOP_MOTION)`, which is false on the server, so the prerendered HTML is always the
  plain layout and the page stays static (`○ /`).
- **Scrubbed, not timed.** Progress maps to positions with `segment()` and the spec's
  `--ease-in-out` (`motion/ease.ts`), so scrolling back plays everything in reverse.
- **O salão uses GSAP** (ScrollTrigger pin, scrub, `invalidateOnRefresh`); everything else uses
  Motion and CSS. `SalaoSequenceLoader` imports it with `next/dynamic` only at ≥ 1024 px with motion
  allowed, so phones never download GSAP or the 4.2 MB of frames. The sequence pins the wrapper
  `#home-salao-reservar` so the emblem can land on Reservar's real ring
  (`#home-reservar-ring`, re-measured on every refresh). While it runs, Reservar's reveal is held
  (`data-reveal-hold`) and the sequence reveals it at 82 %.
- Only `transform`, `opacity` and `clip-path` animate (plus the 2 px blur the spec asks for at the
  wall). GSAP-animated elements must not carry Tailwind `translate-*` / `scale-*` classes: those
  set the separate CSS `translate`/`scale` properties, which GSAP's `transform` does not replace.

To tune a section: change its `viewports` (scroll length) or the progress ranges in its `Stage`.

## The "Hoje" line

`todayStatus(minutes, variant)` (pure, tested) turns minutes since midnight in Europe/Lisbon into
"Aberto · 19:00 – 23:00" (desktop) or "Aberto até 23:00" (phones), "Abre às 19:00" between
services, "Abre amanhã às 12:00" after closing. `TodayStatus` reads the clock through
`useSyncExternalStore`: the server snapshot is `null`, so the static HTML carries both services'
hours and the browser swaps in the live line. Closing days aren't known yet, so they're ignored.

## Prices

All prices are Jost Regular with tabular numbers (CLAUDE.md), including the hero rail, where Figma
uses Medium. `text-price-m` / `text-price-s` (`globals.css`) exist because the token text styles use
the CSS `font` shorthand, which silently overrides a separate weight or `tabular-nums` class.

## Changing content

Strings live in `src/content/home.ts`. Example values are wrapped in `example()` (dishes, phone,
closing days) and `pnpm check:release` lists them until the client's real content replaces them.
