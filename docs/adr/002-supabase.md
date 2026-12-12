# ADR-002: Supabase for data, auth, realtime and jobs

- **Status:** Accepted, 12 Dec 2026 (brief §6, §9, §20)

## Context

The product needs relational data with integrity (tables, sessions, rounds, bookings),
row-level security for anonymous guests versus three staff roles, realtime updates for the
kitchen and live availability, scheduled jobs (no-shows, retention, keep-alive) and staff
authentication, with a small operational footprint.

## Decision

Use **Supabase**: Postgres, Auth, Realtime and pg_cron, accessed with `@supabase/ssr`.

- Every schema change is a migration in `supabase/migrations`. No ORM.
- **Rule-bearing writes** (create a reservation, send a round, open a session) go through
  `security definer` functions that do the whole rule in one transaction (for example an
  advisory lock per slot for bookings).
- RLS is enabled on every table; a pgTAP guard (`supabase/tests/database/000_baseline.test.sql`)
  fails if a table in `public` lacks it.
- Edge Functions are not used.

## Consequences

- Business rules live in SQL and are tested with pgTAP, including the wrong role.
- Local development uses the Supabase CLI and Docker. Remote migrations need the lead's approval.
- Supabase Free pauses after a week without activity: see ADR-005 and `docs/tech-debt.md`.
