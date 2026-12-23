# Sushi King — Project Context for Claude Code

This file is the standing context for every session in this repository. The approved
Technical Architecture Brief is the source of truth: `docs/technical-architecture-brief.md`
(v1.0, approved 12 December 2026).

If anything here conflicts with a later instruction from the lead, ask before acting.

## Project

- **Client:** Sushi King, rodízio restaurant, Vila Nova de Famalicão. **Product (this phase):**
  website with live same-day reservations and a staff app (Reservas, Mensagens) for Gerente and
  Sala. **Scope change (lead, 21 Dec):** QR table ordering, the kitchen panel (Cozinha), the
  Sala floor view and the koi pond are a separate, later scope (milestone "QR ordering (future
  scope)", #12–#15). Their designs, ADRs and specs stay as reference; nothing below commits them
  to this launch.
- **Portal:** Design stage completed, Development started (12 Dec). Feature tickets are
  client-visible in the portal; infra, database and backend tickets are team-only.
- **Primary action:** a visitor books a table on /reservar. (Later scope: a guest scans the table
  QR and sends a round to the kitchen, ADR-001, ADR-003.)
- **Client demo:** Monday 11 January 2027. **Launch:** Sunday 31 January 2027 (moved from 20 Jan by the lead, 18 Dec).
  Week 1 starts Monday 14 December 2026. Reduced work 21 Dec – 1 Jan, no production deploys
  in that window. Every date change is a `|DOCS|` ticket that updates these lines.
- **Milestones:** M1 Foundation (18 Dec) · M2 Website (8 Jan) · M3 Reservations (6 Jan) ·
  M5 Demo (11 Jan) · M6 Launch (31 Jan). M1–M3 are done. M4 (QR ordering and kitchen) is empty;
  its tickets moved to "QR ordering (future scope)".
- **Tickets (approved 21 Dec):** M5 Demo = #49 scope docs, #50 staff profiles and role claim,
  #16 staff login and shell, #51 staff booking actions, #17 Staff Reservas, #52 Staff Mensagens,
  #19 end-to-end journey, #20 accessibility and performance · M6 Launch = #53 production,
  domain and DNS, #54 legal pages, #55 client content swap, #56 pre-launch hardening, #57 SEO.
  New tickets are proposed per milestone and need approval.
- **Demo scope:** the website (Home, Preços, Cardápio, Reservar, Contactos), live bookings with
  the cancel link and no-shows, and the staff app: login, Reservas (Chegou / Não veio / Desfazer,
  phone bookings) and Gerente's Mensagens. Roles this phase: `gerente`, `sala`.
- **Platforms:** one responsive web app. Breakpoints from Figma: 390, 768, 1024, 1440.
- **Language:** Portuguese only. Strings in one file per route (`src/content/`) so English
  can follow.

## Skills

Skills live in `.claude/skills/`:

- **nb-se**: all engineering work, including section 100.1 Delivery Workflow.
- **nb-de, emil, motion**: UI polish, component feel and animation. Motion values follow
  `motion-spec.md` v0.7 (`docs/design/`) and the storyboards on Figma page 07.
- **design-engineer**: Figma-to-code and frontend review. Its library suggestions are
  options; this project has decided: no client data-fetching library, no global store,
  no ORM, no CMS.
- **gsap-react, gsap-scroll-trigger, gsap-timelines, gsap-performance, gsap-text**: only for
  the desktop O salão sequence and other GSAP work ADR-007 allows. Everywhere else, Motion.
- **supabase, supabase-postgres-best-practices**: schema, RLS, migrations, Realtime, pg_cron.

Project decisions in this file take precedence over any skill default. If a skill
conflicts with this file, flag the conflict instead of resolving it silently.

## Design source

Precedence: **this file and the brief** (dev decisions of 12 Dec) → **`decisions-log.md`**
(wins over every spec, including its tone contract) → `dev-handoff.md` → the other specs →
Figma. Design docs are a snapshot of 12 Dec 2026 in `docs/design/` (read its `README.md`
first, including the "Superseded in the older specs" table):

| File | Use |
| --- | --- |
| `dev-handoff.md` | Scope, Figma map, components → code, routes, assets, acceptance |
| `decisions-log.md` | Every confirmed design decision + tone contract |
| `github-issues.md` | The 20 approved issue bodies (scope, dependencies, acceptance) |
| `tokens.css` | Generated from Figma variables; import into the Tailwind v4 theme |
| `motion-spec.md` | v0.7, all motion; koi pond §6b |
| `reservations-technical-spec.md` | Availability, concurrency, RLS, no-show (with overrides below) |
| `prototype/koi-pond.html`, `koi.svg` | Koi pond prototype (open in a browser) and the koi vector |
| `design-direction-brief.md`, `discovery-log.md` | Background only; partly superseded |

Dev overrides of the design docs (brief, 12 Dec): contact form **is stored** and read by
Gerente (issue 11 said "no data stored"); reservation personal data removed **2 days**
after the visit (spec said 90); no SMS or email; single tenant, so no `business_id`.

Figma file key `fmo8uMz2q4pB5t35ZCVFLl`. Read `docs/design/dev-handoff.md` and the
Foundations page before building any UI. Node links: replace `:` with `-`.

| Page | Node(s) |
| --- | --- |
| 01 Foundations | page `14:96` |
| 02 Components | see handoff §5 (Button `22:35`, Slot `22:61`, Menu item `23:61`, Table tile `23:100` …) |
| 03 Website · Home | Desktop `35:401` · Mobile `24:149` |
| 03 Website · Preços | Desktop `118:718` · Mobile `118:851` |
| 03 Website · Cardápio | Desktop `103:480` · Mobile `103:850` · states `112:981` · dish `113:759` / `113:864` |
| 03 Website · Reservar | Hora `97:299` · Dados `97:380` · Confirmado `97:483` · Mobile Hora `97:608` |
| 04 Flows · Reservation (mobile) | Dados sheet `27:230` · Confirmado `27:261` |
| 03 Website · Contactos | Desktop `93:190` · Mobile `93:352` |
| 05 QR ordering | `127:16` · `127:40` · `128:73` · `128:231` · `128:354` · Sem ligação `128:402` |
| 06 Staff app | Sala `28:186`/`28:405` · Cozinha `132:245`/`132:502` · Reservas `137:343`/`137:720` |
| 07 Motion storyboards | Cardápio `40:489` · O salão `57:569` · Koi escape `135:639` |
| 09 Documentation | board `90:13` |

Never invent colours, type sizes, spacing, radii or shadows. Anything Figma doesn't draw is
a question to design or a `docs/tech-debt.md` entry naming the node. Known gaps: staff
"Mensagens" view, delivery-app logos, map, client logo originals.

Rules that are easy to get wrong:
- One theme, no dark mode. `data-section="dark"` re-colours cinematic bands only.
- Aburi `#B5502A` = the one primary action per view. Crimson only in the logo wordmark.
  Status: sage = Livre, amber = Quase cheio / late, error = Esgotado / Atrasada.
- Headlines Shippori Mincho Medium; hero headline and **all prices** Jost Regular with
  tabular numbers; everything else Jost.
- Radius 4 px buttons, inputs and **chips (not pills)**; 8 px cards; 20 px sheet tops; 2 px tags.
- Lists are divider rows, never cards or bullets. Outbound arrow only on links leaving the site.
- Focus: 3 px gold ring on `:focus-visible` only.
- Staff app: no motion.

## Stack

Next.js App Router · React · TypeScript strict · Tailwind CSS v4 (theme from
`docs/design/tokens.css`) · shadcn/ui (Radix) · Lucide · Sonner · Motion (`motion/react`) ·
GSAP + ScrollTrigger (desktop O salão only) · React Hook Form + Zod · Supabase (Postgres,
Auth, Realtime, pg_cron) via `@supabase/ssr` · Sentry (free) · Vitest · Playwright + axe ·
pgTAP · pnpm · Node: current Active LTS, pinned in `.nvmrc` and `engines` at bootstrap.

Fonts: `next/font/google` → Shippori Mincho (400, 500), Jost (400, 500, 600), Latin + Latin-ext.

Framework versions may be newer than Claude's training data: read the framework's own docs
for the installed version (for Next.js, `AGENTS.md` and `node_modules/next/dist/docs/`)
before writing code.

### Decisions (ADRs in `docs/adr/`)

- **ADR-001 One app.** Site, guest QR app and staff app in one Next.js app; route groups
  separate them.
- **ADR-002 Supabase.** Postgres + Auth + Realtime + pg_cron; rule-bearing writes go through
  security-definer functions in one transaction.
- **ADR-003 Anonymous guests (QR scope, later).** Per-table random `qr_token` (≥ 128 bits,
  rotatable by Gerente) maps to a table session; Server Actions validate token, session and items.
- **ADR-004 Shared staff logins.** `sala`, `gerente` this phase (`cozinha` comes with the QR
  scope); role as a `staff_role` JWT claim via a custom access token hook; enforced by RLS,
  never only in the UI.
- **ADR-005 Hosting.** NortBrand Vercel Pro team; Supabase Free until production.
- **ADR-006 Payments: none online.** Guests pay at the till.
- **ADR-007 GSAP scope.** Only the desktop O salão sequence, lazy-loaded at ≥ 1024 px.
  Koi pond is a plain rAF loop, no library.
- **ADR-008 Retention.** Reservation personal data removed 2 days after the booking date;
  contact messages deleted after 30 days (pg_cron).
- Not used, on purpose: client data-fetching library, global state, ORM, Sanity, Resend,
  SMS, analytics, i18n library.

### Rendering

- Static: Home, /precos, /contactos (form posts to a Server Action). /cardapio static with
  revalidation from menu data.
- Dynamic: /reservar (live availability), /reservar/gerir (manage link), /staff/*. (Later:
  /mesa/[token].)
- Check the build output: a page that becomes dynamic unexpectedly is a bug.

## Repository layout

```
src/app/(site)/          public website routes
src/app/mesa/[token]/    guest QR ordering (later scope; not created yet)
src/app/staff/           reservas, mensagens (auth required); cozinha and sala floor later
src/features/            reservar, cardapio, qr, staff, contactos — components, actions, schemas
src/components/ui/       shadcn primitives styled with tokens
src/content/             Portuguese strings, one file per route
supabase/                migrations, seed (demo data only), tests (pgTAP)
docs/                    technical-architecture-brief.md, design/, adr/, guides/, tech-debt.md
.claude/skills/          project copy of NortBrand skills
```

## Content and assets

- **Copy:** Portuguese, `src/content/`. Real: prices (lunch 13,90 €, dinner 17,90 €,
  children 5–9 8,90 €), hours (12–15, 19–23), address. Examples until the client sends them
  (by 13 Jan): dish names, descriptions, extra prices, phone, closing days, last arrivals
  (14:00 / 21:30). Mark examples only where the design does.
- **Images:** every image goes in `docs/guides/images.md` (source, licence, alt text) from
  the first commit that adds it. Assets from `sushimood/` per handoff §9. Hero ≤ 250 KB,
  AVIF/WebP via `next/image`. Logo is a concept rebuild: replace with client originals.

## Data model

- Tables: `menu_categories`, `menu_items`, `tables`, `table_sessions`, `rounds`,
  `round_items`, `reservations`, `restaurant_settings`, `staff_profiles`,
  `contact_messages`, `rate_limits` (brief §9).
- Reservations per `reservations-technical-spec.md` §5 with decisions-log overrides:
  same day only, max 4 online, 15 bookable + 5 walk-in tables, 30-min arrival slots,
  Livre / Quase cheio / Esgotado thresholds, no-show at +15 min. Public `slot_availability`
  is the only reservation data anonymous users can read or subscribe to.
- QR scope (later): one open session per table (partial unique index), `price_cents_at_order`
  on round items, drinks in "A minha mesa" go to the till, **not** to the kitchen.
- RLS on every table. Guests never query tables directly: Server Actions + security-definer
  functions. Rate limits on booking attempts and the contact form (and round submits, later).
- Store `timestamptz` (UTC); business timezone Europe/Lisbon for "today", slots, no-shows.
- All schema changes go in migrations. Seed data is development/demo only.

## Key flows

- **Book:** Hoje + Almoço/Jantar + party 1–4 + 30-min arrival slot → Dados (nome,
  telemóvel, email optional, notas, consent) → Zod → `create_reservation` RPC (rate limits,
  advisory lock per restaurant day, race safe) → Confirmado on screen with booking code and cancel link (manage
  token; there is no SMS or email to carry it). Slot filled while typing → inline error with
  the 2 nearest free slots. Public site reads only `slot_availability` (no personal data).
- **Order (QR scope, later):** QR token → open/join session → round → `send_round` (validates items,
  availability, rate limit) → Realtime to kitchen → status back to the guest.
  No connection → "Sem ligação" (`128:402`).
- **Kitchen (QR scope, later):** Realtime rounds + sound → Começar / Servido / Desfazer.
- **Contact ("Grupos e eventos"):** assunto, nome, telemóvel, data, pessoas, email
  (optional), mensagem + consent → Zod + honeypot + rate limit → `contact_messages` →
  Gerente's Mensagens. Deleted after 30 days.

## Environment variables

Public: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SENTRY_DSN`.
Server-only: `SUPABASE_SERVICE_ROLE_KEY`, `SENTRY_AUTH_TOKEN` (build only).

- **The repository is public.** No secrets, no real customer data, no client-private documents in commits, seeds or fixtures.
- Never prefix a secret with `NEXT_PUBLIC_`. Never commit `.env*`. Keep `.env.example`
  current, with no values. CI fails if the service-role key appears in client output.
- Sentry: scrub PII; never send booking names, phones or contact messages.

## Accessibility

- WCAG 2.2 AA. Keyboard and screen-reader pass on booking and ordering; labels on every
  input; errors pair an icon with text.
- One H1 per page; 44 pt tap targets on touch; focus never hidden under a fixed layer
  (reserve bar, sheets).
- `prefers-reduced-motion` on every animated section (motion-spec §8).

## Service plans

| Service | Plan | Why | Review by |
| --- | --- | --- | --- |
| Vercel | NortBrand Pro team | Commercial use; previews per PR | 4 Jan (production ownership) |
| Supabase | Free | Demo only | Keep-alive job; resume check 10 Jan; Pro for production by 13 Jan |
| GitHub | `KennedyNvsf/sushiking`, lead's account, **public** | Existing; unlimited Actions minutes | Visibility on the go-live checklist; transfer at handoff |
| Sentry | Free | Error tracking | After launch |

Free tiers are logged here and in `docs/tech-debt.md` with a review date.

## Confirmed assumptions

- Single restaurant, single tenant. Europe/Lisbon; store UTC, display Lisbon time.
- No email, SMS or payments in demo or launch.
- NortBrand maintains the product after launch (terms open).

## Commands (keep accurate as scripts are added)

```
pnpm dev / typecheck / lint / format / format:check / test / test:e2e / build
pnpm db:test          # pgTAP via supabase test db
pnpm test:journey     # #19 demo journey on local Supabase (pnpm db:start, Docker)
pnpm check:release    # strict pre-launch guard
```

## Workflow rules (nb-se 100.1)

```
Ticket → Branch → Implement → Validate → Push → Pull Request → Walkthrough → Review → Merge → Close
```

- **Tickets:** GitHub Issues via `gh`. Title `|TAG| Imperative summary`, tag also as a label.
  Body: context, scope, out of scope, acceptance criteria, links (brief section, Figma
  node). Each phase is a milestone; propose the phase's ticket list and wait for approval
  before creating issues.
- **Branches:** one per ticket from up-to-date `main`, `<type>/<n>-<slug>`. Never commit to
  `main`.
- **Commits:** Conventional Commits with a scope and the ticket, e.g.
  `feat(reservar): add slot radio group (#10)`. Every commit builds.
- **CI (every PR):** install, typecheck, lint, format:check, unit, build, bundle secret
  check. Database tests when `supabase/**` changes. E2E before each milestone merge.
  Local only: WebKit. Guide: `docs/guides/ci.md`.
- **Validate before pushing:** typecheck, lint, format:check, unit, build; e2e when pages or
  flows changed. Check every acceptance criterion and the definition of done. Report real
  output.
- **Pull request:** one per ticket, title = ticket title. Body: `Closes #n`, what and why,
  screenshots at 1440/768/390 for UI, how it was tested, deviations and tech debt.
- **Walkthrough:** after the PR is open, explain it as if to a junior developer: what was
  built, runtime flow, files, decisions, trade-offs, how to extend. Post it in the
  conversation and save it in the same PR under `docs/guides/<topic>.md` (by topic, not by
  ticket; keep `docs/guides/README.md` listing every guide).
- **Merge:** squash, only after the lead's explicit approval. Delete the branch and confirm
  the ticket closed.
- **Narration:** `Ticket #10 — |FRONTEND| Build Reservar flow · Step 3/7 · Validate`.
  One ticket at a time unless parallel work is approved.
- **Approvals.** Not needed: pushing branches and opening PRs for approved tickets. Needed:
  the phase ticket list, every merge, new remote repos/cloud projects/accounts, remote
  migrations, DNS, repo visibility, anything that costs money.
- **Before writing code:** inspect what exists and extend it.
- **Dependencies:** a dependency not in the brief (§19) needs a stated reason and approval.
- **Tech debt:** every shortcut in `docs/tech-debt.md` with reason, risk and follow-up.

## Definition of done (per ticket)

- Acceptance criteria met; typed with no `any`; validated on the server.
- Minimal server/client boundary; pages stay static where intended.
- Loading, empty and error states present.
- Responsive at 390, 768, 1024, 1440; no horizontal overflow at 390. Matches Figma with
  tokens, no arbitrary values where a token exists.
- Keyboard and screen-reader accessible; axe clean; one H1.
- Reduced motion respected.
- RLS tested for any new table or function (pgTAP), including the wrong role.
- Tests added or updated; new pages added to the shared test harness.
- README, `docs/tech-debt.md`, the image register and this file updated when affected.
- Walkthrough posted and its guide added or updated.
- Typecheck, lint, format:check, tests and build pass.
