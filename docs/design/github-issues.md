# Sushi King — GitHub issues (milestone "Development · Demo")

Approved by Kennedy, 12 Dec 2026. Create these when the repo exists (script at the end). One issue = one branch = one PR (nb-se §100.1). GitHub assigns the numbers; the `#` below is the build order only.
Read first: `handoff/dev-handoff.md` (scope, Figma map, components, routes, data), `handoff/tokens.css`, `motion-spec.md` v0.7, `reservations-technical-spec.md`, `decisions-log.md` (wins over every spec).
Figma: https://www.figma.com/design/fmo8uMz2q4pB5t35ZCVFLl/Sushi-King (node ids below; use `?node-id=` with `-` instead of `:`).

---

### 1 · |INFRA| Bootstrap the app and CI
Labels: INFRA · Depends on: —
**Context:** new repo for the Sushi King demo (website + bookings + QR ordering + staff app).
**Scope:** Next.js App Router + TypeScript strict, pnpm, Tailwind v4, shadcn/ui init, Lucide, Motion, Supabase clients (`lib/supabase/{client,server}.ts`), env schema, Vercel project with preview deploys, GitHub Actions (typecheck, lint, test, build), protected `main`, README.
**Out of scope:** any page UI.
**Acceptance:** fresh clone runs with `pnpm dev`; CI green on an empty PR; preview URL per PR; no secrets in `NEXT_PUBLIC_` except the Supabase anon key.

### 2 · |FRONTEND| Design tokens, fonts and base UI components
Labels: FRONTEND · Depends on: 1
**Scope:** import `tokens.css`; `next/font` Shippori Mincho (400/500) + Jost (400/500/600); components: Button (Primary/Secondary/Ghost, all states, press .97), Text link (outbound arrow prop), Input, Textarea, Divider row, Segmented (Service toggle), Toast (Sonner). `data-section="dark"` band works.
**Figma:** 02 Components — Button 22:35, Text link 90:7, Input 23:17, Textarea 93:342, Divider row 90:11, Service toggle 30:24, Toast 23:72.
**Acceptance:** a /dev/ui page shows every component and state in light and dark-section bands; focus ring on keyboard only; no arbitrary colours or sizes.

### 3 · |FRONTEND| Site shell: nav, reserve bar, footer
Labels: FRONTEND · Depends on: 2
**Scope:** Nav desktop/mobile (Preços · Cardápio · Reservar · Contactos + Reservar mesa, active state), transparent-over-hero → solid, hide on scroll down; mobile sticky Reserve bar after the hero; footer; skip link.
**Figma:** Nav / Desktop 89:190, Nav / Mobile 89:202, Reserve bar 23:73, footer in Home desktop 35:401.
**Acceptance:** keyboard-navigable menu; mobile menu traps focus; reduced motion = no slide.

### 4 · |FRONTEND| Home page sections and reveals
Labels: FRONTEND · Depends on: 3
**Scope:** hero (photo blended, Jost headline, info rail), Preços, Feito na hora (static stills first; wipe in #18), O cardápio teaser, Reservar teaser, Peça na mesa, Takeaway (static frame first), Horário + map slot, footer. Reveals per motion-spec §3. O salão section: desktop static version (sequence in #18).
**Figma:** Home / Desktop 35:401, Home / Mobile 24:149.
**Acceptance:** pixel match at 390/1440; images via `next/image`, hero ≤ 250 KB; content complete with JS off.

### 5 · |FRONTEND| Preços page
Labels: FRONTEND · Depends on: 3
**Scope:** /precos: price split with muted looping video (`preco-from-26s.mp4`, poster, pause control), Como funciona rows (children 5–9 8,90 €), CTAs.
**Figma:** Preços / Desktop 118:718, Mobile 118:851.
**Acceptance:** video never autoplays with sound; reduced motion shows the poster; prices from one source of truth.

### 6 · |DATABASE| Menu schema and seed
Labels: DATABASE · Depends on: 1
**Scope:** `menu_categories`, `menu_items` (type incluido | extra | bebida, `price_cents`, photo, availability, sort), migrations, RLS (public read), seed from the Figma example dishes, generated types.
**Acceptance:** typed query helpers; RLS tests (anon read only).

### 7 · |FRONTEND| Cardápio page: paged categories and dish view
Labels: FRONTEND · Depends on: 3, 6
**Scope:** /cardapio stage with sticky index, one category per view (wheel/touch/keys/click), progress rail, `#category` in URL, mobile chips (4px radius), dish dialog/sheet with provisional video, Rodízio section.
**Figma:** Cardápio / Desktop 103:480, Mobile 103:850, states 112:981, dish view 113:759 / 113:864. Motion: §4d.
**Acceptance:** one gesture = one category; back/forward works; dialog a11y (focus trap, Esc, label); reduced motion = crossfade.

### 8 · |DATABASE| Reservations schema, availability and RLS
Labels: DATABASE · Depends on: 1
**Scope:** per `reservations-technical-spec.md` with decisions-log overrides (same-day only, max 4 online, 15 bookable + 5 walk-in tables, 30-min arrival slots, Livre/Quase cheio/Esgotado thresholds); tables, services, closures, reservations, availability function.
**Acceptance:** race test (two guests, last table: exactly one wins); cross-session RLS tests.

### 9 · |BACKEND| Booking actions, no-show job and realtime availability
Labels: BACKEND · Depends on: 8
**Scope:** `createReservation` server action (validation, advisory lock), cancel link token, pg_cron no-show at +15 min, realtime availability channel, rate limit. On-screen confirmation only (no SMS in the demo).
**Acceptance:** slot fills while typing → inline error with 2 nearest slots; no-show frees the table within a minute.

### 10 · |FRONTEND| Reservar flow
Labels: FRONTEND · Depends on: 3, 9
**Scope:** /reservar desktop (1 Hora → 2 Dados → Confirmado) and mobile (page + bottom sheet with Notas), Hoje + Almoço/Jantar, party stepper 1–4 (bigger groups → phone), live slots, consent, double-submit guard.
**Figma:** 97:299, 97:380, 97:483, 97:608; mobile sheet 27:230, confirmed 27:261. Motion §5.
**Acceptance:** full keyboard + screen reader pass; live slot updates; works with JS slow (pending states).

### 11 · |FRONTEND| Contactos page
Labels: FRONTEND · Depends on: 3
**Scope:** /contactos details rows, actions (Reservar mesa, Ligar, Obter direções), map slot, Grupos e eventos form UI with validation. Submission target is open: stub the action behind a flag.
**Figma:** Contactos / Desktop 93:190, Mobile 93:352.
**Acceptance:** form errors inline; no data stored until the target is decided.

### 12 · |DATABASE| Tables, QR tokens, sessions and rounds
Labels: DATABASE · Depends on: 6, 8
**Scope:** `tables.qr_token` (unguessable, rotatable), `table_sessions`, `rounds` (sent | preparing | served, note), `round_items` (qty, price at order), RLS: guest limited to own session via token; staff roles read/write all.
**Acceptance:** RLS tests for guest vs other session vs staff; session opens on first round.

### 13 · |BACKEND| Guest session and send-round actions with realtime
Labels: BACKEND · Depends on: 12
**Scope:** resolve `/mesa/[token]` → session; `sendRound` (validate items, note ≤ 120 chars, rate limit), realtime channels for kitchen and guest status; drinks recorded but not sent to the kitchen (assumption).
**Acceptance:** a round appears in the kitchen within ~1 s; duplicate submit is idempotent.

### 14 · |FRONTEND| QR ordering screens
Labels: FRONTEND · Depends on: 2, 13
**Scope:** /mesa/[token]: Bem-vindo, Cardápio (chips, Menu item with − n + stepper), Ronda sheet (note, extras this round), Enviada toast, A minha mesa (Round status, extras/drinks total), Sem ligação error with retry.
**Figma:** 127:16, 127:40, 128:73, 128:231, 128:354, 128:402. Motion §6.
**Acceptance:** works one-handed at 360 px; offline send shows the error state and retries; no payment UI anywhere.

### 15 · |FRONTEND| Koi pond component
Labels: FRONTEND · Depends on: 14
**Scope:** `<KoiPond/>` from the prototype (https://claude.ai/artifact/TGG4ZUMFoM4qRGJieE2kj2): one rAF loop, no library, constants object, IntersectionObserver + visibility pause, reduced motion still, Android haptic on hit.
**Spec:** motion-spec §6b · Koi component 131:332 · storyboard 135:639.
**Acceptance:** < 2 ms/frame on a mid-range Android; never blocks scroll or the CTA; cleans up on unmount.

### 16 · |FRONTEND| Staff auth and Cozinha panel
Labels: FRONTEND · Depends on: 13
**Scope:** Supabase Auth for staff, /staff tabs, /staff/cozinha columns Novos (gold outline, sound, Começar) → A preparar (Servido, amber after 10 min) → Servidos (15 min, Desfazer); laptop + tablet.
**Figma:** Cozinha 132:245 / 132:502. Motion §7 (none).
**Acceptance:** realtime updates without refresh; sound only after a user gesture enables audio; large tap targets.

### 17 · |FRONTEND| Staff Sala and Reservas (stretch)
Labels: FRONTEND · Depends on: 9, 16
**Scope:** /staff/sala table grid (Livre / Reservada / Ocupada, Sentar, Libertar mesa → website availability), /staff/reservas list (Booking status, Chegou / Não veio / Desfazer) and phone-booking form.
**Figma:** Sala 28:186 / 28:405 · Reservas 137:343 / 137:720.
**Acceptance:** freeing a table updates /reservar within ~1 s.

### 18 · |FRONTEND| Motion pass: hero intro, Feito na hora, O salão
Labels: FRONTEND · Depends on: 4
**Scope:** hero ring intro (once per session), Feito na hora scroll wipe, O salão canvas sequence with GSAP + ScrollTrigger (desktop ≥ 1024, lazy, ADR), Takeaway loop.
**Spec:** motion-spec §3, §4b, §4c · storyboards 40:489, 57:569.
**Acceptance:** GSAP not downloaded on mobile; reduced motion shows static versions; no layout shift.

### 19 · |TEST| End-to-end demo journey
Labels: TEST · Depends on: 10, 14, 16
**Scope:** Playwright: book a table → staff seats it → guest scans and sends a round → kitchen Começar/Servido → guest sees Servida → staff frees table → availability updates.
**Acceptance:** runs in CI against a seeded Supabase branch.

### 20 · |A11Y| Accessibility and performance pass before the demo
Labels: A11Y, PERF · Depends on: all
**Scope:** axe + manual keyboard/screen reader on Home, Reservar, /mesa; Lighthouse mobile; reduced-motion sweep; image sizes.
**Acceptance:** Lighthouse mobile ≥ 90 performance, ≥ 95 accessibility on Home and /mesa; no critical axe issues.

---

## Create them (run once the repo exists)
```bash
# labels and milestone
for l in INFRA FRONTEND BACKEND DATABASE TEST A11Y PERF; do gh label create "$l" --force; done
gh api repos/{owner}/{repo}/milestones -f title="Development · Demo" >/dev/null
# then, for each issue above (title line without the "N · " prefix), e.g.:
gh issue create --title "|INFRA| Bootstrap the app and CI" --label INFRA --milestone "Development · Demo" --body-file issue-01.md
```
Split this file into `issue-NN.md` bodies (each `###` block) before running, or ask Claude to run it against the repo once it is attached.
