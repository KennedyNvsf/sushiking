# Sushi King — Technical Architecture Brief

Version 1.0 · 12 December 2026 · NortBrand Development
Revision 18 December 2026 (lead): launch moved from Wednesday 20 to **Sunday 31 January 2027**. Dates below updated; nothing else changed.
Status: **approved by the lead, 12 December 2026** (go-ahead given with the repository and the
Sentry decision). This file lives in the repository as `docs/technical-architecture-brief.md`
and in the project docs as `sushiking/technical-architecture-brief.md`; `CLAUDE.md` is
generated from it.

Sources: `docs/design/dev-handoff.md` v1.0 (12 Dec 2026), `decisions-log.md` (wins over every
spec), `reservations-technical-spec.md`, `motion-spec.md` v0.7, `design-direction-brief.md`,
Figma `fmo8uMz2q4pB5t35ZCVFLl`, and dev discovery with the lead on 12 December 2026.

Legend: [C] confirmed · [A] assumed · [?] open

---

## 1. Project

| Item | Definition |
| --- | --- |
| Client | Sushi King, rodízio restaurant, Tv. Ana Plácido 46, Vila Nova de Famalicão [C] |
| Product | Public website with live same-day reservations, QR table ordering, staff app (Cozinha, Sala, Reservas) [C] |
| Project type | New product [C]. No current website, domain, business email or accounts [C: "not for now"] |
| Platforms | One Next.js web app: public site (desktop + mobile), guest QR app (phone), staff app (laptop + tablet) [C] |
| Languages | Portuguese only. Strings in one file per route so English can follow [C] |
| Client demo | **Monday 11 January 2027** [C] |
| Launch | **Sunday 31 January 2027** [C] (was 20 January; lead, 18 Dec) |
| Build start | Monday 14 December 2026 [A]. Reduced work 21 Dec – 1 Jan |
| Built by | NortBrand dev team, Claude Code, nb-se 100.1 workflow [C] |

## 2. Product

**Purpose.** Fill tables through live same-day bookings, and let guests order rounds from their phone so the kitchen gets them instantly.

**Primary user actions.** A visitor books a table on /reservar. A guest at a table scans the QR code and sends a round.

**Primary workflows**

1. Book: /reservar Hora → Dados → Confirmado (on-screen confirmation, no SMS)
2. Order: /mesa/[token] Bem-vindo → Cardápio → Ronda → Enviada → A minha mesa
3. Kitchen: round arrives (realtime + sound) → Começar → Servido (Desfazer)
4. Floor: Sentar → order → Libertar mesa → website availability updates
5. Contact: /contactos form → saved → Gerente reads it in the staff app

### Demo scope (11 January) [C]

Handoff tickets 1–16, 19, 20: website (all pages), menu data, reservations end to end, QR ordering with koi pond, Cozinha panel, staff auth with the three roles, contact form saved to the database with a minimal "Mensagens" view, A4 QR sheet for the demo tables, E2E and an accessibility/performance pass.

### Launch scope (31 January) [C]

Ticket 17 (Sala + Reservas), ticket 18 (motion pass incl. O salão GSAP; static version is the fallback), Gerente-only actions (§3), domain, privacy page, production environment, demo feedback fixes.

### Later

SMS confirmations (provider and budget open), English, Sanity/CMS, admin settings UI, analytics, NFC. Payments: never (§11).

## 3. Users, roles and permissions

| Role | Who | Account |
| --- | --- | --- |
| Visitor | Public website | None |
| Guest | Person at a table | Anonymous; the table's QR token maps to a table session |
| Cozinha | Kitchen tablet | Shared staff login [C] |
| Sala | Floor tablet | Shared staff login [C] |
| Gerente | Manager | Shared staff login [C]; can do things the others can't [C] |

| Capability | Guest | Cozinha | Sala | Gerente |
| --- | --- | --- | --- | --- |
| Read menu, prices, availability | Yes | Yes | Yes | Yes |
| Send a round / read own table's rounds | Own session | — | — | — |
| See and advance rounds (Começar / Servido / Desfazer) | — | Yes | — | Yes |
| Seat and free tables (Sentar / Libertar) | — | — | Yes | Yes |
| See today's bookings, mark arrived | — | — | Yes | Yes |
| Cancel a booking, mark no-show manually | — | — | — | Yes |
| Mark a dish unavailable | — | Yes | — | Yes |
| Read and archive contact messages | — | — | — | Yes |
| Rotate a table's QR token | — | — | — | Yes |

[A] matrix proposed 12 Dec, not contested. Enforced by RLS on a `staff_role` claim (custom
access token hook) and in security-definer functions, never only in the UI.

## 4. Functional rules

From the decisions log and handoff [C]:
- Same-day bookings only; max 4 people online; 15 bookable + 5 walk-in tables; no-show at +15 min (pg_cron).
- Hours 12–15 and 19–23; last arrival 14:00 / 21:30 [A, example in handoff].
- No limit on dishes per round, no waste fee; guests don't enter party size; staff charge at the till (handoff Q1–Q2, design defaults).
- Drinks show in "A minha mesa" and go to the till, **not** to the kitchen (handoff Q3, design default).
- A table session opens on the first round or on "Sentar", and closes on "Libertar mesa".
- Booking race: two people on the last table → exactly one succeeds (`create_reservation` RPC with an advisory lock per slot).
- 30-minute arrival slots; Livre / Quase cheio / Esgotado thresholds configurable. Confirmado shows a booking code and a cancel link (manage token).

Decided in discovery [C]:
- **Reservation personal data** (name, phone, note) is removed **2 days after the booking date** by pg_cron. [A] The row is anonymised, not deleted, so availability history stays consistent (Q7).
- **Contact messages** are deleted **30 days** after they arrive.
- Times stored as `timestamptz`; business timezone **Europe/Lisbon** for "today", slots and no-show checks.

## 5. Frontend

| Area | Decision | Why |
| --- | --- | --- |
| Framework | Next.js App Router, React, TypeScript strict | NortBrand standard; server-rendered marketing pages for SEO and Lighthouse ≥ 90 |
| UI | Tailwind v4 with `handoff/tokens.css`, shadcn/ui (Radix), Lucide, Sonner | Tokens generated from Figma; one theme, no dark mode |
| Fonts | `next/font/google`: Shippori Mincho (400, 500), Jost (400, 500, 600), Latin + Latin-ext | Design direction |
| Motion | Motion (`motion/react`); GSAP + ScrollTrigger only for desktop O salão, lazy at ≥ 1024 px (ADR); koi pond as a plain rAF loop | motion-spec v0.7 |
| Forms | React Hook Form + Zod, same schemas on the server | Booking and contact forms |
| Data | Server Components fetch; Server Actions mutate; Supabase Realtime only where live updates are needed | No client data-fetching library |
| State | Local + URL state (`#category` on /cardapio, booking step). No global store | Simple flows |
| QR sheet | Server-rendered A4 print page of table QR codes (`qrcode` package) | Demo cards printed on A4 [C]; real card design later |

Breakpoints from Figma: 390, 768, 1024, 1440.

## 6. Backend

**Supabase** is selected because the product needs relational data with integrity (tables, sessions, rounds, bookings), row-level security for anonymous guests vs three staff roles, Realtime for the kitchen and live availability, scheduled jobs (no-shows, retention, keep-alive) and staff authentication, with a small operational footprint for a four-week build.

| Concern | Decision |
| --- | --- |
| Database | PostgreSQL; every change as a migration in `supabase/migrations` |
| Writes | Guests: Server Actions validate token, session and items, then call security-definer functions. Staff: RLS by role |
| Rate limit | Round submits per session, booking attempts per IP, contact form per IP (Postgres table) |
| Realtime | Kitchen ← rounds; guest "A minha mesa" ← own rounds; Sala ← table state; website availability ← tables/bookings |
| Scheduled jobs (pg_cron) | No-show at +15 min; reservation anonymisation (2 days); contact purge (30 days); keep-alive while on Free |
| Storage | Public bucket for menu photos (or `public/` for the demo) [A] |
| Edge Functions | Not used |

## 7. CMS

**Not required now** (Sanity not approved). Menu and prices live in Supabase and are seeded from the Figma example dishes. With NortBrand maintaining the site [A], menu changes go through NortBrand until an admin UI is scoped.

## 8. Authentication and security

| Topic | Decision |
| --- | --- |
| Staff auth | Supabase Auth email + password, three shared accounts (`cozinha`, `sala`, `gerente`); role in `staff_profiles`, exposed as a JWT claim |
| Guest access | No account. `qr_token` (random, ≥ 128 bits) per table, rotatable by Gerente; server checks it on every request |
| Data sensitivity | Personal: booking name, phone, note; contact name, email, message. Retention per §4 |
| GDPR | Privacy page and booking/contact wording before launch [?: text from client or NortBrand draft] |
| Secrets | Service-role key server-only; CI bundle check fails if it reaches client output |
| Input | Zod at every boundary (forms, Server Actions, URL params, env vars) |
| Abuse | Rate limits (§6); honeypot on the contact form [A] |
| Headers | CSP, HSTS, frame-ancestors none, Referrer-Policy |

## 9. Data model

Single tenant, one restaurant. Reservations follow `reservations-technical-spec.md` with the decisions-log overrides.

```
menu_categories   (id, slug, name, position)
menu_items        (id, category_id, name, description, type: incluido|extra|bebida,
                   price_cents?, photo_path, is_available, position)
tables            (id, label, seats, is_bookable, qr_token unique, qr_rotated_at)
table_sessions    (id, table_id, opened_at, opened_by: guest|staff, closed_at?)  one open session per table
rounds            (id, session_id, number, status: sent|preparing|served, note?,
                   sent_at, started_at?, served_at?, unique (session_id, number))
round_items       (id, round_id, menu_item_id, qty, price_cents_at_order)
reservations      (per reservations-technical-spec §5, no business_id: arrival_at, party_size ≤ 4,
                   guest_name?, phone_e164?, email?, notes?, status, table_id?, source: web|staff|phone,
                   manage_token_hash, consent_at, anonymised_at?)
slot_availability (public, no personal data; recomputed by trigger; the only public Realtime channel)
restaurant_settings (hours, last arrival, slot length, online party max — seed data, no UI)
staff_profiles    (user_id, role: cozinha|sala|gerente)
contact_messages  (id, subject, name, phone, event_date?, party_size?, email?, message, consent_at,
                   created_at, archived_at?)  purged after 30 days
rate_limits       (key, window_start, count)
```

Indexes on every foreign key, `rounds (status, sent_at)`, `reservations (slot_start)`, partial unique index on open `table_sessions`.

## 10. Email and notifications

No email for the demo or the launch [A]: bookings confirm on screen, contact messages appear in the staff app, the kitchen is notified in the panel with sound. No business mailbox yet [C]. SMS is a post-launch decision (handoff Q6). Resend only if a launch requirement appears.

## 11. Payments

**None online.** Guests pay at the till [C]. Recorded as ADR-006.

## 12. Integrations

Sentry (errors, §17). Map on /contactos: static image vs embed [?, design]. Uber Eats / Bolt Food: outbound links only, logos missing (design).

## 13. Hosting, domain and infrastructure

```
GitHub — KennedyNvsf/sushiking (lead's personal account), **public** [C]
   └─ GitHub Actions (PR checks)
Vercel — NortBrand Pro team [C]
   ├─ preview per PR
   └─ stable demo alias (<project>.vercel.app) for the A4 QR sheet
Supabase Free [C] — one project for the demo (+ local via CLI)
Sentry — free tier [C]
```

| Topic | Decision |
| --- | --- |
| Environments | Local (Supabase CLI), Preview (Vercel per PR), Demo (stable Vercel alias), Production from M6 |
| QR codes | Demo QR sheet points at the stable alias; printed on A4 for the demo only [C]. Real cards are designed and printed after the domain exists |
| Domain | None now [C]. **Needed for launch** — name and registry check (DNS.pt) by 4 Jan [?] |
| Production | Supabase Pro for production (no pausing, daily backups) [A, recommended]; account ownership at launch [?] |
| TLS | Vercel-managed |

## 14. Performance

Lighthouse mobile ≥ 90 performance, ≥ 95 accessibility on Home and /mesa. Hero ≤ 250 KB, AVIF/WebP via `next/image`. GSAP and the O salão frames load only on desktop. A round reaches the kitchen in about one second.

## 15. Accessibility

WCAG 2.2 AA. Keyboard and screen-reader pass on booking and ordering; labels on every input; 3 px gold ring on `:focus-visible`; `prefers-reduced-motion` on every animated section; no motion in the staff app.

## 16. Testing and CI

| Layer | Tool | Covers |
| --- | --- | --- |
| Unit | Vitest | Availability and slot logic (Lisbon time, DST), round totals, schemas |
| Database | pgTAP | RLS per role and guest, booking race on the last table, token rotation, retention jobs |
| E2E | Playwright + axe | Book → seat → order → kitchen → clear → availability; 390/768/1024/1440; reduced motion |
| Manual | Real phones at the restaurant before the demo | QR scan, kitchen sound on the tablet |

CI on every PR: typecheck, lint, format:check, unit, build, bundle secret check. Database tests when `supabase/**` changes; E2E before each milestone merge.

## 17. Observability

Vercel and Supabase logs; Supabase advisors each milestone. **Sentry free tier** [C] for client and server errors, PII scrubbed (no booking names, phones or messages in events). No analytics.

## 18. Repository

Single Next.js app, no monorepo (no shared code with another app):

```
sushiking/
├─ src/app/            (site)/, mesa/[token]/, staff/(sala|cozinha|reservas|mensagens)/
├─ src/features/       reservar/, cardapio/, qr/, staff/, contactos/
├─ src/components/ui/  shadcn primitives styled with tokens
├─ src/content/        Portuguese strings per route
├─ supabase/           migrations, seed (demo data only), tests
├─ docs/               brief, design/, adr/, guides/, tech-debt.md, go-live.md
└─ .claude/skills/
```

pnpm. Branches per nb-se 100.1; `main` protected after the first CI run.

## 19. Dependencies

Core: next, react, typescript, tailwindcss, shadcn/Radix, lucide-react, motion, sonner, zod, react-hook-form, @supabase/supabase-js, @supabase/ssr.
Additional, justified: `gsap` (O salão only, ADR), `qrcode` (A4 QR sheet), `@sentry/nextjs` (error tracking), Vitest, Playwright, @axe-core/playwright. Not used on purpose: global state library, client data-fetching library, ORM, Sanity, Resend.

## 20. Architecture decisions (ADRs)

| ADR | Decision |
| --- | --- |
| 001 | One Next.js app for site, guest QR app and staff app |
| 002 | Supabase (Postgres, Auth, Realtime, pg_cron); rule-bearing writes via security-definer functions |
| 003 | Anonymous guests via per-table rotatable QR token + server-validated table sessions |
| 004 | Shared staff logins with three roles enforced by RLS |
| 005 | Hosting: NortBrand Vercel Pro team; Supabase Free until production |
| 006 | Payments: none online |
| 007 | GSAP limited to desktop O salão, lazy-loaded |
| 008 | Personal data retention: bookings 2 days after date, contact messages 30 days |

## 21. Service plans and costs

| Service | Plan now | Risk | Review by |
| --- | --- | --- | --- |
| Vercel | NortBrand Pro team (existing) [C] | None for the demo | Launch ownership decision, 4 Jan |
| Supabase | Free [C] | Pauses after a week without activity; 2 active free projects per org | Keep-alive + resume check on T−1 (10 Jan); Pro for production by 13 Jan |
| GitHub | Lead's personal account, **public** repo [C] | Public: no secrets, no personal data, no client-private material in the repo; repo depends on one person's account | Visibility reviewed on the go-live checklist; transfer at handoff |
| Sentry | Free [C] | Event quota | After launch |
| Domain | None | Launch blocked without it | 4 Jan |

## 22. Maintenance

NortBrand maintains the product after launch [A, lead: "assume yes"]: bug fixes, dependency and security updates, monitoring, menu and price changes. Terms to agree with the client before go-live.

## 23. Risks

| Risk | Impact | Response |
| --- | --- | --- |
| 4 weeks to demo, 2 of them holidays | Demo slips | Demo scope fixed (§2); stretch work moved to launch; weekly milestone check |
| Launch 7 working days after the demo | Feedback, domain, privacy, production and Sala/Reservas collide | Domain and production decisions by 4 Jan; feedback triaged the day after the demo |
| Supabase Free pause | Demo fails to load | Keep-alive job; resume check 10 Jan |
| Contact "Mensagens" view not in Figma | UI invented | Ask design; until then built from staff components, logged as design gap |
| Example menu, phone, closing days | Wrong data at launch | Client supplies real data by 13 Jan |
| Missing assets (delivery logos, map, logo originals) | Placeholders at launch | Design/client by 13 Jan |
| Shared staff logins | No individual accountability | Accepted for demo and launch; revisit if staff grows |
| Repository on one person's GitHub account | Access lost if that account is unavailable; harder handoff | Add a second admin collaborator; transfer at handoff |

## 24. Open questions

| # | Question | Needed by | Owner |
| --- | --- | --- | --- |
| Q1 | Domain name and who registers it (client-owned) | 4 Jan | Lead → client |
| Q2 | Production account ownership (Vercel/Supabase client-owned or NortBrand-held, transfer later) | 4 Jan | Lead |
| Q4 | Privacy text | 13 Jan | Client / NortBrand draft |
| Q5 | Real menu, extra prices, phone, closing days, last arrival times | 13 Jan | Client |
| Q6 | Under-5s free? (handoff Q4) | 13 Jan | Client |
| Q7 | Booking rows: anonymise vs delete after 2 days | M3 | Lead |
| Q9 | Maintenance terms | Go-live | Lead ↔ client |

Resolved 12 Dec: Q3 GitHub → `KennedyNvsf/sushiking`; Q8 Sentry → free tier.

Design docs snapshot (12 Dec) in the repo at `docs/design/`. The 20 issues in `docs/design/github-issues.md` are approved and are created in milestones M1–M6 (§25). Issue 11 changes: the contact form is stored (§4).

## 25. Milestone plan

| Milestone | Dates | Tickets | Exit criteria |
| --- | --- | --- | --- |
| **M1 Foundation** | 14 – 18 Dec | 1, 2, 3 + test harness, ADRs | Shell at 390/1024/1440; CI green; preview deploys |
| **M2 Website** | 16 Dec – 8 Jan | 4, 5, 6, 7, 11 (+ contact schema) | All public pages match Figma; contact saves |
| **M3 Reservations** | 17 Dec – 6 Jan | 8, 9, 10 | Booking end to end; race test passes |
| **M4 QR ordering and kitchen** | 4 – 9 Jan | 12, 13, 14, 15, 16 + staff roles, Mensagens, A4 QR sheet | Round from a phone reaches the kitchen in ~1 s |
| **M5 Demo** | 7 – 11 Jan | 19, 20 (demo pass), resume check | Client demo Mon 11 Jan |
| **M6 Launch** | 12 – 31 Jan | 17, 18, Gerente actions, domain, privacy, production, feedback | nb dev §104 checklist; launch Sun 31 Jan |

## 26. Definition of Ready — status

| Item | Status |
| --- | --- |
| Business, product, users, roles, workflows, scope | Done |
| Design handoff | Done (v1.0); gaps: Mensagens view, delivery logos, map, logo originals |
| Data, backend, CMS, auth, security | Done (this brief) |
| Integrations, email, payments | Done: Sentry only; no email; no payments |
| Hosting, environments | Done for demo; production Q1–Q2 open (4 Jan) |
| Testing, performance, accessibility, observability | Done |
| Stage 00 | Dates checked (demo Mon 11 Jan, launch Wed 20 Jan, moved to Sun 31 Jan on 18 Dec); no domain yet; no client accounts; nothing to buy before the demo |
| Maintenance | Assumed NortBrand (Q9) |
| Repository | `KennedyNvsf/sushiking`, local `C:\dev\sushiking` |
| `CLAUDE.md` | Produced from the template, 12 Dec 2026 |

**Ready for Development: brief approved by the lead on 12 December 2026.**

---

## Addendum · 21 December 2026: scope change

The client is going ahead with **the website and live same-day reservations**; **QR table
ordering is a separate, later scope** (lead, 21 Dec). Everything above about QR ordering, the
guest phone app, the koi pond, the Cozinha panel and the Sala floor view stays as the design and
architecture for that later scope, not as launch commitments.

| Topic | This phase (demo 11 Jan, launch 31 Jan) | Later scope |
| --- | --- | --- |
| Website | Home, Preços, Cardápio, Reservar, Contactos, legal pages | — |
| Bookings | Online same-day booking, cancel link, no-shows, rate limits | — |
| Staff app | Login, Reservas (Chegou / Não veio / Desfazer, phone bookings), Mensagens | Cozinha panel, Sala floor view |
| Roles (ADR-004) | `gerente`, `sala` | `cozinha` |
| Guests at the table (ADR-003) | — | QR token, table sessions, rounds |
| Data | menu, tables, reservations, availability, contact messages, rate limits, staff profiles | table sessions, rounds, round items, QR tokens |

Availability counts bookings only; adding live table occupancy waits for table sessions (QR
scope, tech-debt #45). Tickets: M5 Demo and M6 Launch hold the work of this phase (CLAUDE.md,
Project); #12–#15 sit in the milestone "QR ordering (future scope)".
