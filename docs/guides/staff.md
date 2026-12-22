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
