# Booking: actions, live availability, cancel link and no-shows

How a booking moves from the website into the database and back (ticket #9). The data model,
availability maths and the day lock are in [database.md](database.md#reservations-ticket-8);
the /reservar screens come with #10.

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

## How to extend

- **#10 (the flow):** render `useLiveSlots(await getTodaySlots())`, filter with `slotsFor`, submit
  with `createReservation`, and handle the four result kinds above.
- **A new limit:** change the `hit_rate_limit` calls in `create_reservation` (new migration) and
  `040_booking_actions.test.sql`.
