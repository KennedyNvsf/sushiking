# Local development

How the baseline is put together, how to run it and where new code goes.

## Prerequisites

- **Node 26.15.0** (Active LTS), pinned in `.nvmrc` and `engines`. With fnm on Windows:
  `fnm install` then `fnm use` in the repo (reads `.nvmrc`). Add
  `fnm env --use-on-cd | Out-String | Invoke-Expression` to your PowerShell profile so it
  switches automatically.
- **pnpm 12.9.1** (`packageManager` in `package.json`).
- **Docker**, only for the local Supabase stack.

## First run

```bash
pnpm install          # also installs the Supabase CLI binary and the husky hook
cp .env.example .env.local   # fill in values; never commit them (public repo)
pnpm dev              # http://localhost:3000
```

`pnpm install` allows build scripts only for `supabase` (see `pnpm-workspace.yaml`); pnpm
blocks the rest by default.

No environment variables are needed to start: pages validate the env on first use, and Sentry
stays off without a DSN. Checked on a fresh clone from GitHub on 18 Dec (`7605bd3`): frozen install
in about 75 s (it passes the one-day release-age policy), then `pnpm dev` served `/` and `/dev/ui`.

## Scripts

| Script                                  | What it does                                                                                   |
| --------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `pnpm dev`                              | Next dev server (Turbopack)                                                                    |
| `pnpm build` / `pnpm start`             | Production build / serve it                                                                    |
| `pnpm typecheck`                        | `next typegen` (route types such as `PageProps<'/'>`) then `tsc --noEmit`                      |
| `pnpm lint`                             | ESLint flat config, zero warnings allowed. `next lint` no longer exists in Next 16             |
| `pnpm format` / `format:check`          | Prettier with the Tailwind class sorter                                                        |
| `pnpm test`                             | Vitest unit tests (`src/**/*.test.ts`)                                                         |
| `pnpm test:e2e`                         | Playwright + axe against a production build on port 3100                                       |
| `pnpm check:secrets`                    | Bundle secret check (run after `build`)                                                        |
| `pnpm check:release`                    | Pre-launch guard: fails until launch-ready; `--warn` to report only ([release.md](release.md)) |
| `pnpm db:start` / `db:stop` / `db:test` | Local Supabase stack / pgTAP tests                                                             |

## Environment variables

Validated with Zod in `src/lib/env/`:

- `schema.ts`: the schemas and parse functions (pure, unit-tested). Empty values from
  `.env.example` count as missing.
- `public.ts`: `getPublicEnv()` for `NEXT_PUBLIC_*`, safe in the browser. Each variable is read by
  its full name so Next.js can inline it.
- `server.ts`: `getServerEnv()` for `SUPABASE_SERVICE_ROLE_KEY`. It imports `server-only`, so
  importing it from client code fails the build. It also refuses secrets with a `NEXT_PUBLIC_`
  name.

Both validate **on first use**, not at import, so static pages that don't touch Supabase build
without any env set.

## Supabase

- Config: `supabase/config.jsonc` (CLI 3 writes JSONC; there is no `config.toml`).
- `supabase/migrations/`: every schema change. `supabase/seed.sql`: demo data only.
- `supabase/tests/database/`: pgTAP.
- CLI 3 targets the **local** stack by default; anything against the hosted project needs
  `--remote` and confirmation, and remote migrations need the lead's approval.
- Clients: `src/lib/supabase/client.ts` (browser) and `server.ts` (server, cookie session via
  `getAll`/`setAll`). Session refresh moves into `src/proxy.ts` with staff auth (#16): Next 16
  renamed `middleware` to `proxy`.

## Styling

- `src/app/globals.css` imports Tailwind and `docs/design/tokens.css` **in place** (single
  source, regenerated from Figma), then points `--font-sans` / `--font-serif` at the `next/font`
  variables from `src/app/fonts.ts` (Jost; Shippori Mincho), because next/font serves the
  families under generated names.
- Tailwind runs through `@tailwindcss/turbopack` (configured in `next.config.ts`), not PostCSS.
- One theme. `data-section="dark"` on a section re-colours the semantic tokens for that band.
- Keyboard focus: 3 px gold outline on `:focus-visible` only (offset to be confirmed in #2).

## Rendering

`cacheComponents` and `partialPrefetching` are on (the Next 16.5 template default; both become
the only behaviour in the next major). Pages prerender a static shell; anything that reads
request data must sit inside `<Suspense>`; cached data uses `'use cache'` with `cacheLife` /
`cacheTag` instead of `export const revalidate`. Check the `next build` route table: `○` is
static; a route that should be static and isn't is a bug.

## Where things go

```
src/app/(site)/        website routes          src/features/<feature>/   components, actions, schemas
src/app/mesa/[token]/  QR ordering (later)      src/components/ui/        shadcn primitives (from #2)
src/app/staff/         staff app               src/content/              Portuguese strings per route
src/lib/               env, supabase clients   supabase/                 migrations, seed, tests
```
