# Sushi King — NortBrand Design Direction Brief

Version 0.2 · 11 Dec 2026 · Status: **for approval (checkpoint 02)**
Figma: https://www.figma.com/design/fmo8uMz2q4pB5t35ZCVFLl/Sushi-King
Related: `discovery-log.md` · `reservations-technical-spec.md` · `motion-spec.md`

Legend: **[C]** confirmed by Kennedy · **[B]** from project brief · **[A]** assumption, needs confirmation · **[D]** decision proposed with the dev team

**Changes in v0.2:** copy voice, default modes and takeaway confirmed · reservation rules added · motion stack changed to Motion + CSS (no GSAP or Lenis), in line with the NortBrand engineering standard.

---

## PROJECT
- **Client:** Sushi King, all-you-can-eat sushi and Chinese restaurant, Vila Nova de Famalicão [B]
- **Product:** (1) a cinematic, mobile-first website with **table reservations showing live availability** [C]; (2) QR table ordering for guests' phones [B]; (3) a staff app on a tablet: **kitchen panel + floor view (Sala)** for clearing tables and seating walk-ins [C/D]
- **Platform:** phone first; desktop for the website; tablet (landscape) for staff [B]
- **Takeaway [C]:** information only. Orders go through their existing **Uber Eats and Bolt Food** listings; the site links out and shows the phone number.

## BUSINESS
- **What it does:** fixed-price rodízio (all-you-can-eat) of sushi and Chinese food, cooked to order, with unlimited rounds [B]
- **Positioning:** the generous, well-run all-you-can-eat in Famalicão, in a room worth sitting in [A]
- **Value proposition:** variety, freshness and value; reviews confirm this [B]. Online it's invisible (dead website link), and competitors have sites [B]. The website fixes that first impression.

## AUDIENCE [C]
- **Primary:** locals discovering Sushi King for the first time, usually via Google or Instagram on a phone. Intent: *researching → deciding → booking*. They need to see the room, see the food, know the price, then book.
- **Secondary:** regulars checking **prices and hours** quickly. Intent: *looking for information*.
- **Implication:** the cinematic part never blocks the facts. Prices, hours and "Reservar" are always reachable.

## GOALS
- **Primary conversion:** reserve a table (live availability, auto-confirmed) [C]
- **Secondary:** check prices and hours · call · get directions · see the menu · order takeaway via Uber/Bolt (link out)
- **In the restaurant:** order rounds from the table quickly; kitchen sees orders within about a second [B]; staff clear tables in one tap and the website updates [C]

## BRAND
- **Personality [C]:** aesthetic · minimalist · Asian-themed
- **Not [C]:** cluttered · hard to understand · generic
- **Desired perception:** "this place is better than I expected", calm and confident, with an appetite
- **Undesired perception:** cheap buffet, tourist trap, template restaurant site, pastiche "oriental" decor
- **Maturity:** established brand. We extend it; we don't reinvent it.

## TONE [C]
- **Voice:** warm, short, plain Portuguese, spoken like the host at the door. One playful line, echoing their bio ("até rebentar"), only in the hero or prices, **never in buttons, forms or errors**.
- **Emotion:** first 5 seconds *appetite and calm*; after booking or ordering *confidence* ("it worked, we're set").
- **Spectrum:** Formal ──●──── Casual · Minimal ─●───── Expressive · Premium ───●─── Accessible · Traditional ────●── Modern · Serious ───●─── Playful

## VISUAL DIRECTION
**"Ma": quiet space around abundant food.**
Generous negative space, one strong image at a time, and deliberate pacing make an all-you-can-eat feel curated rather than crowded.
- **Asian cues, from their own material:** the brushed gold ring of the emblem (motif, loader, frame), oak slats, cherry blossom used sparingly, slate and black ceiling, vertical text labels as small editorial accents
- **Avoid:** red rising sun, brush-stroke banners, pagodas, lanterns, bamboo borders, faux-Japanese fonts, dragon art · gradient blobs, bento grids, glass everywhere, stock sushi, fake reviews

## COLOR DIRECTION · Light and Dark modes [C]
**Dark = the black ceiling and lights. Light = the white logo wall.**
- **Brand (fixed):** Brushed gold #B98B55 (emblem, ring, dividers; never small text on light) · Crimson #C8102E (single primary action only)
- **Neutrals:** warm ink and rice paper, never blue-grey, so food stays appetising
- **Supporting, sparing:** oak, sage (availability), blossom (rare accent)
- **Default modes [C]:** website follows the phone setting with a toggle, hero always dark · guest ordering follows the system · staff app defaults to light (bright kitchen)
- Tokens: Figma variables `Color` (Light/Dark), all text pairs WCAG AA.

## TYPOGRAPHY DIRECTION
- **Display / headings: Shippori Mincho.** Calligraphic, Japanese editorial feel without costume; Latin-ext for Portuguese.
- **Body / UI / labels: Jost.** The wordmark's own geometric family; clear for menus, prices, forms, kitchen.
- **Why:** serif for emotion, sans for action and information, which answers "not hard to understand".

## IMAGERY
- Real room footage and real dishes only; overhead and 45° on slate and oak; warm low-key light. No stock, no illustration.
- **Required from client:** dish photos (or a 1-day shoot), logo originals, permission to use interior footage

## LAYOUT
- **Density:** spacious website · balanced ordering · dense but large-type staff app
- **Grid:** 4 / 8 / 12 columns, max 1280px, 96–160px between sections on desktop
- **Mobile:** a sticky "Reservar mesa" bar after the hero
- **Website structure:** Hero (room film + promise + Reservar) → Preços (lunch/dinner, what's extra) → O salão → A comida → **Reservar (live)** → Peça na mesa (QR explainer) → Takeaway (Uber Eats · Bolt Food · phone) → Horário e localização → Footer

## RESERVATIONS (summary; full spec in `reservations-technical-spec.md`)
- About 20 tables · lunch 12–15 · dinner 19–23 · no time limit at the table [C]
- Auto-confirm when available [C] · staff clear tables in a floor view and the website syncs live [C] · no-show released after 15 min [C]
- Model [D]: live table state + arrival-slot capacity with a walk-in reserve. QR first round auto-opens a table, so walk-ins sync themselves.
- Notifications [D]: on-screen + SMS confirmation and 2h reminder (v1), email optional, WhatsApp v2. Budget to confirm.

## COMPONENT DIRECTION
Header/nav (mode toggle) · Button (Primary crimson, Secondary, Ghost) · Price card · Menu item (included / extra / drink) · **Reservation flow** (date strip, party selector, live time slots, details form, confirmation) · QR ordering (menu list, category tabs, basket sheet, round toast, "my table") · Staff: kitchen order card, **floor table tile (Livre / Reservada / Ocupada)**, booking list row · Toast and alerts · Empty, loading and error states

## MOTION (summary; full spec in `motion-spec.md`)
- Frequency decides: website cinematic, reservation clear and directional, ordering crisp, staff app static.
- **Signature:** the emblem's ring draws in and hands off into the header; headings reveal word by word; the ring returns on booking confirmation.
- **Stack [D]:** Motion (`motion/react`) + CSS only; native scroll; no GSAP, Lenis or WebGL.
- Reduced motion: final states, poster instead of film, instant theme switch.

## REFERENCES
- **Approved:** NAMI Sushi Bar (pacing, dark food photography, editorial headlines, texture section, colour-field CTA) · Roku (dish cards) · The Roll (social)
- **Counterpoint:** Foodka (ordering clarity only)
- **Rejected:** orange accents; brush/red-sun clichés
- **Competitors:** Ookisushi, Mikado (visual audit pending)

## CONSTRAINTS
- **Brand:** keep emblem and wordmark; colours fixed to the logo
- **Technical:** Next.js · Supabase (realtime, RLS, pg_cron) · Vercel; no payments or invoicing
- **Content:** Portuguese first, English later
- **Legal:** reservations collect name and phone, so GDPR consent and retention rules apply
- **Assets:** logo is vector rebuild v0.1; dish photos missing

## OPEN QUESTIONS
1. Largest party size online (assumed 8; 9+ call) and whether tables can be joined
2. Seats per table and which tables are bookable online
3. Last arrival times (assumed 14:00 and 21:30)
4. Walk-in reserve (assumed ~6 of 20 tables kept off the website)
5. Notification budget (SMS v1, WhatsApp v2)
6. Floor view device: host tablet or the kitchen tablet
7. Client items: prices, menu, extras, drinks, hours and closures, Wi-Fi, domain, photos, logo originals, Uber Eats/Bolt links

## READY FOR DESIGN?
Business ✓ · Product ✓ · Goal ✓ · Audience ✓ · Personality ✓ · Tone ✓ · References ✓ · IA ✓ · Journeys ✓ (reservation flow defined; rule values pending) · Constraints ✓ · Visual direction ✓ · Motion ✓ · Assets ✗ (dish photos, logo originals)
→ **Ready for components and the key screens.** Reservation screens can be designed now, using the assumed values marked [A].
