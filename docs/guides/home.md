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

| Section                                               | Figma           | Notes                                                                                                                                                                                 |
| ----------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero                                                  | 35:402 / 24:150 | Black band (photo shot on black), header transparent over it (`data-nav-hero`). Rail: lunch and dinner prices from `content/prices.ts`; "Hoje" from the clock. Ring-draw intro is #18 |
| Preços                                                | 35:427 / 24:172 | `PriceCard` ×2; prices appear at once (Figma: "no reveal delay")                                                                                                                      |
| Feito na hora                                         | 35:455 / 41:598 | Static split at `--split` (56 % / 50 %); #18 scrubs the same variable                                                                                                                 |
| O cardápio                                            | 36:414 / 41:608 | Index links to `/cardapio#<slug>`; one booklet page of example dishes (`example()`); open booklet only at 1440                                                                        |
| O salão                                               | 70:2            | From 1024 px; no mobile version (decisions log 11 Dec); static still, the walk is #18 (GSAP, ADR-007)                                                                                 |
| Reservar                                              | 37:418 / 24:203 | Booking rules + "Reservar mesa"; the live picker replaces the panel in #10                                                                                                            |
| Peça na mesa (off the page since #59, QR scope later) | 37:443 / 41:666 | Steps (02 active as drawn); `PhoneMock` scene on desktop, phone alone below 1440 (82 % on phones)                                                                                     |
| Takeaway                                              | 37:522 / 24:266 | Illustration composed from its 8 Figma parts at their insets; delivery rows link once URLs exist                                                                                      |
| Horário                                               | 37:535 / 24:279 | Divider rows, directions (Google Maps) and phone links; map panel pending, entrance photo on phones                                                                                   |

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

## Motion (motion-spec §3–§4c, revised by the lead on 19 Dec)

| Section       | Motion                                                                                                                                                                                                                                                | Trigger         | Code                                                        |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------- |
| Hero          | Once per session the emblem's ring draws and the emblem flies into the header logo (≤ 1.4 s, skippable). On load: photo fades up, overline, lead, buttons and caption fade and rise in a stagger, the headline rises word by word, the info rail last | Load            | `hero-intro.tsx`, `reveal.css` (`hero-fade`)                |
| Preços        | Photo fades in; the right column slides in from the right, staggered                                                                                                                                                                                  | In view         | `reveal-fade-in`, `reveal-right`                            |
| Feito na hora | Pinned ~1.2 screens on desktop; the wipe travels left to right from Cru to Braseado, the rail fills. Phones scrub without a pin                                                                                                                       | Scroll          | `sections/feito-na-hora.tsx`                                |
| O cardápio    | The menu is open on 01; the index (or ← →) fades to another page, scrolling never does. The index slides in from the left, staggered, the menu from the right. Below 1024: carousel with chips                                                        | In view + click | `sections/cardapio.tsx`, `cardapio/`                        |
| O salão       | Desktop, GSAP: pinned ~2.6 screens; the 156-frame walk ends on the wall, then inside its panel the labels fade, the panel whitens and the vector lockup takes over the painted sign                                                                   | Scroll          | `src/features/salao/` (ADR-007)                             |
| Reservar      | Ring draws, heading rises word by word, intro slides in from the left, the panel from the right with its rows staggered                                                                                                                               | In view         | `sections/reservar.tsx`                                     |
| Peça na mesa  | The four steps loop (2.6 s each) while the section is in view: active row turns ink, the phone swaps screens. Tapping a row jumps there. Paused off screen and in hidden tabs                                                                         | In view         | `sections/peca-na-mesa.tsx`, `illustrations/phone-mock.tsx` |
| Takeaway      | Copy and delivery rows slide in from the left, the illustration from the right; the 7 s delivery loop plays while visible                                                                                                                             | In view         | `takeaway/`                                                 |
| Horário       | Heading rises; rows, links and note slide in from the left, the map from the right                                                                                                                                                                    | In view         | `sections/horario.tsx`                                      |

**Revised 19 Dec (#40):**

- **Load sequence (Home).** `src/lib/intro/intro-script.ts` runs inline in `<head>` before the first
  paint and sets `html[data-intro]`: `full` on the first Home visit of a session, `short` after.
  CSS then plays it from frame one, no React wait: the photo fades up from black (0–0.9 s); on
  `full` the emblem's ring draws at the centre (0.25–1.15 s), the emblem fills and flies into the
  header logo's exact position (1.25–1.85 s); the navbar fades down (1.7 s, or 0.25 s on `short`);
  then the copy rises as before (offset by `--intro-offset`). Any scroll, key or tap sets
  `data-intro-skipped` and everything jumps to its final state. Reduced motion, other pages and no
  JavaScript: nothing waits. Waiting words are transparent as well as masked, so accents never show
  early.
- **Hero on tablets (768–1023).** The photo is full-bleed behind the copy with a bottom fade; the copy
  sits at the bottom of a full-height hero. Phones and desktop are unchanged.
- **Cardápio on desktop** uses the phone/tablet look: the index on the left, the active category's
  menu card filling the right half (no photo page), fading between categories.
- **Peça na mesa** loops with a progress line on the active step (3.2 s per step), screens cross with
  a soft rise and blur, the camera scans, dishes cascade and two are tapped, the toast springs up.
- **Takeaway:** real Uber Eats and Bolt marks; the scene sits on its paper tile (motion-spec §4c).
- **Horário:** no entrance photo on tablet and phone. **Footer:** section-matched padding, the lockup
  aligned with the columns, a 2/3-column grid below 1024 px.

How it fits together:

- **Reveals** (`src/components/reveal/`, shared by every page; mounted in the site layout): sections marked `data-reveal` get `data-revealed` once, when they enter the
  viewport (`RevealObserver`). `reveal.css` hides content only after the observer has mounted
  (`html[data-reveal-ready]`) and only without reduced motion, so the page is complete with
  JavaScript off. Classes: `reveal-left`, `reveal-right`, `reveal-up`, `reveal-fade-in`, and
  `reveal-list-left` / `reveal-list-up` for lists (each child staggers). `stagger(i)` orders them
  80 ms apart. Headlines use `RiseText` (words rise out of a mask, never half-transparent).
- **Pinned, scrubbed sections** use `Pinned` (Motion, `motion/pinned.tsx`): Feito na hora only now.
  It pins only when `useMedia(DESKTOP_MOTION)` is true, which is false on the server, so the
  prerendered HTML is the plain layout and `/` stays static.
- **O salão** uses GSAP (ScrollTrigger pin and scrub), loaded with `next/dynamic` only at ≥ 1024 px
  with motion allowed and no Save-Data. GSAP-animated elements must not carry Tailwind
  `translate-*` / `scale-*` classes: those set separate CSS properties GSAP does not replace.
- Only `transform`, `opacity` and `clip-path` animate (plus the 2 px blur at the lockup).
- **Reduced motion:** no pins, no loops, no intro; the wipe shows raw and seared side by side,
  O salão stays the static section, Peça na mesa stays on step 02 (rows still switch it).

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
