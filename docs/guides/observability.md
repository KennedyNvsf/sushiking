# Observability: Sentry and the Content-Security-Policy

Errors from the browser, Server Components, Route Handlers and Server Actions go to **Sentry**
(project `nortbrand/sushiking`, EU region, free tier; brief §17, ADR-005). Nothing personal goes
with them (CLAUDE.md: never booking names, phones or contact messages).

## Files

| File                                                       | Role                                                                                                                                                        |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/sentry/options.ts`                                | One set of options for every runtime: DSN, environment, `dataCollection`, scrubbing hooks. Without `NEXT_PUBLIC_SENTRY_DSN` Sentry is disabled (local, CI). |
| `src/lib/sentry/scrub.ts`                                  | `scrubEvent` (`beforeSend`) and `scrubBreadcrumb` (`beforeBreadcrumb`), unit-tested                                                                         |
| `src/instrumentation-client.ts`                            | Browser init                                                                                                                                                |
| `src/sentry.server.config.ts`, `src/sentry.edge.config.ts` | Node and edge init                                                                                                                                          |
| `src/instrumentation.ts`                                   | Loads the right init per runtime; `onRequestError` reports server errors                                                                                    |
| `src/app/global-error.tsx`                                 | Root error page (Portuguese) that reports to Sentry                                                                                                         |
| `next.config.ts`                                           | `withSentryConfig`: uploads source maps when `SENTRY_AUTH_TOKEN` is set, then deletes them so they are never served                                         |
| `src/app/dev/sentry-test/route.ts`                         | Throws on purpose (404 in production) to check setup and scrubbing                                                                                          |

## What is collected

Errors only: no tracing, session replay, logs or profiling. Replay would record what guests type
into the booking form.

**`dataCollection`** (SDK v11's privacy switch, replacing the deprecated `sendDefaultPii`) turns
everything off: user info and IP, cookies, request and response headers and bodies, query
parameters, local variables in stack frames. It is typed `satisfies ExhaustiveDataCollection`, so
**the build fails when an SDK update adds a new category**: decide on it, then add it as `false`.

**Scrubbing** runs on whatever is still attached:

| Data                                           | Treatment                                                                                                                     |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| User, `extra`, server name                     | removed                                                                                                                       |
| Request                                        | only method and URL kept                                                                                                      |
| URLs (request, breadcrumbs, tags, transaction) | query string and hash dropped (booking manage tokens); `/mesa/<token>` → `/mesa/[token]` (the QR token is the key to a table) |
| Messages, exception values, breadcrumb text    | emails → `[email]`, phone numbers → `[phone]` (times, prices and party sizes stay)                                            |
| Console breadcrumbs                            | dropped                                                                                                                       |

Sentry's own server-side data scrubbing stays on as a second layer.

## Content-Security-Policy

`src/lib/security/csp.ts`, sent on every route with the other security headers.

- **Static, no nonces.** A nonce makes every page render dynamically (Next.js 16), and Home,
  /precos, /contactos and /cardapio must stay static. So `script-src` allows `'unsafe-inline'`
  (Next.js bootstraps with inline scripts); everything else is locked down (tech-debt #23).
- `connect-src`: our origin, Sentry's EU ingest, and Supabase (REST + `wss://` Realtime) when
  `NEXT_PUBLIC_SUPABASE_URL` is set at build time.
- `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`.
- `upgrade-insecure-requests` only when `NEXT_PUBLIC_SITE_URL` is https (Vercel). Local and CI
  production builds run on `http://localhost`, where WebKit would upgrade every asset request to
  https and load no CSS, fonts or images.
- No `report-uri`: violation reports include the page URL, and `/mesa/<token>` URLs must not leave
  the site.
- Vercel's preview toolbar (`vercel.live`) is blocked on previews by this policy; that is expected.
- `e2e/security.spec.ts` checks every registered route sends the policy and loads without a
  violation.

When a feature needs another origin (a map embed on /contactos, for example), add it to the
directive it needs in `csp.ts` and its test.

## The `/sentry-tunnel` route on Vercel builds

On every Vercel build, `withSentryConfig` writes `app/sentry-tunnel/route.js`
(`export { POST } from '@sentry/nextjs/tunnel'`), so the route table shows `ƒ /sentry-tunnel`. We
don't use it: the browser sends straight to Sentry's EU ingest. The handler only forwards
envelopes for our own project's DSN (which is public anyway) and strips cookies, so it is not an
open proxy. Turning it off would mean planting a decoy page at that path; we leave it.

## What Sentry still adds

Sentry derives a **city-level location** (`user.geo`) from the sender's IP at ingest, even with
"Prevent storing IP addresses" on. No IP, name or contact data is stored. **Accepted by the lead on 18 Dec 2026**: kept as is
(coarse location, useful for telling restaurant-network errors from remote ones).

## Checking it works

1. Set `NEXT_PUBLIC_SENTRY_DSN` (from Sentry: project → Client Keys) in `.env.local`.
2. `pnpm build && pnpm start`, open `/dev/sentry-test` (server error) and run
   `setTimeout(() => { throw new Error('client test 912 345 678') })` in the browser console.
3. In Sentry, both issues show `[phone]` / `[email]` instead of the values.

Verified on the PR #30 preview, 18 Dec: the server error (`GET /dev/sentry-test`) and a client error
arrived as "reserva para Ana, [phone], [email]"; the stored events had no IP, email, headers,
cookies or console breadcrumbs, and were tagged `environment: preview`. Source maps uploaded during
the Vercel build.

Note: a test error thrown from a browser extension's isolated script context never reaches the
page's error handler; throw it from the page itself (the DevTools console works).

## Environment variables

`NEXT_PUBLIC_SENTRY_DSN` (public by design) for production and preview; `SENTRY_AUTH_TOKEN`
(Sentry organisation token for source map upload, **sensitive**) for Vercel builds only. Never in
the repository. See [deployment.md](deployment.md).
