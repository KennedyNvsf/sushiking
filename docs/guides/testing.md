# Testing

Three layers (brief §16): **unit** (Vitest), **database** (pgTAP, see [ci.md](ci.md)) and
**end to end** (Playwright + axe). This guide covers the e2e layer: the shared page harness that
every page must pass.

## The page harness

Every page must meet the same checks (CLAUDE.md, Definition of done). Rather than each feature
writing its own, one spec runs them all for every registered route:

```
e2e/
├── harness/
│   ├── routes.ts      the registry: every page the harness checks
│   ├── viewports.ts   the Figma breakpoints 390 / 768 / 1024 / 1440
│   └── checks.ts      the checks; each returns a list of readable problems
├── pages.spec.ts      routes × viewports × projects, all checks
└── harness.selftest.spec.ts   proves each check fails on a broken page
```

### What runs on every route, at every breakpoint

| Check                       | Fails when                                                                                                                                                                                                  |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HTTP status                 | the page doesn't return 200                                                                                                                                                                                 |
| `checkLang`                 | `<html lang>` isn't `pt-PT`                                                                                                                                                                                 |
| `checkSingleH1`             | there isn't exactly one visible H1 (names the headings found)                                                                                                                                               |
| `checkNoHorizontalOverflow` | the page is wider than the viewport (names the widest elements)                                                                                                                                             |
| `checkAxe`                  | axe finds a WCAG 2.0/2.1/2.2 A or AA violation (rule id, impact, first nodes)                                                                                                                               |
| `checkKeyboardFocus`        | tabbing through the page reaches an element with no outline or box-shadow, or one covered by another layer such as a sticky bar or sheet. Chromium only: WebKit, like Safari, skips links on Tab by default |
| `checkReducedMotion`        | in the reduced-motion project, a CSS or Web Animation is still running 300 ms after load. rAF loops (the koi pond) need their own test                                                                      |

### Projects

| Project                   | Runs                                         | Where                      |
| ------------------------- | -------------------------------------------- | -------------------------- |
| `chromium`                | pages + self-test                            | local and CI               |
| `chromium-reduced-motion` | pages, with `prefers-reduced-motion: reduce` | local and CI               |
| `webkit`                  | pages                                        | **local only** (CLAUDE.md) |

### Adding a page

Add one line to `e2e/harness/routes.ts` in the PR that creates the page:

```ts
export const routes = [
  { path: '/', name: 'Home' },
  { path: '/precos', name: 'Preços' },
] as const satisfies readonly HarnessRoute[]
```

That route now runs every check at all four breakpoints in every project. Dynamic routes
(`/mesa/[token]`, QR scope, later) need seeded data; add them when that scope starts, with a demo token.

### Adding a check

Write a function in `checks.ts` that takes the `Page` and returns `string[]` (empty means it
passed), call it in `pages.spec.ts`, and add a self-test case that feeds it broken HTML and
asserts the message. A check without a failing self-test can silently pass forever.

## Running it

```bash
pnpm test:e2e                       # builds, starts on port 3100, runs everything
pnpm test:e2e --project=chromium    # one engine
pnpm test:e2e --grep "mobile 390"   # one breakpoint
pnpm test:e2e --trace on            # record traces locally (off by default: too slow)
```

If a server is already listening on port 3100 (`pnpm build && pnpm start --port 3100`),
Playwright reuses it and skips the build; that is the fastest loop while working.
`PLAYWRIGHT_BASE_URL=https://… pnpm test:e2e` runs the harness against a deployed preview.

First time on a machine: `pnpm exec playwright install chromium webkit`.

### Timing (measured 15 Dec, 4-core Windows laptop)

19 tests in 1.6 to 1.8 min against a running server, plus about 45 s when Playwright builds the
app first. WebKit on Windows takes roughly twice as long as chromium per page, which is why the
per-test timeout is 60 s. Recording a trace for every test roughly doubled the run time, so traces
are recorded only on retry (CI) unless you pass `--trace on`.

## When e2e runs

Locally before each milestone merge and whenever a PR changes pages or flows (CLAUDE.md). It is
not part of the per-PR CI job.

## The demo journey (ticket #19)

One end-to-end run of the demo on a **local** Supabase stack, because it writes real rows
(bookings, staff logins, a message) and must never touch the demo or production project.

```
pnpm db:start          # once: local Supabase in Docker (Auth, REST, Realtime, Postgres)
pnpm test:journey      # builds the app against it on port 3200 and runs e2e/journey/
pnpm db:stop           # when done
```

To start a lighter stack, leave out the services the journey doesn't use:
`pnpm exec supabase start --exclude storage-api,imgproxy,mailpit,studio,edge-runtime,logflare,vector,supavisor`.

What it covers (`e2e/journey/demo.journey.ts`, Chromium, serial):

1. The app under test points at local Supabase (its CSP allows `127.0.0.1:54321`, never
   `supabase.co`): a second guard after `local-supabase.ts` refuses any non-local URL.
2. A guest books the first free time for 2 → availability drops by one table → the booking
   appears **live** in Sala's open Reservas → Chegou → Sentada → Desfazer → the guest's cancel
   link cancels it → availability is back and Sala sees Cancelada.
3. Gerente marks a booking 5 minutes late as Não veio and undoes it.
4. Sala sees no Não veio and no Mensagens (404).
5. A contact message reaches Gerente's Mensagens and moves to Arquivadas.

`e2e/journey/setup.ts` resets the local data every run: empties bookings, messages and rate
limits; opens today all day (so a slot exists at any hour before 23:00 Lisbon; after that the
booking test skips); seeds the late booking; and creates `gerente@journey.test` and
`sala@journey.test` with a new random password, passed to the tests in memory only.

The journey builds into `.next` like any build, with the local Supabase URL inlined: run
`pnpm build` again before e2e against the normal setup.
