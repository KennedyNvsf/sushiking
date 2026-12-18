# Sushi King

Website with live same-day reservations, QR table ordering and a staff app (Cozinha, Sala,
Reservas) for Sushi King, a rodízio restaurant in Vila Nova de Famalicão. One Next.js app,
Portuguese only. Built by NortBrand.

- **Client demo:** Monday 11 January 2027 · **Launch:** Wednesday 20 January 2027
- **Brief:** [docs/technical-architecture-brief.md](docs/technical-architecture-brief.md)
- **Design:** [docs/design/](docs/design/README.md) and Figma `fmo8uMz2q4pB5t35ZCVFLl`

## Stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript (strict) · Tailwind CSS v4 with
the Figma tokens · Supabase (Postgres, Auth, Realtime, pg_cron) · Zod · Vitest · Playwright + axe
· pgTAP · pnpm · Node 26 LTS. Decisions in [docs/adr/](docs/adr/README.md).

## Getting started

```bash
fnm use               # or nvm use: Node 26.15.0 from .nvmrc
pnpm install
cp .env.example .env.local
pnpm dev
```

Full setup, scripts and layout: [docs/guides/local-development.md](docs/guides/local-development.md).
CI: [docs/guides/ci.md](docs/guides/ci.md).

## Commands

```bash
pnpm dev | build | start
pnpm typecheck | lint | format | format:check
pnpm test | test:e2e | check:secrets | check:release
pnpm db:start | db:stop | db:test
```

## Contributing

Ticket → branch (`<type>/<n>-<slug>`) → PR (one per ticket, CI green) → walkthrough guide in
`docs/guides/` → review → squash merge after the lead's approval. Never commit to `main`.

**This repository is public.** No secrets, no real customer data, no client-private documents.
`.env*` files are ignored; `.env.example` lists the names with no values.
