# Database: migrations, RLS, tests and generated types

Supabase Postgres (ADR-002). Everything about the schema lives in `supabase/` and changes only
through migrations.

```
supabase/
├── migrations/YYYYMMDDHHMMSS_name.sql   one per change, never edited after merge
├── seed.sql                             demo data only (public repo: nothing real)
└── tests/database/NNN_name.test.sql     pgTAP, one file per area
src/lib/supabase/database.types.ts       generated from the schema, never edited by hand
```

## How a schema change flows

1. Write the migration: tables, constraints, indexes (every foreign key), RLS policies, grants.
2. Write the pgTAP tests next to it, including the **wrong role** (CLAUDE.md).
3. Open the PR. The **Database tests** workflow (`.github/workflows/db.yml`) starts a real local
   Supabase stack, applies every migration and the seed, runs pgTAP, then regenerates the types.
4. If `database.types.ts` no longer matches, the job fails and attaches the generated file as
   the **`database-types`** artifact: `gh run download <run-id> -n database-types`, copy it over
   `src/lib/supabase/database.types.ts`, commit. Nobody hand-edits it (it is excluded from ESLint and
   Prettier so the comparison is exact).

With Docker running locally the same steps are `pnpm db:start`, `pnpm db:test` and
`pnpm exec supabase gen types --lang typescript > src/lib/supabase/database.types.ts`. On the lead's
laptop Docker is left off for now (memory is tight), so CI is the place these run.

## The live project

`sushiking` (ref `xuqhfqnegvwhuhymitxl`, eu-west-3, Free) was created on 18 Dec. Remote migrations
need the lead's approval (CLAUDE.md), each time.

- **Applied so far:** `20261218120000_menu.sql` and `supabase/seed.sql` (8 categories, 21 items),
  approved 18 Dec. The migration was applied through the Supabase MCP, which records its own
  timestamp as the version; the row in `supabase_migrations.schema_migrations` was then set to
  `20261218120000` so `supabase migration list --linked` matches the file.
- **Checked after applying:** the security advisor reports no issues, and the live REST API lets
  the publishable key read the menu while `PATCH` and `POST` are refused (401 / 42501).
- **Next migrations:** apply with `pnpm exec supabase db push --linked` (CLI 3 targets local by
  default), after the lead approves; never by hand in the dashboard.
- **Kept awake** by the daily `keep-alive.yml` read while on Free (`docs/guides/ci.md`).

## Rules every table follows

- **RLS on.** `000_baseline.test.sql` fails if any table in `public` lacks it.
- **Privileges as well as policies.** Supabase grants every API role all privileges on new tables;
  each migration revokes what a role must not do (`revoke all … ; grant select …`), so a missing
  policy can't silently become a write path.
- **Invariants in the database:** checks, foreign keys, unique constraints. Application code may
  validate too (Zod), but the database is the last word.
- **`updated_at`** via the shared `public.set_updated_at()` trigger.
- **Times** as `timestamptz` (UTC); Lisbon time only for display and business rules.

## Menu (ticket #6)

| Table             | Notes                                                                                                                        |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `menu_categories` | slug (lowercase, hyphenated, unique), name, optional description (intro line), position                                      |
| `menu_items`      | category, name, description, `type` (`incluido` / `extra` / `bebida`), `price_cents`, `photo_path`, `is_available`, position |

- **Price follows type:** `incluido` has no price; `extra` and `bebida` must have one (≥ 0), in
  integer cents. Enforced by `menu_items_price_matches_type`.
- A category that still has items can't be deleted.
- **Access:** `anon` and `authenticated` may only `SELECT`. Staff writes (Cozinha marking a dish
  unavailable) come with staff roles in #16, as their own policy and test.
- **Seed:** the example menu from Figma 112:981, 8 categories and 21 items; extras and drinks at
  Figma's placeholder price (€ 0,00) until the client's real menu arrives (tech-debt #26).

### Reading the menu in the app

```ts
import { getMenu } from '@/features/cardapio/queries'
import { formatPrice } from '@/features/cardapio/menu'

const menu = await getMenu() // cached ('use cache', tag 'menu', cacheLife 'hours')
```

- `getMenu()` uses `createPublicClient()` (`src/lib/supabase/public.ts`): anon key, no cookies, no
  session, so its result is the same for everyone and safe to cache. Pages that use it stay
  static.
- `toMenu()` turns rows into `Menu` / `MenuCategory` / `MenuItem`, sorted by position. `MenuItem`
  is a discriminated union: only `extra` and `bebida` carry `priceCents`.
- After any write that changes the menu, call `updateTag(MENU_CACHE_TAG)` in the Server Action.
- The QR app must **not** use `getMenu()` for ordering: guests need live availability, so #13
  reads uncached.
- `formatPrice(890)` → `8,90 €` (pt-PT). Prices are set in Jost Regular with tabular numbers.

## Contact messages (ticket #11)

Migration `20261219120000_contact_messages.sql`, tests `020_contact_messages.test.sql`.

- **`contact_messages`**: subject (`grupo | evento | outro`), name, phone (E.164), optional event
  date, party size and email, message (≤ 500), `consent_at`, `created_at`, `archived_at`. The hard
  limits are check constraints, so they hold whatever calls the database.
- **Writes only through `submit_contact_message(...)`** (security definer, granted to `anon`). In
  one transaction it checks consent, the client key and that the date is not in the past
  (Lisbon), counts the rate limit and inserts. Errors: `P0429` rate limited, `22023` invalid
  input, `23514` a constraint.
- **Rate limits** in `rate_limits (key, window_start, count)`, fixed windows via
  `private.hit_rate_limit()`: 3 per client per 10 minutes and 30 per hour in total. The client
  key is a SHA-256 of the IP made by the Server Action; raw IPs are never stored. Later tickets
  reuse the same table and function for bookings and rounds.
- **Reading**: RLS lets only `authenticated` users whose JWT has `staff_role = gerente` select and
  set `archived_at` (column grant). `private.staff_role()` reads the claim; the custom access
  token hook that sets it arrives with staff auth (#16). Until then nobody can read messages
  through the API, which is the safe default.
- **Retention (ADR-008)**: pg_cron job `purge-contact-messages` runs daily at 03:15 UTC and calls
  `private.purge_contact_messages()`: messages older than 30 days and rate-limit windows older
  than a day are deleted.
- The `private` schema holds helpers that the API does not expose (it is not in
  `api.schemas`).

## Reservations (ticket #8)

Migration `20261220120000_reservations.sql`, tests `030_reservations.test.sql` and
`031_reservation_race.test.sql`. Spec: `docs/design/reservations-technical-spec.md` with the
decisions-log overrides (same day only, max 4 online, 15 bookable + 5 walk-in tables, 30-minute
slots, Livre / Quase cheio / Esgotado, single tenant, data removed 2 days after the visit).

**Tables**

| Table                 | Holds                                                                                                                                               | Who reads                                 |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `tables`              | label, seats, `is_bookable` (walk-in tables are never offered online)                                                                               | all staff                                 |
| `service_periods`     | per ISO weekday and service (`almoco`, `jantar`): opens, closes, last arrival (Lisbon time). A weekday without rows is a closing day                | Sala, Gerente                             |
| `closures`            | whole days without online bookings                                                                                                                  | Sala, Gerente                             |
| `restaurant_settings` | one row: slot interval 30, expected stay 100 min (forecast only), max party online 4, "Quase cheio" at ≤ 2 tables, no-show grace 15, hold window 15 | Sala, Gerente                             |
| `reservations`        | code (6 characters, no 0/O/1/I), arrival, party, status, source, table, guest name/phone/email/notes, manage token hash, consent, `anonymised_at`   | Sala, Gerente (never Cozinha, never anon) |
| `slot_availability`   | **public**: today's slots × party size 1–4 with `tables_left` and `status`; no personal data                                                        | everyone                                  |

**How availability is computed.** For an arrival time, the bookings whose arrival is within the
expected stay (100 min) either side are given tables first, largest party to the smallest table
that fits; the free bookable tables that fit the new party are what is left. It is conservative:
two bookings that don't overlap each other still count separately, so the restaurant is never
overbooked. Live occupancy (open table sessions) is added with #12.
`private.refresh_slot_availability()` rebuilds the public table after any change to bookings,
tables, hours, closures or settings (statement triggers) and every 5 minutes (pg_cron), which
also rolls it over to the new day.

**Booking.** `public.create_reservation(arrival, party, name, phone, consent, email?, notes?)`
(security definer, callable by anon; the `/reservar` Server Action in #9 wraps it) calls
`private.book_table(..., p_now)`. It checks: the arrival is one of today's slots (Lisbon) and
in the future, not a closure; party 1–4 for web bookings; consent. Then it takes
`pg_advisory_xact_lock` for the restaurant **day**, re-checks capacity and inserts. A per-slot
lock would not be enough: a 19:00 and a 19:30 booking compete for the same tables. It returns
the id, the code and a 64-character manage token; only its SHA-256 is stored.
Errors: `P0409` no table left, `22023` invalid input, `23514` a constraint.

**Testing time.** `private.book_table` takes the clock as `p_now`, so the tests book on fixed
dates (including a DST day) whatever time CI runs. The race test opens two real connections
with dblink: A books and holds its transaction, B's booking blocks on the day lock, A commits,
B is refused with "no table left", and exactly one booking exists.

**Retention (ADR-008).** pg_cron `anonymise-reservations` (03:30 UTC daily) clears name, phone,
email, notes and the token hash 2 days after the booking date and sets `anonymised_at`; the row
stays for history.

**Seed (demo).** `seed.sql` adds 20 tables: 15 online (5 × 2 seats, 10 × 4) and 5 walk-in.
Seats are an example until the client confirms them.

### Booking actions (ticket #9)

Migration `20261221120000_booking_actions.sql`, tests `040_booking_actions.test.sql`. See
[reservar.md](reservar.md) for the app side.

- `create_reservation` now takes `p_client_key` and enforces rate limits before booking
  (`P0429`): 5 per client per 10 minutes, 3 per phone per day (the phone is hashed into the
  key), 60 per hour in total.
- `reservation_by_token(token)` and `cancel_reservation(token)` (anon): read and cancel through
  the manage link; `private.cancel_by_token(token, p_now)` holds the logic and the clock.
  Errors: `P0404` unknown link, `22023` not cancellable.
- `private.mark_no_shows(p_now)`, every minute (pg_cron `mark-no-shows`).
- `private.refresh_slot_availability` now updates only changed rows (one statement: delete
  rows that are no longer slots, upsert the rest where values differ), and
  `slot_availability` is in the `supabase_realtime` publication.

## Staff accounts and the role claim (ticket #50)

Migration `20261222120000_staff_profiles.sql`, tests `050_staff_profiles.test.sql`.

- **Roles this phase:** `sala` (bookings) and `gerente` (bookings and contact messages), enum
  `public.staff_role`. `cozinha` comes with the QR scope.
- **`staff_profiles (user_id → auth.users, role, display_name)`**: one row per shared login.
  A signed-in staff member reads only their own; nobody changes roles through the API.
- **`public.custom_access_token_hook(event)`**: Supabase Auth calls it before issuing each access
  token and sets `claims.staff_role` from the profile, or removes it when there is none (so a
  token never carries a role the database doesn't hold). Only `supabase_auth_admin` can call it.
  Every staff RLS policy reads the claim through `private.staff_role()`.
- **Config** (`supabase/config.jsonc`): the hook enabled, public sign-up off (accounts are
  created by NortBrand), passwords of 12+ characters. The hosted projects need the same three
  settings in their Auth configuration (done in #53, with approval).
- **Creating a login:** `STAFF_PASSWORD=… pnpm staff:create --email sala@… --role sala --name Sala`
  (uses `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from `.env.local`; the
  password comes from the environment, never the command line or the repo). Running it against
  a hosted project creates a real account: lead's approval first.

## Staff booking actions (ticket #51)

Migration `20261223120000_staff_booking_actions.sql`, tests `060_staff_booking_actions.test.sql`.
Functions for the staff app's Reservas (#17), callable by signed-in users only; each checks the
`staff_role` claim inside (`private.require_staff`, `42501` when not allowed), following the
brief's matrix:

| Function                                                          | Change                                               | Who           |
| ----------------------------------------------------------------- | ---------------------------------------------------- | ------------- |
| `staff_mark_arrived(id)`                                          | confirmed → seated ("Chegou")                        | Sala, Gerente |
| `staff_undo(id)`                                                  | seated → confirmed; no-show → confirmed ("Desfazer") | Sala, Gerente |
| `staff_mark_no_show(id)`                                          | confirmed → no-show, only after its time             | Gerente       |
| `staff_cancel(id)`                                                | confirmed → cancelled                                | Gerente       |
| `staff_create_phone_booking(arrival, party, name, phone, notes?)` | a new booking, source phone                          | Sala, Gerente |

- Only today's bookings (`P0404` otherwise); a change from the wrong status is `22023`.
- Undoing a no-show takes a table again: it takes the same day lock as bookings and refuses with
  `P0409` when that table has been given to someone else meanwhile, so it never overbooks.
- Phone bookings follow the website's rules (today, a real slot, a table left, the day lock) but
  allow any party size and need no consent checkbox. Same-day only, as decided for this phase.
- Each private core takes the clock (`p_now`), like `book_table`, so the tests are deterministic.
