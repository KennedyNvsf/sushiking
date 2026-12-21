# Booking: actions, live availability, cancel link and no-shows

How a booking moves from the website into the database and back (tickets #9 and #10). The data
model, availability maths and the day lock are in [database.md](database.md#reservations-ticket-8).

## Files

```
src/features/reservar/slots.ts             Slot type, slotsFor(), nearestFree() (pure, unit-tested)
src/features/reservar/schema.ts            bookingSchema (shared by the form and the action), RPC args
src/features/reservar/queries.ts           getTodaySlots(), getBookingByToken() (server)
src/features/reservar/actions.ts           createReservation(), cancelReservation() (Server Actions)
src/features/reservar/use-live-slots.ts    useLiveSlots(initial): Realtime-backed slots (client)
src/features/reservar/manage-link.ts       manageLink(token) → /reservar/gerir?t=…
src/features/reservar/manage-booking.tsx   the manage page body (server)
src/features/reservar/cancel-booking.tsx   "Cancelar reserva" (client)
src/app/(site)/reservar/gerir/page.tsx     the manage page: static shell, booking streamed in
src/lib/phone/e164.ts                      phone → E.164 (shared with Contactos)
src/lib/security/client-key.ts             SHA-256 of the IP per purpose, for rate limits
src/lib/time/lisbon.ts                     lisbonToday(), lisbonTime()
supabase/migrations/20261221120000_booking_actions.sql
```

## Booking (createReservation)

1. The form (#10) sends `{ arrivalAt, partySize, name, phone, email, notes, consent, website }`.
2. The action validates with `bookingSchema` (1–4 people, E.164 phone, consent, notes ≤ 300).
   A filled honeypot returns the generic failure and books nothing.
3. It calls `create_reservation(..., p_client_key)` with the anon key. In one transaction the
   database counts the rate limits (5 per client per 10 minutes, 3 per phone per day, 60 per
   hour in total), locks the day, re-checks capacity and inserts.
4. Results the UI handles:
   - `ok`: `code` and `manageToken`. Show the code; link to `manageLink(manageToken)`. The token
     is never stored in plain text and can't be recovered, so Confirmado is the only place it
     appears.
   - `full`: the slot filled while the guest was typing; `alternatives` holds the 2 nearest
     free slots for the same party (empty when the day is full for that size).
   - `invalid` with `fields`: show the field errors (`arrivalAt` when the slot has passed).
   - `rate_limited`, `failed`: a message with the phone number.
5. Sentry receives only the Postgres error code, never the message (it could quote a name).

A failed call rolls back its own rate-limit count (it is one transaction), so the limits count
successful bookings: the abuse that matters is someone filling the room.

## Live availability (useLiveSlots)

The page server-renders `getTodaySlots()`; the client hook subscribes to Realtime changes on
`public.slot_availability` and refetches the day's 44 rows (debounced 250 ms) after any change,
when the subscription (re)connects and when the tab becomes visible again. `live` is false while
disconnected so the UI can say the times may be out of date. The refresh in the database only
touches rows whose values changed, so a booking sends a handful of events, not 88.

## The manage link (/reservar/gerir?t=…)

`reservation_by_token` returns code, time, party, status and the **first name only**; the page
shows them and, while the booking is confirmed and not started, "Cancelar reserva"
(`cancel_reservation`). Unknown, malformed or expired links (data is removed 2 days after the
visit) get an explanation. The page is `noindex`; the referrer policy keeps the token from
leaking to other sites. The token is a query parameter so the path stays static: the site shell
reads `usePathname()`, which a dynamic segment would turn into request-time data.

## No-shows

pg_cron `mark-no-shows` runs every minute: a confirmed booking still not seated 15 minutes after
its arrival (`no_show_grace_min`) becomes `no_show`. The update fires the availability refresh,
so the table is offered again within the minute. Undoing a no-show is staff work (#17).

## The /reservar flow (ticket #10)

Figma: Hora 97:299, Dados 97:380, Confirmado 97:483, mobile 97:608 with the sheets 27:230 and
27:261. Motion: motion-spec §5.

```
src/app/(site)/reservar/page.tsx          static shell; the flow streams in (connection + getTodaySlots)
src/features/reservar/reservar-flow.tsx   state (step, service, party, time, booking) and layout
src/features/reservar/hora-picker.tsx     step 1: service toggle, party stepper, slots, Continuar
src/features/reservar/slot-picker.tsx     the slots as a native radio group (Figma 22:61)
src/components/ui/party-stepper.tsx       1–4 people, a spinbutton with 56 px buttons (22:86)
src/features/reservar/details-form.tsx    step 2: React Hook Form + bookingSchema, createReservation
src/features/reservar/confirmation.tsx    Confirmado: ring + check, rows, calendar, manage link
src/features/reservar/booking-sheet.tsx   phones/tablets: Dados and Confirmado in a bottom sheet
src/features/reservar/calendar.ts         the .ics, built in the browser
src/features/reservar/use-now.ts          a clock that ticks every 30 s from the server's time
src/app/dev/reservar/page.tsx             showcase: sample slots, Realtime off, sample Confirmado
```

**Runtime.** The page is `◐`: the section shell is static and `<Flow>` streams in behind a
skeleton after `connection()` (request time) reads today's slots. The flow keeps them live with
`useLiveSlots` and drops times as they pass (`useNow`).

1. **Hora.** Almoço / Jantar (Segmented; a service with no future slot shows "Terminou" and is
   disabled; if lunch ends with the page open, the flow moves to dinner). Party 1–4 (the "+" stops
   at 4; the hint gives the phone for bigger groups). Slots for that party and service; Esgotado is
   disabled and struck through. If the chosen slot turns Esgotado live, an alert offers the 2
   nearest free slots. Continuar is enabled only with a free slot chosen.
2. **Dados.** Desktop: the right panel slides to the form (x ±24 px, 240 ms) and the left column
   becomes "Quase lá."; focus moves to that heading. Phones and tablets: a bottom sheet (400 ms in,
   280 ms out, drag or flick down to close). `createReservation` results: `full` shows the
   alternatives above the button; `invalid` on the time sends the guest back to step 1; field
   errors land on their fields; rate limit or failure shows a toast with "Tentar".
3. **Confirmado.** The ring draws (700 ms), the details stagger in (50 ms). The code, the day and
   time, party, name and address; "Adicionar ao calendário" downloads an .ics made in the browser;
   "Gerir ou cancelar reserva" links to `/reservar/gerir?t=…`, with a note to keep it (the token
   exists only on this screen).

**No layout jump.** Step 1 renders the same responsive markup on the server and the client (the
desktop panel is CSS from 1024 px); only Dados and Confirmado choose panel or sheet after
hydration.

**Showcase.** `/dev/reservar` (404 in production) renders the real flow with six sample slots
from the next half hour and Realtime off, plus a sample Confirmado, so every state can be checked
and tested at any hour (`e2e/reservar.spec.ts`). Submitting there books nothing: the sample times
aren't real slots, so the action answers "invalid" and the flow returns to step 1.

## How to extend

- **Another step or field:** add it to `bookingSchema` (and the RPC), then to `DetailsForm`.
- **A new limit:** change the `hit_rate_limit` calls in `create_reservation` (new migration) and
  `040_booking_actions.test.sql`.
