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
