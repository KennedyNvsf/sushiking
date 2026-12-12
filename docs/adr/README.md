# Architecture decision records

Decisions from the approved Technical Architecture Brief (§20, 12 Dec 2026). One file per
decision; a changed decision gets a new ADR that supersedes the old one, never an edit.

| ADR                               | Decision                                                                                         | Status   |
| --------------------------------- | ------------------------------------------------------------------------------------------------ | -------- |
| [001](001-one-app.md)             | One Next.js app for site, guest QR app and staff app                                             | Accepted |
| [002](002-supabase.md)            | Supabase (Postgres, Auth, Realtime, pg_cron); rule-bearing writes via security-definer functions | Accepted |
| [003](003-anonymous-guests.md)    | Anonymous guests via per-table rotatable QR token and server-validated table sessions            | Accepted |
| [004](004-shared-staff-logins.md) | Shared staff logins with three roles enforced by RLS                                             | Accepted |
| [005](005-hosting.md)             | Hosting: NortBrand Vercel Pro team; Supabase Free until production                               | Accepted |
| [006](006-no-online-payments.md)  | Payments: none online                                                                            | Accepted |
| [007](007-gsap-scope.md)          | GSAP limited to the desktop O salão sequence, lazy-loaded                                        | Accepted |
| [008](008-retention.md)           | Personal data retention: bookings 2 days after the date, contact messages 30 days                | Accepted |
