# Sushi King — Design → Dev Handoff (demo build)

Version 1.0 · 12 Dec 2026 · From: NortBrand design · To: NortBrand dev team · Status: **ready for dev, ticket list awaiting Kennedy's approval**
Figma: https://www.figma.com/design/fmo8uMz2q4pB5t35ZCVFLl/Sushi-King
Read with: `decisions-log.md` (wins over every spec) · `motion-spec.md` v0.7 · `reservations-technical-spec.md` · `design-direction-brief.md` · `handoff/tokens.css`

---

## 1. What we are building now
A **working demo** for Sushi King, not a client review of static screens. The client sees the real website and orders from a real table QR before giving design feedback.

| In the demo | Why |
|---|---|
| **Website:** Home, /precos, /cardapio, /reservar, /contactos, desktop + mobile | What they will show to customers |
| **Live same-day reservations** on /reservar (Hora → Dados → Confirmado) | The primary conversion; proves live availability |
| **QR ordering** on the guest's phone: /mesa/[token] (Bem-vindo with koi pond → Cardápio → Ronda → Enviada → A minha mesa) | The second headline feature |
| **Kitchen panel** (staff app · Cozinha) | Without it, a sent round goes nowhere in the demo |
| **Staff · Sala** (Sentar / Libertar mesa) and **Reservas** | Proposed as stretch: closes the loop "order → clear table → website availability updates" |

Out of the demo: SMS (on-screen confirmation only), Sanity/CMS (not approved), payments (never in scope), NFC, English, admin settings UI (seed data instead), analytics.

## 2. Stack (NortBrand standard)
Next.js App Router · TypeScript strict · Tailwind v4 + shadcn/ui (Radix) · Lucide · Motion (`motion/react`) · Supabase (Postgres, RLS, Realtime, pg_cron) · Vercel.
- **GSAP + ScrollTrigger only for the desktop O salão sequence**, lazy-loaded at ≥1024px, ADR in the repo (decision 11 Dec).
- **Koi pond:** plain rAF loop, no library (motion-spec §6b).
- Fonts: `next/font/google` → Shippori Mincho (500, 400) and Jost (400, 500, 600). Latin + Latin-ext.
- Menu and prices live in Supabase for the demo (the QR app needs them as data anyway). Seed from the Figma example dishes; mark as examples in the UI copy only where the design does.

## 3. Figma map
All frames are on the pages below; `node-id` links: replace `:` with `-`.

| Area | Frames (node id) |
|---|---|
| 01 Foundations | colours, type, spacing, radius, logo (page 14:96) |
| 02 Components | see §5 |
| 03 Website · Home | Desktop 35:401 · Mobile 24:149 |
| 03 Website · Preços | Desktop 118:718 · Mobile 118:851 |
| 03 Website · Cardápio | Desktop 103:480 · Mobile 103:850 · category states 112:981 · dish view Desktop 113:759 · Mobile 113:864 |
| 03 Website · Reservar | Desktop 1 Hora 97:299 · 2 Dados 97:380 · Confirmado 97:483 · Mobile 1 Hora 97:608 |
| 04 Flows · Reservation (mobile) | 2 Dados sheet 27:230 · Confirmado 27:261 |
| 03 Website · Contactos | Desktop 93:190 · Mobile 93:352 |
| 05 QR ordering | 01 Bem-vindo 127:16 · 02 Cardápio 127:40 · 03 Ronda (sheet) 128:73 · 04 Ronda enviada 128:231 · 05 A minha mesa 128:354 · 06 Sem ligação 128:402 |
| 06 Staff app | Sala Laptop 28:186 · Tablet 28:405 · Cozinha Laptop 132:245 · Tablet 132:502 · Reservas Laptop 137:343 · Tablet 137:720 |
| 07 Motion storyboards | Cardápio 40:489 · O salão 57:569 · Koi escape 135:639 |
| 09 Documentation | tone contract, sitemap, changelog (board 90:13) |

Example: Home desktop → `…/Sushi-King?node-id=35-401`.

## 4. Tokens and type
`handoff/tokens.css` is generated from the Figma variables: primitives, semantic colours, spacing, radius, type utilities and motion tokens.
- **One theme.** No dark mode, no toggle. `data-section="dark"` re-colours the cinematic bands only; components keep using the same semantic tokens.
- **Aburi (#B5502A) is for the one primary action per view.** Crimson exists only in the logo wordmark. Status colours: sage = Livre, amber = Quase cheio / late, error = Esgotado / Atrasada.
- Headlines: Shippori Mincho Medium. Hero headline and all prices: Jost Regular with tabular numbers. Everything else Jost.
- Radius: 4px buttons, inputs and **chips (not pills)**; 8px cards and tiles; 20px sheet tops; 2px tags.
- Focus: 3px gold ring on keyboard focus only (`:focus-visible`).

## 5. Components (Figma → code)
| Figma component | Variants / props | Code |
|---|---|---|
| Button 22:35 | Primary / Secondary / Ghost × Default, Hover, Pressed, Disabled, Loading, Focus | `ui/button` (shadcn), press scale .97 |
| Text link 90:7 | Label, Outbound arrow (only for links leaving the site) | `ui/text-link` |
| Nav / Desktop 89:190 · Nav / Mobile 89:202 | Preços · Cardápio · Reservar · Contactos + Reservar mesa | `site/nav` |
| Reserve bar / Mobile 23:73 | sticky after hero | `site/reserve-bar` |
| Divider row 90:11 | Key, Value | `ui/divider-row` (lists are never cards or bullets) |
| Price card 23:32 | 2 | `site/price-card` |
| Slot 22:61 | Livre / Quase cheio / Esgotado × Selected | `reservar/slot` (radio group) |
| Party stepper 22:86 | Default / Max (4 online) | `reservar/party-stepper` |
| Service toggle 30:24 | Lunch / Dinner / Dinner only | `ui/segmented` (Radix ToggleGroup) |
| Input 23:17 · Textarea 93:342 | Default / Focus / Error | `ui/input`, `ui/textarea` with label + helper + error |
| Menu row 102:504 | Incluído / Extra / Bebida; Name, Description | `cardapio/menu-row` (website) |
| Menu item 23:61 | Type × Added; Qty | `qr/menu-item` (photo, tag, − n + stepper) |
| Toast 23:72 | Success / Info / Error | Sonner, styled |
| Round status 127:216 | Enviada / A preparar / Servida | `qr/round-status` |
| Order line 131:1516 | Qty, Dish, Extra | `staff/order-line` |
| Table tile 23:100 | Livre / Reservada / Ocupada | `staff/table-tile` |
| Booking status 136:22 | Confirmada, A chegar, Atrasada, Sentada, Não veio, Cancelada | `staff/booking-status` |
| Koi · swimming right 131:332 | layered SVG | `qr/koi-pond` (inline SVG template) |

## 6. Routes
| Route | Notes |
|---|---|
| `/` | Home. Sections in order: hero, Preços, Feito na hora, O cardápio, O salão (desktop only), Reservar, Peça na mesa, Takeaway, Horário, footer |
| `/precos` · `/cardapio` · `/reservar` · `/contactos` | Dedicated pages. Cardápio is paged (one category per view), `#category` in the URL |
| `/mesa/[token]` | QR entry. Token is per table, unguessable, rotatable from the database. Opens or joins the table session |
| `/staff` → `/staff/sala` · `/staff/cozinha` · `/staff/reservas` | Supabase Auth (staff accounts), tabs as in Figma |

## 7. Data and realtime (proposal for the dev team)
Reservations: as in `reservations-technical-spec.md`, with the decisions-log overrides (same-day only, max 4 online, 15 bookable + 5 walk-in tables, no-show at +15 min).
QR ordering (new):
- `menu_categories`, `menu_items` (`type`: incluido | extra | bebida, `price_cents` for extras and drinks, `photo_path`, `is_available`)
- `tables` (`label`, `seats`, `qr_token`), `table_sessions` (opened on first round or by "Sentar", closed by "Libertar mesa")
- `rounds` (`session_id`, `number`, `status`: sent | preparing | served, `note`, timestamps), `round_items` (`menu_item_id`, `qty`, `price_cents_at_order`)
- Guests are anonymous: the QR token maps to a session; writes go through server actions that validate the token, the session and the items. RLS keeps guests to their own session; staff roles read all. Rate-limit round submits per session.
- Realtime: kitchen subscribes to rounds; the guest's "A minha mesa" subscribes to its own rounds; Sala subscribes to table state; website availability updates when a table frees up.
- Drinks: shown in "A minha mesa" and copied to the till, **not** sent to the kitchen (assumption, see §11).

## 8. Motion
Everything is in `motion-spec.md` v0.7. For the demo, in priority order:
1. QR ordering crisp feedback (§6) and the **koi pond** (§6b, prototype: https://claude.ai/artifact/TGG4ZUMFoM4qRGJieE2kj2, constants object to tune on a phone).
2. Reservation flow (§5).
3. Hero intro and section reveals (§3), Cardápio paging (§4d).
4. Feito na hora wipe (§3 row 3) and O salão walk (§4b, GSAP, desktop). O salão can ship as the static reduced-motion version for the demo if time is short.
Staff app: no motion (§7). Respect `prefers-reduced-motion` everywhere (§8).

## 9. Assets
Folder `sushimood/` (Kennedy's OneDrive), outputs in `sushimood/Claude outputs/`.
| Asset | File | Status |
|---|---|---|
| Logo (concept vector rebuild) | `logo-vector/` | Replace with client originals before launch |
| Hero photo | `heroref.jpg` (blended edge version in Figma) | OK |
| Preços video | `Claude outputs/preco-from-26s.mp4` + `preco-poster.jpg` (muted loop) | OK |
| Preços photo grid | `all.jpg` · Rodízio board `tudo.jpg` · blossom table `tableref.png` | OK |
| Category photos | `provisional Menu/*.jpg` | Provisional |
| Dish video | `provisional Menu/general-view.mp4` (all dishes) | Provisional |
| O salão frames | from `herointro.mp4` 2.5–9.0 s (156 WebP, see §4b) | Stabilise; reshoot wanted |
| Koi | `Claude outputs/koi.svg` (Figma component 131:332) | OK |
| Takeaway illustration | Figma Home desktop, Takeaway section | Export SVG with named groups (§4c) |
| Uber Eats / Bolt Food logos | — | **Missing**, placeholders in design |
| Map | — | **Missing**: static map image or embed decision |
Export photos as AVIF/WebP via `next/image`; hero ≤ 250 KB.

## 10. Content
Real: prices (lunch 13,90 €, dinner 17,90 €, children 5–9 8,90 €), hours (12–15, 19–23), address (Tv. Ana Plácido 46, Vila Nova de Famalicão), booking rules.
Examples (to replace when the client sends them): dish names, descriptions and extra prices, phone number, closing days, last arrival times (assumed 14:00 / 21:30).
Copy is Portuguese only for now; keep strings in one file per route so English can follow.

## 11. Open questions (do not block the demo)
1. Limit of dishes per round, or a waste fee? (design: none)
2. Do guests enter the number of people at the table? (design: no, staff charge at the till)
3. Drinks to the kitchen or only to the till? (design: till only)
4. Under-5s free?
5. Where the Contactos form goes (email or staff app), spam protection, privacy wording
6. SMS provider and budget (after the demo)

## 12. Acceptance for the demo
- Matches Figma at 390, 768, 1024, 1440 (tokens, type, spacing; no arbitrary values where a token exists)
- Keyboard and screen reader pass on booking and ordering; visible focus; labels on every input
- Reduced motion verified on every animated section
- Lighthouse mobile ≥ 90 performance and ≥ 95 accessibility on Home and /mesa
- Booking race test (two people, last table), and a round sent from a phone appears in the kitchen within about a second
- `typecheck`, `lint`, `test`, `build` all green; each ticket via branch → PR → walkthrough → review (nb-se §100.1)

## 13. Proposed tickets (milestone "Development · Demo") — awaiting approval
| # | Tag | Ticket |
|---|---|---|
| 1 | INFRA | Bootstrap Next.js + Tailwind v4 + shadcn + Supabase + Vercel; CI (typecheck, lint, test, build) |
| 2 | FRONTEND | Design tokens, fonts and base UI components (Button, Text link, Input, Textarea, Divider row, Segmented, Toast) |
| 3 | FRONTEND | Site shell: nav desktop/mobile, reserve bar, footer, data-section dark bands |
| 4 | FRONTEND | Home page sections and reveals (without O salão sequence) |
| 5 | FRONTEND | Preços page (video panel, Como funciona) |
| 6 | DATABASE | Menu schema + seed (categories, items, types, prices, photos) |
| 7 | FRONTEND | Cardápio page: paged categories, chips, dish view |
| 8 | DATABASE | Reservations schema, settings, availability function, RLS, race test |
| 9 | BACKEND | create_reservation action, no-show pg_cron, realtime availability |
| 10 | FRONTEND | Reservar flow desktop + mobile sheet (Hora → Dados → Confirmado) |
| 11 | FRONTEND | Contactos page (form UI; submission target TBD) |
| 12 | DATABASE | Tables, QR tokens, sessions, rounds, round items, RLS |
| 13 | BACKEND | Guest session + send-round server actions, rate limit, realtime channels |
| 14 | FRONTEND | QR ordering screens (Bem-vindo → A minha mesa, error state) |
| 15 | FRONTEND | Koi pond component (from prototype) |
| 16 | FRONTEND | Staff auth + Cozinha panel (realtime, sound, Começar / Servido / Desfazer) |
| 17 | FRONTEND | Staff Sala + Reservas (stretch) |
| 18 | FRONTEND | Motion pass: hero intro, Feito na hora wipe, O salão (GSAP, desktop) |
| 19 | TEST | E2E: book → seat → order → kitchen → clear → availability |
| 20 | A11Y/PERF | Accessibility and performance pass before the demo |
