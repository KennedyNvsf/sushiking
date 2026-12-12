# Continuous integration

## What runs, and when

| Workflow                   | Trigger                                            | Steps                                                                                                           |
| -------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/ci.yml` | Every pull request, and pushes to `main`           | install (frozen lockfile) → `typecheck` → `lint` → `format:check` → `test` (Vitest) → `build` → `check:secrets` |
| `.github/workflows/db.yml` | Pull requests and pushes that change `supabase/**` | start local Supabase (database only) → `supabase test db` (pgTAP)                                               |

E2E (`pnpm test:e2e`, Playwright + axe) runs locally before each milestone merge, not on every
PR (CLAUDE.md). WebKit is local only.

Node comes from `.nvmrc`; pnpm from `packageManager` in `package.json`.

## The env placeholders in CI

The build job sets `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and
`NEXT_PUBLIC_SITE_URL` to dummy values. They are not secrets and point at nothing; they only
let code that validates the public env run during the build. No real secret is stored in GitHub.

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
