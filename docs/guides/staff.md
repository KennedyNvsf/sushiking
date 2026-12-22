# The staff app

The staff side of the site (#16; Reservas #17, Mensagens #52): shared logins for Gerente and
Sala, one shell, no motion. Roles and the token hook are in
[database.md](database.md#staff-accounts-and-the-role-claim-ticket-50).

## Files

```
src/proxy.ts                          refreshes the session on /staff; signed out → /staff/entrar
src/app/staff/layout.tsx              noindex; no site header or footer
src/app/staff/entrar/page.tsx         the login page
src/features/staff/sign-in-form.tsx   the form (useActionState + the signIn Server Action)
src/features/staff/actions.ts         signIn, signOut
src/features/staff/session.ts         getStaffSession(): signed_out | no_role | staff (+ role)
src/app/staff/(app)/layout.tsx        the signed-in shell: top bar (Figma 137:345), role, Sair
src/features/staff/staff-tabs.tsx     the tabs the role may open
src/app/staff/(app)/reservas|mensagens/page.tsx   the sections (#17, #52)
src/content/staff.ts                  every string
```

## Runtime flow

1. **Every /staff request** passes `src/proxy.ts`. It builds a Supabase server client over the
   request's cookies and calls `getClaims()`, which verifies the token and refreshes it when it
   has expired (new cookies go on the response, and on a redirect too). No session and not on
   the login page → redirect to `/staff/entrar?next=<where they were going>`; signed in and on
   the login page → `/staff`. The public site never runs it (matcher: `/staff` only).
2. **Login.** The form posts to `signIn` (a Server Action): Zod checks the fields, then
   `signInWithPassword`. Any wrong credential gives one message ("Email ou palavra-passe
   incorretos."), so the form never reveals whether an email exists; Supabase Auth rate-limits
   attempts. Success redirects to `next`, accepted only when it is a `/staff` path (no open
   redirect).
3. **The shell** (`(app)/layout.tsx`) reads `getStaffSession()` inside a Suspense boundary
   (cookies are request-time data). Signed out → login; a valid login without a profile →
   "Sem acesso" with Sair; staff → the top bar with the tabs for that role (Gerente: Reservas,
   Mensagens; Sala: Reservas), the role and Sair.
4. **The sections** check the role again on the server (Mensagens → 404 unless Gerente). The UI
   only chooses what to show: every query is enforced by RLS on `staff_role`.

## Creating logins

`STAFF_PASSWORD=… pnpm staff:create --email … --role sala|gerente --name …` (database guide).
On the demo and production projects only with the lead's approval, and only after their Auth
settings have the token hook on and sign-up off (tech-debt #52).

## How to extend

- **A new section:** add it to `SECTIONS` in `session.ts` for the roles that see it, a label in
  `src/content/staff.ts`, a page under `src/app/staff/(app)/`, and its own role check.
- **Another role** (Cozinha with the QR scope): the enum and hook in a migration, then
  `STAFF_ROLES` and `SECTIONS`.

## Reservas (ticket #17)

Figma 137:343 (laptop) and 137:720 (tablet). Today's bookings for one service, the row actions
and the phone-booking form.

```
src/app/staff/(app)/reservas/page.tsx              loads today's bookings and the bookable tables
src/features/staff/reservas/bookings.ts            the rules: status shown, actions per role, service, summary (unit-tested)
src/features/staff/reservas/queries.ts / rows.ts   server reads; row mapping shared with the live hook
src/features/staff/reservas/use-live-bookings.ts   Realtime on reservations, refetch on change
src/features/staff/reservas/actions.ts             setBookingStatus, createPhoneBooking (Server Actions → #51 functions)
src/features/staff/reservas/reservas-screen.tsx    the list, the service toggle, the side panel / dialog
src/features/staff/reservas/phone-booking-form.tsx the phone form (staff_slots for any party size)
src/features/staff/reservas/booking-status.tsx     the Booking status tag (136:22)
src/app/dev/staff-reservas/page.tsx                showcase with sample bookings (404 in production)
```

### Runtime flow

1. **The page** (dynamic, inside Suspense) reads the session, today's bookings (as the staff
   member, so RLS applies) and the number of bookable tables, then renders the client screen.
2. **The list** keeps the server's rows and subscribes to Realtime changes on `reservations`.
   Realtime applies the table's RLS to each subscriber, so only Sala and Gerente receive rows. On
   any change it refetches the day (debounced 200 ms), and again when the tab comes back.
3. **What a row shows** comes from `bookings.ts`: Confirmada, A chegar (30 min before), Atrasada
   (after the time), Sentada, Não veio, Cancelada; the notes column falls back to "Atrasada N min"
   or "Libertada às HH:MM". Not-active rows are faded.
4. **Actions**: Chegou on a confirmed booking; Não veio only for Gerente and only after the time;
   Desfazer on Sentada and Não veio. A click calls `setBookingStatus`, which calls the #51
   function as the signed-in member; the database checks the role, the status and (for undoing a
   no-show) that the table is still free. The list refreshes at once; the statement trigger
   refreshes public availability in the same transaction, so the website sees it within a second.
5. **Phone bookings**: the form loads `staff_slots(party)` (any size up to 20, the biggest table),
   refetching whenever the bookings change, and saves with `createPhoneBooking`. From 1280 px it
   is a side panel; below, "+ Telefone" opens it in a dialog. Same day only this phase.

### Decisions

- **No motion** (CLAUDE.md): the service toggle and slot picker take `still`.
- **A real `<table>`** styled as divider rows: the data is tabular, and headers give screen
  readers the column for each cell. It scrolls sideways inside its box on narrow screens.
- **Refetch, don't patch**: a day has a few dozen bookings; refetching keeps the list exactly as
  the database has it after any mix of events.
- **Service split at 17:00 Lisbon**: lunch arrivals end at 14:00 and dinner starts at 19:00.

### How to extend

- **A cancel button for Gerente**: `staff_cancel` exists; add `'cancel'` to `StaffAction`,
  `actionsFor` (Gerente, confirmed) and the RPC map in `actions.ts`, with a confirmation.
- **Other days**: needs a date picker, a day parameter on `staff_slots` and `book_table`, and the
  list query by day. The brief keeps this phase to the same day.

## Mensagens (ticket #52)

Gerente's contact messages ("Grupos e eventos" form). Not drawn in Figma (tech-debt #2): built
from the Reservas page and the Divider row pattern.

```
src/app/staff/(app)/mensagens/page.tsx            Gerente only (404 otherwise); ?vista=arquivadas
src/features/staff/mensagens/queries.ts           getMessages(view), countMessages()
src/features/staff/mensagens/actions.ts           setArchived: update archived_at, then refresh()
src/features/staff/mensagens/mensagens-view.tsx   head, the two views as links, the list
src/features/staff/mensagens/message-list.tsx     one article per message (server component)
src/features/staff/mensagens/archive-button.tsx   Arquivar / Repor (the only client code)
src/app/dev/staff-mensagens/page.tsx              showcase with sample messages (404 in production)
```

### Runtime flow

1. **The page** checks the role (Gerente, else 404), reads the view from the URL and loads that
   view's messages (newest first) and both counts. RLS (migration `contact_messages`) returns
   rows to Gerente only, so even a wrong role check would show nothing.
2. **Each message** shows the subject tag, name, when it arrived, phone (`tel:`), email
   (`mailto:`), event date, party size, the message, and the day it will be deleted (30 days
   after arrival, ADR-008).
3. **Arquivar / Repor** calls `setArchived`, which updates only `archived_at` (the only column
   Gerente may update). An update RLS hides changes no rows instead of failing, so the action
   checks a row came back. `refresh()` re-renders the page, so the message moves view and the
   counts change.

### Decisions

- **The view lives in the URL** (`?vista=arquivadas`), so a reload or a shared link keeps it.
- **Server-rendered list**: no live updates. Messages arrive a few times a week; a reload or
  switching views shows new ones. Live updates would need `contact_messages` in Realtime.
- **No delete button**: messages are deleted automatically after 30 days.
