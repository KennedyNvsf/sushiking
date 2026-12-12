# Sushi King — Discovery Log

Client: Sushi King, all-you-can-eat sushi and Chinese restaurant, Tv. Ana Plácido 46, Vila Nova de Famalicão
Product: Cinematic website with live table reservations, QR table ordering (phone) and kitchen panel (tablet)
Stage: 02 Design Direction, for approval (discovery 10 Dec 2026, `nb start`)
Figma: https://www.figma.com/design/fmo8uMz2q4pB5t35ZCVFLl/Sushi-King. Pages: 00 Cover · 01 Foundations · 02 Moodboard (Discovery)
Brief: Kennedy's project brief, 10 Dec 2026 (prospect NB-FAM-011) · Direction: `clients/sushiking/design-direction-brief.md`

## Confirmed (from brief)
- Ordering only. No payments or invoicing; chargeable extras and drinks are copied to the till by staff.
- QR first (NFC later). Next.js + Supabase + Vercel. Portuguese first, English later.
- Guest screens: welcome, menu, round basket, sent, my table. Kitchen: New / Preparing / Served.
- Use real dish photos, never stock. Mark the demo as a NortBrand concept.
- Maturity: established brand (logo, wordmark, colours, flyer, physical signage). No digital system.

## Confirmed by Kennedy (10 Dec, evening)
- D1 → **Light and Dark modes** both supported.
- D2 → **Aesthetic, minimalist, Asian-themed**; not cluttered, not hard to understand, not generic.
- D4 → **No takeaway orders on the website.** Cinematic visual experience like the NAMI reel (web-inspiration.mp4). **New: table reservations with real-time availability.**
- D3 → Mostly **locals finding them for the first time**, plus **regulars checking prices and hours**.
- Copy voice: not answered. The direction brief assumes warm, plain Portuguese with one playful line.

## Discovery findings
- **The real brand is lighter than the brief describes.** The dining room puts the gold emblem and red wordmark on white walls, under a black ceiling with linear LEDs, with oak tables, sage chairs, a green wall and cherry blossom. This became the Light/Dark rationale: Light = logo wall, Dark = ceiling.
- Real interior footage exists and is good; it anchors the site's imagery.
- References: NAMI (approved pacing), Roku (dish cards), The Roll (social), Foodka (ordering clarity only); bento-menu clichés rejected.

## Logo: vector rebuild v0.1
- Rebuilt from the wall-sign photo (perspective corrected, geometric ring and brush cuts, redrawn strokes, straight-edged crown). Wordmark in Jost Bold, outlined.
- Files: `sushimood/logo-vector/`. In Figma: Foundations §02 (variants, clear space ¼ emblem height, min sizes, don'ts).
- Status: concept and demo only. Replace with the client's originals.

## Foundations v0.1 (Figma, 10 Dec)
- Variables: Primitives · Color (Light/Dark, 22 semantic tokens) · Spacing (4-based) · Radius (0/2/4/8/16/full)
- Text styles (18): Shippori Mincho (display/headings), Jost (body/UI/prices/kitchen), Mobile/* and Kitchen/* sets
- Contrast: all text tokens AA in both modes; gold is decorative on light; crimson text on dark uses crimson/300
- Motion: GSAP + ScrollTrigger + Lenis (web), CSS + Motion (apps), no Three.js; signature "ring draw"; kitchen has no motion

## Open questions
- Reservations: tables and seats, slot length, max party size, auto- or staff-confirm, notification channel, cancellations, walk-ins
- Copy voice confirmation · Takeaway as info plus call? · Default mode (system + toggle; kitchen light)
- Client items: logo files, dish photos, prices, lunch/dinner cut-off, menu, drinks, hours, tables, Wi-Fi, domain

## Next
- Approve direction and foundations (checkpoint 02/03) → components (button, slot picker, menu item, price card, sheets, kitchen card) → key screen: website hero + reservation section (Light and Dark)
