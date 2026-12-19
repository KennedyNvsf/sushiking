# Deployment (Vercel)

## The project

| Item             | Value                                                                                                                                                     |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Team             | NortBrand (`nort-brand`, Pro) — ADR-005                                                                                                                   |
| Project          | `sushiking`                                                                                                                                               |
| Git              | `KennedyNvsf/sushiking`, connected; production branch `main`                                                                                              |
| Framework / Node | Next.js (set in `vercel.json`) / 26.x (from `engines` in `package.json`)                                                                                  |
| Function region  | `cdg1` (Paris), set in `vercel.json`: closest to Famalicão and to the Supabase project (**eu-west-3, Paris**), so the database and functions sit together |
| Owner today      | NortBrand; client ownership for production is open question Q2 (due 4 Jan)                                                                                |

Settings that change the build live in `vercel.json`, so they go through a pull request like
any other change. Dashboard-only settings are listed below.

## How deploys happen

- **Every pull request** gets a preview deployment; the Vercel bot comments the URL on the PR.
- **`main`** deploys to production. The **stable demo alias** is **`https://sushiking-tau.vercel.app`**
  (`sushiking.vercel.app` was taken); the A4 QR sheet points at it. `main` only changes through squash-merged PRs (branch protection).
- No production deploys between 21 Dec and 1 Jan (CLAUDE.md): don't merge to `main` in that window
  unless the lead asks.

## Who can see what

The project uses Vercel's Standard Protection ("all except custom domains"), checked on 12 Dec:

| URL                                                                                                    | Access                                                        |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `https://sushiking-tau.vercel.app` (production domain)                                                 | **Public** (HTTP 200). Use this for the demo and the QR sheet |
| `sushiking-nort-brand.vercel.app`, `sushiking-git-<branch>-nort-brand.vercel.app`, per-deployment URLs | Vercel login, NortBrand team only (302 to SSO)                |

To show a preview to someone outside the team, use a shareable link from the deployment page
rather than turning protection off. When the real domain exists (Q1), it is public as a custom
domain.

Note: the project's **first** deployment (PR #25's branch) was served on the production aliases
because no production deployment existed yet; the production branch is `main`, and the first
merge to `main` replaces it.

## Environment variables

Names come from `.env.example`; values are set in Vercel, never in the repository.

| Variable                        | Production                | Preview              | Development             | Set when                                 |
| ------------------------------- | ------------------------- | -------------------- | ----------------------- | ---------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | demo Supabase project     | same                 | local CLI               | Set 18 Dec (project `sushiking`)         |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publishable key           | same                 | local CLI               | Set 18 Dec                               |
| `NEXT_PUBLIC_SITE_URL`          | the production alias      | the production alias | `http://localhost:3000` | Set 18 Dec                               |
| `NEXT_PUBLIC_SENTRY_DSN`        | Sentry DSN                | same                 | unset                   | #23                                      |
| `SUPABASE_SERVICE_ROLE_KEY`     | secret key, **Sensitive** | same, Sensitive      | local CLI               | Not set yet: first server-side use (#10) |
| `SENTRY_AUTH_TOKEN`             | build only, **Sensitive** | same                 | unset                   | #23                                      |

Add one with the CLI (from a linked checkout):

```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL production --scope nort-brand
vercel env pull .env.local --scope nort-brand   # local copy, ignored by git
```

Pages validate the env on first use (`src/lib/env/`), so deploys succeed before Supabase exists;
a route that needs a missing variable fails with a message naming it.

## Supabase project

- **Project** `sushiking`, ref `xuqhfqnegvwhuhymitxl`, region **eu-west-3 (Paris)**, NortBrand
  organisation, **Free** plan, Postgres 17. Created 18 Dec with the lead's approval.
- **Free pauses after ~7 days idle.** `.github/workflows/keep-alive.yml` reads the menu daily so
  the demo stays up (`docs/guides/ci.md`). Supabase Pro for production by 13 Jan (tech-debt #1).
- **Schema** comes only from `supabase/migrations/` (see `docs/guides/database.md`).

## Local link

`vercel link --project sushiking --scope nort-brand` writes `.vercel/` and a `.env.local` with a
short-lived `VERCEL_OIDC_TOKEN`. Both are ignored by git. The CLI also appends `.vercel` and
`.env*` to `.gitignore`: discard that edit, because the extra `.env*` line overrides the
`!.env.example` exception.
