# Continuous integration

## What runs, and when

| Workflow                           | Trigger                                                                          | Steps                                                                                                           |
| ---------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/ci.yml`         | Every pull request, and pushes to `main`                                         | install (frozen lockfile) → `typecheck` → `lint` → `format:check` → `test` (Vitest) → `build` → `check:secrets` |
| `.github/workflows/db.yml`         | Pull requests and pushes that change `supabase/**`                               | start local Supabase (database only) → `supabase test db` (pgTAP)                                               |
| `.github/workflows/keep-alive.yml` | Daily at 06:17 UTC, and on demand (Actions → Supabase keep-alive → Run workflow) | one read of the public menu on the live project (see below)                                                     |

## Supabase keep-alive (ticket #35)

Supabase Free pauses a project after about 7 days without activity. `keep-alive.yml` reads one
menu category from the live project every day with the publishable key:

- **Read-only.** The publishable key only reaches what RLS lets anonymous visitors read (the menu).
- **Fails loudly.** Any non-2xx answer (a paused project returns 5xx or times out), after three
  retries, fails the run, and GitHub emails the repository owner. An empty menu fails it too.
- **Configuration.** Repository secrets `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (Settings →
  Secrets and variables → Actions), never in the workflow file. Set with
  `printf '%s' "<value>" | gh secret set SUPABASE_URL`.
- **Scheduled runs need the file on `main`.** GitHub disables scheduled workflows after 60 days
  without repository activity; a commit or a manual run re-enables them.
- **Retire it** when the project moves to Supabase Pro (production, by 13 Jan): Pro never pauses.

E2E (`pnpm test:e2e`, Playwright + axe) runs locally before each milestone merge, not on every
PR (CLAUDE.md). WebKit is local only.

Node comes from `.nvmrc`; pnpm from `packageManager` in `package.json`.

## The public env in CI

The build job reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from the repo
secrets `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (the same ones the keep-alive job uses).
Both are public by design (RLS applies), kept as secrets only so they are set in one place.
Since #7 the build needs them: `/cardapio` prerenders the live demo menu through `getMenu()`, so
a build without a reachable demo project fails (lead, 19 Dec). `NEXT_PUBLIC_SITE_URL` stays a
dummy value. Locally, put the same two public values in `.env.local` (never committed).

## Bundle secret check

`scripts/check-bundle-secrets.mjs` scans the client output (`.next/static`) after the build and
fails if it finds:

- the names `SUPABASE_SERVICE_ROLE_KEY` or `SENTRY_AUTH_TOKEN` (a server module was bundled for
  the browser);
- a Supabase secret key (`sb_secret_…`);
- any JWT whose payload has `"role": "service_role"`;
- the literal value of `SUPABASE_SERVICE_ROLE_KEY` or `SENTRY_AUTH_TOKEN`, when those are set in
  the environment running the check.

It was tested by planting a fake key and JWT in `.next/static`: the check failed with both
findings, then passed again once the file was removed.

Two more layers stop secrets reaching the browser: `src/lib/env/server.ts` imports
`server-only` (importing it from a Client Component fails the build), and `parseServerEnv`
refuses any `NEXT_PUBLIC_` variable whose name looks like a secret.

## Database tests

`supabase/tests/database/*.test.sql` are pgTAP tests. `000_baseline.test.sql` holds standing
guards for every migration: the `public` schema exists and **every table in `public` has RLS
enabled**. Each schema ticket adds its own tests, including attempts with the wrong role.

## Reproduce CI locally

```bash
pnpm install --frozen-lockfile
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build && pnpm check:secrets
pnpm db:start && pnpm db:test   # needs Docker
pnpm test:e2e                   # builds, starts on port 3100, runs Playwright
```

## Pre-commit hook

Husky runs `lint-staged` on commit: ESLint (`--fix`, zero warnings) and Prettier on staged
files. It does not run the typecheck or tests; CI does.
