# ADR-005: Hosting

- **Status:** Accepted, 12 Dec 2026 (brief §13, §21)

## Decision

- **Vercel**, NortBrand Pro team: a preview per pull request and a stable demo alias
  (`<project>.vercel.app`) that the A4 QR sheet points at.
- **Supabase Free** for the demo (one project, plus local via the CLI). **Supabase Pro** for
  production by 13 Jan (no pausing, daily backups).
- **GitHub** `KennedyNvsf/sushiking`, public, with Actions for PR checks.
- **Sentry** free tier for errors, PII scrubbed.

## Consequences

- Free-tier risks and review dates are tracked in `docs/tech-debt.md` and CLAUDE.md.
- Production account ownership and the domain are open questions due 4 Jan (brief §24 Q1, Q2).
- Creating the Vercel project or the remote Supabase project needs the lead's approval.
