# Sushi King — Reservations: Product and Technical Spec

Version 0.1 · 11 Dec 2026 · Status: **proposed. Needs approval from Kennedy and the dev team**
Stack: Next.js (App Router) · Supabase (Postgres, RLS, Realtime, pg_cron, Edge Functions) · Vercel
Related: `design-direction-brief.md`, `motion-spec.md`

Legend: **[C]** confirmed by Kennedy · **[D]** decision proposed by design + engineering · **[A]** assumption to confirm

---

## 1. Rules from the restaurant [C]
- About **20 tables**.
- Services: **lunch 12:00–15:00**, **dinner 19:00–23:00**. Guests have **no time limit** at the table.
- Bookings **confirm automatically** when a table is available.
- Staff **clear a table in a dashboard** when guests leave, and the website **syncs automatically**.
- **No-show:** if the guest hasn't arrived **15 min** after the booked time, the booking is released.
- Takeaway is **not** on the website as ordering: it's information only, with links to Uber Eats and Bolt Food.

## 2. The core problem, and how we model it [D]
No time limit means we can never know for certain when a table frees up in the future. So the system uses **two layers**:

| Layer | What it answers | Source of truth |
|---|---|---|
| **Live table state** | "Which tables are free *right now*?" | Staff dashboard + QR ordering sessions (realtime) |
| **Arrival-slot capacity** | "Can I book 4 people for Saturday at 20:00?" | Reservations + configurable capacity rules |

**Arrival slots:** every 30 min inside a service (12:00, 12:30 … last arrival). Guests book an *arrival time*, not a duration.

**Availability for a slot** = bookable tables for that party size
− tables reserved by bookings still expected to be seated at that time (forecast uses `est_stay_min`, for calculation only and never shown or enforced on guests)
− **walk-in reserve** (tables never bookable online)
− *(only for slots within the next ~90 min)* tables that are **occupied right now**, from live state

Displayed as **Livre** (≥3 tables left) · **Poucos lugares** (1–2) · **Esgotado** (0). Thresholds are configurable.

**Why tables, not covers:** a 4-seat table holds 2 or 4 guests, so the real constraint is tables. Guests are matched to tables with `seats ≥ party_size`, smallest fit first.

**Settings (per restaurant, editable in admin):**
| Setting | Proposed default | Why |
|---|---|---|
| `slot_interval_min` | 30 | Readable choice; matches typical arrival spread |
| `last_arrival` | lunch 14:00 · dinner 21:30 [A] | Leaves time to eat before close |
| `est_stay_min` | 100 [A] | Forecast only; tune from real session data after launch |
| `walkin_reserve_tables` | 6 of 20 [A] | Protects walk-ins and long-staying guests; avoids promising tables we can't deliver |
| `max_party_online` | 8 [A] | Larger groups call; they need tables joined by staff |
| `no_show_grace_min` | 15 [C] | |
| `hold_window_min` | 15 | Table shows as *Reservada* on the floor view 15 min before arrival |

`est_stay_min` and the walk-in reserve are the two dials that balance "never overbook" against "don't look full when we aren't". Data from the QR sessions (opened and closed times) will tell us the real average stay within a few weeks.

## 3. Walk-ins: how the floor stays in sync [D]
Three things keep table state live, with no extra work for staff:
1. **QR ordering opens the table automatically.** When guests at a free table scan and send their first round, a `table_session` opens and the table becomes *Ocupada*. Most walk-ins sync themselves this way.
2. **"Sentar" (one tap) on the floor view.** Staff seat a walk-in or an arriving booking before anyone has ordered. Arriving bookings are matched to a table here.
3. **"Libertar mesa" (one tap)** closes the session after payment. The table becomes *Livre*, and availability on the website updates within about a second. [C]

The **floor view** (Sala) lives in the same staff app as the kitchen panel. It's a tablet grid of 20 tables, each *Livre / Reservada (19:30, 4p) / Ocupada (1h12)*, plus today's booking list with **Chegou** (arrived) and **Não veio** (no-show).
Phone bookings: staff add them from the same screen (`source = phone`), so they count against capacity like web bookings.

## 4. No-show and lifecycle [C + D]
```
confirmed ──(Chegou / Sentar)──▶ seated ──(Libertar mesa)──▶ completed
    │                                          
    ├──(guest cancels via link)──▶ cancelled
    └──(arrival + 15 min, not seated)──▶ no_show   ← pg_cron, every minute
```
- Releasing a no-show frees capacity immediately and pushes the change to the website.
- Staff can undo a no-show within the service (a guest arrives late) if a table is still free.

## 5. Notifications: decision [D, needs budget OK]
| Channel | Reach in PT | Cost and setup | Verdict |
|---|---|---|---|
| On-screen confirmation + booking code + add-to-calendar | Everyone | None | **Always** |
| **SMS** | Everyone with a phone (phone is already required) | Per-message cost; sender-name registration | **v1: confirmation + reminder 2h before, with a cancel link** |
| Email | Lower open rate, optional field | Low cost (transactional email API) | **v1 optional**, only if the guest gives an email |
| WhatsApp Business | Very high in PT | Meta business verification, template approval, per-conversation cost, longest setup | **v2**, once the restaurant is verified |

**Why SMS first:** the 15-minute no-show rule only works if guests remember. A reminder with a one-tap cancel link frees tables early instead of 15 minutes late.

**Architecture (provider-agnostic, per NortBrand standard):**
`reservation.created / .cancelled / .reminder_due / .no_show` → rows in a `notification_outbox` table (written inside the same transaction as the booking) → an Edge Function, triggered by a webhook plus a pg_cron retry, sends via the provider adapter and records status. Switching SMS to WhatsApp later is a config and adapter change, not a rewrite.
**Open:** provider choice and monthly budget, for the dev team to propose with real quotes.

## 6. Data model (sketch for migration review)
Multi-tenant by `business_id` on every table, as standard, even for one restaurant.
- `restaurant_tables` (existing) **+** `seats smallint`, `zone text`, `bookable_online bool`, `sort_order`
- `service_periods`: business_id, weekday, name (`lunch` | `dinner`), opens_at, closes_at, last_arrival (local `time`)
- `closures`: business_id, date, reason (holidays, private events)
- `reservation_settings`: one row per business (fields in §2)
- `reservations`: id, business_id, arrival_at `timestamptz`, party_size, guest_name, phone_e164, email null, status enum(`confirmed`,`seated`,`completed`,`cancelled`,`no_show`), table_id null (set at seating), source enum(`web`,`staff`,`phone`), manage_token_hash, consent_at, created_at, updated_at
- `table_sessions` (existing) **+** `reservation_id` null. Live occupancy = an open session.
- `slot_availability` (public, **no personal data**): business_id, date, arrival_at, party_band, tables_left, status. Recomputed by trigger on reservations and table_sessions changes; this is what the website reads and subscribes to.
- `notification_outbox`: id, business_id, event, reservation_id, channel, status, attempts, last_error, send_after

Timezone: all instants stored as `timestamptz`; slots are generated in **Europe/Lisbon** (DST-safe) from `service_periods`.

## 7. Correctness and security
- **Concurrency:** guests can't insert into `reservations`. Booking goes through one RPC, `create_reservation(...)`. It takes a transaction-level advisory lock on (business, date, arrival slot), recomputes capacity, then inserts, so two people can't take the last table at the same instant. A database check also blocks capacity going below zero.
- **RLS:** `reservations` has no anonymous access at all. Staff read and write only within their business; guests manage a booking only through the signed manage token (cancel only). `slot_availability` allows public read, contains no personal data, and is the only Realtime channel exposed to the public site.
- **Abuse:** rate limiting per IP and per phone, a honeypot field, and optional Cloudflare Turnstile if spam appears. Phone validated as E.164 (PT default +351).
- **Validation:** schema validation on every Server Action and RPC input (party size 1–`max_party_online`, slot exists, not in the past, not on a closure).
- **GDPR:** consent checkbox with a short notice; personal data purged or anonymised N days after the visit [A: 90 days]; guests can cancel via link.
- **Tests:** availability maths (slot edges, DST, last arrival, reserve), concurrent-booking race, no-show cron, RLS (anon can't read reservations; cross-business denial).

## 8. Guest flow (website)
`Reservar` → **date** (next 30 days, closures greyed) → **party size** (1–8; "9+ ligue-nos") → **time slots** (live status, updates in place) → **details** (name, phone, optional email, consent) → **confirmed** (code, add-to-calendar, manage link).
If a chosen slot fills while the guest is typing, the submit fails gracefully with the 2 nearest free slots offered inline.

## 9. Open questions
1. **Largest party size online.** We assume 8. Can tables be joined for bigger groups?
2. **Seats per table** (2/4/6?), and which tables can be booked online.
3. **Last arrival times**: are 14:00 and 21:30 right?
4. **Walk-in reserve**: is it OK to keep ~6 tables off the website?
5. **Notification budget**: SMS for v1, WhatsApp for v2?
6. Who uses the floor view: a host tablet at the entrance, or the same tablet as the kitchen?

## 10. Proposed tickets (for approval before any are created)
|DATABASE| Reservation schema, settings, closures, migrations · |DATABASE| Availability function + slot_availability trigger + RLS + tests · |DATABASE| create_reservation RPC with advisory lock + race test · |BACKEND| No-show pg_cron job + outbox + notification Edge Function (provider adapter) · |FRONTEND| Reservation flow (website) · |FRONTEND| Floor view (Sala) in staff app · |FRONTEND| Admin: services, closures, settings · |SECURITY| Rate limiting, Turnstile, GDPR retention job · |TEST| E2E booking → seat → clear → website update
