# Sushi King — Motion Spec

Version 0.7 · 12 Dec 2026 · Status: **proposed**
Philosophy: Emil Kowalski (design engineering) + Apple fluid-interface principles · Quality bar: cinematic but functional
Library: **Motion (`motion/react`) + CSS transitions** for the whole site, plus **GSAP + ScrollTrigger for the desktop O salão sequence only** (approved 11 Dec, see §4b). The QR koi pond (§6b) is a plain rAF loop with no library. Native scroll, no Lenis or WebGL.
Figma: 03 — Key Screens → *Website / Desktop / Light — Full page*, *Motion storyboard / O cardápio*, *Motion storyboard / O salão*, mobile pages.

**Changes in v0.4:** O salão is desktop only; mobile goes from O cardápio straight to Reservar with standard reveals · GSAP ScrollTrigger approved for the O salão sequence.

**Changes in v0.3:** O salão becomes a scroll-scrubbed walk through the room that ends on the logo and hands the emblem to the Reservar ring (§4b) · Takeaway gets a looping delivery illustration (§4c) · hero rebuilt on the sizzling-plate photo · Peça na mesa moves to a white editorial layout.

**Changes in v0.2:** new sections "Feito na hora" (scroll-seared salmon) and "O cardápio" (booklet that opens and turns pages on scroll, inspired by the NAMI reference) · "Peça na mesa" step sequence · same-day reservation flow (no date step) · light mode on white.

---

## 1. Frequency decides the budget
| Surface | Seen | Motion budget |
|---|---|---|
| Website intro / hero | Once per visit | **Spectacular**: the brand moment |
| Website sections | Once per visit | Cinematic, scroll-driven; never blocks information |
| Reservation flow | Occasionally | Clear, directional |
| QR ordering | 5–15× per meal | **Crisp**: feedback only, under 250ms |
| Staff floor / kitchen | Hundreds per shift | **None**: instant; sound + highlight for new orders |

## 2. Tokens
```css
:root {
  --ease-out: cubic-bezier(.23, 1, .32, 1);
  --ease-in-out: cubic-bezier(.77, 0, .175, 1);
  --ease-drawer: cubic-bezier(.32, .72, 0, 1);
  --dur-press: 140ms; --dur-fast: 180ms; --dur-base: 240ms;
  --dur-sheet: 400ms; --dur-reveal: 700ms; --dur-intro: 1400ms;
}
```
Springs (Apple model, damping 1.0 by default; bounce only after a flick):
```ts
export const spring = {
  snappy:    { type: "spring", duration: 0.35, bounce: 0 },   // tabs, toggles, indicators
  sheet:     { type: "spring", duration: 0.4,  bounce: 0.15 },// only when released from a drag
  cursor:    { stiffness: 150, damping: 20, mass: 0.6 },      // decorative pointer follow
} as const
```
Animate only `transform`, `opacity`, `clip-path`. Exits ≈ 75% of the enter. `<MotionConfig reducedMotion="user">`.

## 3. Website: section by section
| # | Section | Motion | Why |
|---|---|---|---|
| 1 | **Hero** | Intro "ring draw" (once per session, ≤1.4s, skippable): emblem ring strokes in (900ms ease-in-out), emblem hands off into the header logo (shared layout). The sizzling-plate photo fades up from black (it is shot on black, so there is no edge); headline rises word by word (700ms, 60ms stagger); info rail (Almoço · Jantar · Hoje) appears last. Nav and Reservar are usable from frame 0. | The single brand moment |
| 2 | **Preços** | Table photo unveils (clip-path bottom→top, 900ms). Prices and text appear **immediately** (fade 180ms max). | Regulars come for prices; facts never wait |
| 3 | **Feito na hora** | **Scroll-scrubbed before/after (signature effect, build it as designed).** As the guest scrolls, the plate turns from raw into the finished, seared dish. The section pins for ~1.2 viewports; scroll progress moves a wipe across the plate from *Cru* (raw, torch on) to *Braseado* (seared): `clip-path: inset(0 0 0 X%)` on the seared layer, the 2px gold line is the wipe edge and travels with X (it is intentional, not a divider). Scrolling up un-sears the plate. The progress rail under the copy fills Cru → Maçarico → Braseado. With the clean video from the client: scroll scrubs `video.currentTime` instead of the stills. | Shows "feito na hora" instead of claiming it; the guest controls it |
| 4 | **O cardápio** | **Booklet, pinned, scroll turns pages** (see §4). | Makes the menu an object you browse |
| 5 | **O salão** (desktop only) | **Pinned walk through the room, scrubbed by scroll** (see §4b). Ends on the logo wall, whitens, emblem flies into the Reservar ring. Not rendered below 1024px. | The room is a selling point; the walk ends at the booking |
| 6 | **Reservar** | Calm. Desktop: entered via the O salão handoff. **Mobile: standard reveal** (gold ring draws 700ms ease-in-out, heading rises word by word 700ms / 60ms stagger, controls fade up 8px 240ms ease-out, slots 30ms stagger on first render only; `once: true`). Live slot changes crossfade (180ms). Lunch/Dinner switch: selected segment slides (spring `snappy`). | Function first |
| 7 | **Peça na mesa** | White page. Section pins briefly; scroll advances the four divider rows (01 Leia o código → 04 Repita). The active row turns ink, the others stay muted; the phone on the paper tile swaps to match (crossfade + 8px rise, 240ms ease-out): QR scan → menu list → "Ronda enviada" toast. Rows are also tappable. | Explains the in-restaurant flow in 3 seconds |
| 8 | **Takeaway** | Looping delivery illustration (see §4c). Copy and links static. | Shows delivery instead of describing it |
| 9 | **Horário** | Heading only. | Pure information |

Header: transparent over hero → solid after it (200ms); hides on scroll down, returns on scroll up. Mobile: sticky "Reservar mesa" bar after the hero (slide up, drawer curve, 400ms).

## 4. O cardápio: the booklet
**Desktop (≥ 1024px).** Left: heading, intro, a numbered category index (01–08), progress "02 / 08". Right: the menu booklet.
- The section pins for about 9 viewport-heights: one for the cover, one per category page.
- **Scroll is the clock.** Every turn is scrubbed by scroll progress, not timed, so guests control the pace and can scroll back.

| Progress | What happens |
|---|---|
| 0% | Pinned. Booklet closed: cover in their own dark / crimson / gold menu style, with emblem, wordmark and the printed index |
| 0–11% | Cover opens: `rotateY(0 → -180deg)`, `transform-origin: left` (the spine), `perspective: 1600px`, `backface-visibility: hidden`. Its inside becomes the left photo page. A soft shadow gradient sweeps over the page beneath. |
| 11–22% | Rest on **01 Entradas** (readable). Index: 01 active. |
| 22–33% … | Each turn: right page `rotateY(0 → -180deg)`, next page revealed underneath, left photo crossfades on landing (200ms). Index indicator slides to the new item (shared layout, spring `snappy`, no bounce). Repeats to 08 Bebidas. |
| 100% | Unpins; the page continues. |

- Each scroll segment eases with `--ease-in-out`, mapped onto its progress range.
- Dish rows on desktop (pointer: fine only): hover shows the description and, for extras, the price. Included dishes say "Incluído"; extras carry an **EXTRA** label and price.
- **Mobile (< 768px):** no pin, no 3D. Horizontal swipe carousel with native scroll-snap, next page peeks 30px. Sticky category chips follow the visible page; tapping a chip jumps to its page.
- **Reduced motion:** cover skipped; index works as tabs; pages crossfade in 200ms.
- **Accessibility:** index items are buttons (`aria-controls`); the active page is announced (`aria-live="polite"`); ← → keys turn pages. Using the index or keyboard releases the pin.
- **Performance:** pages are real HTML text. Only transform and opacity animate. Photos lazy-load one page ahead. `will-change: transform` only while turning.

## 4b. O salão: walk through the room → logo → Reservar
Storyboard: *Motion storyboard / O salão* (states A to F).

**Source.** 156 WebP frames from herointro.mp4, 2.5s to 9.0s (entrance → hall → frontal logo wall). Desktop 1080px tall, quality 70: about 4.6 MB. Mobile 960px, 130 frames: about 3.2 MB. Not a playing video: scrubbing `video.currentTime` stutters in Safari unless the file is all keyframes, and a canvas sequence walks backwards cleanly.

**Mobile.** No O salão section below 1024px: the page goes O cardápio → Reservar, and Reservar uses the standard reveal (§3, row 6). No frames or GSAP are downloaded on mobile.

**Desktop layout.** The footage is portrait (9:16). Cropping it to a 16:9 viewport throws away two-thirds of the image and enlarges the handheld shake, so on desktop the section mirrors Feito na hora exactly: the room plays in the same 584 × 697 panel, on the left, with the copy on the right, the same ENTRADA / A PAREDE corner labels and the same progress rail (Entrada · Salão · A parede). It goes full-bleed only at the wall, where the crop works. 
| Scroll (pinned ~420vh) | What happens |
|---|---|
| 0% (A) | Pins. Frame 1 + poster. Copy on the right: "Entre. A mesa está à espera." Rail: Entrada · Salão · A parede (same component as the Feito na hora rail) |
| 0–60% (B) | Scroll draws frames 1→156 on the canvas (≈2.7vh per frame). Rail fills. Copy stays still |
| 60–72% (C) | Last frame = frontal wall. The 584 × 697 panel grows to full viewport (FLIP: measure, then transform/scale only). Copy fades. White wash rises |
| 72–82% (D) | Photo crossfades to the **vector lockup**, positioned on the logo's box in the last frame, so the painted sign "becomes" the clean logo. Background pure white |
| 82–96% (E) | Wordmark fades. Emblem scales and moves along a soft arc to the Reservar ring's measured rect (`getBoundingClientRect`, re-measured on resize). Crown and fish fade at 60% of the flight, so only the gold circle lands. Reservar rises underneath |
| 100% (F) | The flying circle sits exactly on the real 28px ring; swap in one frame, unpin. Scrolling up replays in reverse |

**Feasibility (for the dev team).** Practical: about 3–4 dev days plus asset prep. Risks:
1. **Footage.** It is handheld. Run ffmpeg `vidstab` on the 6.5s clip. Ideally reshoot 10s on a gimbal, walking straight and ending square-on to the logo wall, in portrait and landscape. A landscape take would let desktop go full-bleed for the whole walk.
2. **Seam at the wall.** The handoff only feels seamless if the logo in the last frame is frontal and steady. The lockup is aligned to that frame's box and the crossfade carries a 2px blur.
3. **Payload.** Progressive load: poster + first 12 frames before the section is near; the rest stream while the guest reads the sections above. Below 50% loaded, scrub only up to the latest loaded frame.
4. **iOS.** Draw with `drawImage` only when scroll changes, decode with `createImageBitmap`, DPR capped at 2.

**Library: GSAP + ScrollTrigger (approved 11 Dec).** One timeline with six labelled phases (`walk`, `expand`, `lockup`, `fly`, `handoff`) is far easier to tune than six separate scroll transforms, and ScrollTrigger's pin, scrub smoothing and `invalidateOnRefresh` handle resize and the ring re-measure. Scope rules so the two libraries never collide:
- GSAP lives only in `features/salao/` (a client component wrapped in `useGSAP` with a scoped ref). Register `ScrollTrigger` once at module top.
- Motion never animates anything inside the O salão section; GSAP never touches anything outside it. The ring in Reservar stays a plain element: GSAP reads its rect, it does not animate it.
- Load it with `next/dynamic` only at ≥1024px (`matchMedia`), so mobile never downloads GSAP (~45 KB).
- `ScrollTrigger.refresh()` after fonts and the first 12 frames load. Cleanup is automatic through `useGSAP`.
- Record this as an ADR in the repo ("GSAP for the O salão sequence only").

**Reduced motion / Save-Data.** No pin, no sequence: static frontal-wall photo, then the white lockup, then Reservar with the ring already there. **Accessibility:** canvas `aria-hidden`; the heading is real text; the nav "Reservar" link and a skip link jump past the pin.

## 4c. Takeaway: delivery loop
Right side: one animated SVG scene on the paper tile (rider on a scooter with a kraft bag, a customer at a door). Built in Figma as editable vectors; export as SVG with groups named `scooter`, `wheel-front`, `wheel-back`, `rider-arm`, `bag`, `door`, `customer-arms`.

| Time (loop 7s) | Motion |
|---|---|
| 0–1.6s | Scooter enters from the left (translateX −120% → 0, `--ease-out`); wheels rotate; 2px body bob |
| 1.6–2.4s | Stops; rider's arm extends; bag moves from rider to customer (arc, `--ease-in-out`) |
| 2.4–3.4s | Customer lifts the bag; the gold sticker glints once (opacity) |
| 3.4–5.0s | Scooter leaves to the right (translateX 0 → 120%, ease-in-out); door eases closed |
| 5.0–7.0s | Empty pause; door reopens; loop |

CSS keyframes on SVG groups (no JS). Pauses offscreen (IntersectionObserver toggles `animation-play-state`) and when the tab is hidden. Reduced motion: the static handover frame. `role="img"` with alt text: "Estafeta entrega um saco de papel do Sushi King à porta de casa."

## 4d. Cardápio page (/cardapio)
Layout: one pinned stage. Sticky left column (O cardápio heading + intro + category index), **one category at a time** in the middle (title, photo, dishes), progress rail on the right ("02 de 08", category name, gold track). Below the stage: Rodízio (Feito na hora layout on white) and the footer. Figma: *Cardápio / Desktop*, *Cardápio · category states 01–08*, *Prato aberto* (desktop + mobile). Engine: Motion (`AnimatePresence`, `layoutId`, `useScroll`) + CSS. No GSAP.

### Paging between categories (the page does not scroll)
The stage stays pinned; categories **replace each other in place**. Every input does the same thing:
- **Wheel / trackpad:** one gesture = one category. Accumulate `deltaY` and commit at about 60px, then lock input until the transition settles (about 450ms), so a long trackpad swipe moves one step, not five.
- **Touch:** vertical swipe on desktop-touch; horizontal or vertical swipe on mobile. Commit at 50px or a quick flick (velocity > 0.11 px/ms).
- **Click / tap:** index row (desktop) or chip (mobile) jumps straight to that category.
- **Keyboard:** ↑ ↓ and PageUp/PageDown step; Home/End go to 01/08.
- **Ends:** at 08, scrolling down releases the pin and the page continues to Rodízio and the footer. At 01, scrolling up returns to the header. The edges rubber-band slightly before releasing.

| Phase | Outgoing category | Incoming category | Values |
|---|---|---|---|
| Exit | Title, photo, rows fade out and drift 12px in the scroll direction, with 2px blur | | 200ms `--ease-out`, rows stagger 20ms |
| Photo | Crossfades to the new photo at the same spot; the new one settles from scale 1.04 to 1 | | 450ms `--ease-out`, starts at 80ms |
| Enter | | Title rises 12px from the opposite side and fades in; rows follow | 320ms `--ease-out`, 40ms stagger, starts at 120ms |
| Index | Gold marker slides to the new row (shared `layoutId`) | | spring `snappy`, bounce 0 |
| Rail | Numeral rolls (old up, new up from below, odometer); track fill and head dot glide to n/8 | | 320ms `--ease-out` / spring `snappy` |
| 06 → 07 | The whole stage crossfades from white to the dark "Para terminar" palette as part of the same transition; index, rail and nav change colour in step | | 450ms ease-in-out; 07 ↔ 06 reverses it |

- **Direction matters:** going forward, content leaves upward and enters from below; going back is the mirror image. That keeps the sense of moving through a booklet without any scroll.
- **Interruptible:** a new input mid-transition retargets to the newest category; it never queues several animations.
- **URL:** `/cardapio#sushi-sashimi`. Back/forward work and links are shareable.
- **Preload:** the next and previous category photos load in the background.

### Dish view (tap a dish)
Every dish row opens its own view: video, name, included/extra tag, description, details (peças, alergénios, picante) and previous/next dish links. The video for all dishes is provisional for now (*general-view.mp4*).
- **Desktop:** a centred dialog, video on the left (560 × 680), details on the right. The row expands into the dialog (shared `layoutId` on the dish name). Page behind dims to ink 60% with a light blur. Open 320ms spring (bounce 0), close 220ms. Esc, the scrim or ✕ closes it and focus returns to the row.
- **Mobile:** a sheet from the bottom with the video on top and a grabber. Drag down to close (velocity > 0.11 dismisses). Enter 400ms `--ease-drawer`, exit 280ms.
- **Video:** muted, autoplay, loop, `playsinline`. A pause button is always visible; a thin gold progress line runs along the bottom. Poster image first, video loads on open only, paused when the dialog closes or the tab is hidden. Reduced motion: no autoplay; the poster shows with a play button.
- **Previous / next dish:** content crossfades inside the open dialog (150ms), no reopen.
- **Accessibility:** `role="dialog"`, `aria-modal`, focus trap, the dish name is the dialog label.

### Rodízio section
Same layout as Feito na hora, in the white palette: copy left (RODÍZIO, "Tudo isto, ronda a ronda.", prices 13,90 € / 17,90 € with their hours, Reservar mesa + Ver preços), photo panel right (584 × 697) with white corner labels "ALMOÇO 13,90 €" and "JANTAR 17,90 €". Photo unveils bottom to top on entry (700ms), once.

### Reduced motion
Paging becomes a 150ms crossfade with no drift, blur or rolling numeral. The 06 → 07 dark switch is a 200ms fade. Dish dialog fades in 150ms.

## 5. Reservation flow (same-day only)
Single section: **Hoje** + Lunch/Dinner switch → party size (1–4) → live time slots → Continuar. Then details → confirmed.
- Mobile: bottom sheet (enter 400ms / exit 280ms, `--ease-drawer`). Drag down to dismiss; a flick with velocity > 0.11 is enough; damping when dragged up.
- Steps slide in the direction of travel (x ±24px + opacity, 240ms ease-out); height animates with content.
- Slots: 30ms stagger on first render only. If the selected slot fills live, an inline note appears with the 2 nearest free slots.
- Submit: press scale .97; the label blurs (2px) to a spinner, then a check. Double submit is impossible.
- Confirmed: small ring draws around the check (700ms), then details stagger in (50ms).

## 6. QR ordering (guest phone): crisp
No intro · tabs underline slides (spring `snappy`) · quantity digit rolls (150ms) · basket count pulses 1→1.12→1 (220ms) · basket is a draggable bottom sheet · send: button → spinner → sheet closes → toast "Ronda N enviada" (ring check 500ms, swipeable) · status chips crossfade (180ms).

## 6b. Koi pond: QR welcome cover (interactive)
**Idea:** the welcome screen opens on a small white pond. Koi drift across from left to right; tapping the water sends a ripple and any koi nearby darts away like a startled fish, then calms down and carries on. A few seconds of play while the table settles in, never in the way of "Começar a pedir".
Prototype (live, tap it): https://claude.ai/artifact/TGG4ZUMFoM4qRGJieE2kj2 · Figma: page 05, *QR / 01 Bem-vindo* (cover) and page 07, *Koi pond · tap → C-start escape* (storyboard). Koi art: *Koi · swimming right* component, layers tail / fins / body / dorsal / head.

**Look:** white pond (bg/canvas), no border, so it reads as part of the section. One koi size only: 176 px nose to tail at the 342 px pond width (scale 0.4 of the vector). Soft radial shadow under each fish. Hint "Toque nos peixes" (10px caps, muted) bottom-left, fades out after the first tap.

**Calm swim (koi behaviour):**
| | Value |
|---|---|
| Fish in the pond | 1 to 3, arriving in groups (2, 1, 3, 1, 2, 1…), never empty |
| Cruise speed | 26–38 px/s, each fish its own |
| Heading | drifts right, meanders with two slow sine waves (±0.3 rad), turns at most 0.8 rad/s |
| Edges | soft 46 px margin top and bottom steers fish back; they leave on the right |
| Spacing | fish closer than 0.55 × length steer apart |
| Undulation | tail swings ±11° (more with speed), the front counter-swings ×0.16 for an S-curve; pectoral fins paddle slowly and tuck in at speed; tail beat speeds up with swim speed |

**Tap → escape (C-start, like a real fish):**
1. Ripple ring at the tap point: scale 0.15 → 2.2, fade out, 900 ms `--ease-out`.
2. Every koi within 0.8 × length of the tap (measured to nose, centre or tail) reacts. A tap on the fish itself (within 0.32 × length) is a direct hit.
3. **C-bend, 110 ms:** the body curls away from the tap (tail at 38°), and the fish snaps part of its turn.
4. **Burst:** speed jumps to 300 px/s on a direct hit, about 210 px/s nearby, aimed away from the tap with a little randomness. Near the top or bottom the escape deflects so fish stay in the pond.
5. **Glide:** speed relaxes back to cruise (decay 1.7/s); the panic heading holds for 1.4 s, then the fish drifts back to swimming right with a slow, lazy turn.
6. Repeated taps retarget instantly (interruptible); there is no cooldown. Android: `navigator.vibrate(8)` on a direct hit; iOS has no haptics on the web, which is fine.

**Implementation (dev team):**
- `<KoiPond/>`, a small Client Component (`'use client'`) inside the server-rendered welcome page. One inline SVG; each fish is a `<g>` cloned from the koi template.
- **One `requestAnimationFrame` loop, no animation library.** This is a steering simulation, not a timeline: GSAP and Motion add nothing here and the koi must not be tied to React state. The loop writes `transform` attributes only (fish, tail, front, fins); React renders the pond once. dt is capped at 33 ms.
- Input: `pointerdown` on the pond (primary pointer only), converted to SVG units with `getScreenCTM().inverse()`. No `preventDefault`: page scroll and the CTA keep working. `touch-action: manipulation`.
- Lifecycle: pause when the pond is out of view (IntersectionObserver) or the tab is hidden; cancel the frame, remove listeners and observers on unmount.
- Budget: at most 3 fish, no SVG filters (shadow is a radial gradient), under 2 ms per frame on a mid-range Android. Koi SVG about 5 KB.
- Accessibility: the pond is decorative (`aria-hidden`, not focusable). Nothing in the ordering flow depends on it.
- **Reduced motion:** no loop; two koi at rest. A tap shows only the ripple as a 300 ms fade.
- Constants live in one object (`K` in the prototype) so we can tune the feel on a real phone together.

**HyperFrames:** not used for this. It renders effects onto video clips, and the pond has to react live to each tap in the browser. It could later make a short social clip of the pond in use.
**Reference:** the YouTube koi reference could not be opened from our side (blocked); the motion follows real koi behaviour (S-curve glide, C-start escape). Review against the video together before build.

## 7. Staff floor view and kitchen: no motion
New order: card appears instantly + gold outline pulse (opacity, 2× over 3s) + sound. Cards and tables change state instantly (150ms colour only). Pressed = darken, not scale.

## 8. Reduced motion summary
Intro skipped (poster, logo in header) · reveals show final state · Feito na hora shows the seared photo with the raw one beside it (no scrub) · cardápio as tabs · O salão (desktop) static: wall photo → lockup → Reservar · Takeaway static handover frame · Peça na mesa steps as a static list with one phone screen · sheets fade (150ms).

## 9. Performance budget
Hero image ≤ 250 KB (AVIF/WebP), poster first. O salão frames ≤ 4.6 MB, desktop only, streamed after first paint. At most one pinned or scroll-linked section in view at a time. Reveals `once: true`. Blur ≤ 4px. Test on a mid-range Android phone over 4G.

## 10. Assets needed from the client for motion
- **Clean torch video** (without the Instagram caption) for Feito na hora
- **Room walk for O salão:** herointro.mp4 works for the concept; a 10s gimbal take, walking straight and ending square-on to the logo wall, in portrait and landscape, would make it seamless
- Official Uber Eats and Bolt Food logo files (or permission to use their brand-kit marks)
- One photo per menu category (we have: platter, aburi rolls, fried sushi, skewers, sizzling shrimp, passion-fruit drink)
