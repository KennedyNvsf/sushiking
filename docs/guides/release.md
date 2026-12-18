# Release guard

`pnpm check:release` is the strict pre-launch check (CLAUDE.md). It fails until the product is
ready to go live, so it is **not** part of per-PR CI. Run it with `--warn` any time to see what is
left; run it without `--warn` on the launch checklist, with production environment variables
loaded (for example `vercel env pull --environment production .env.production.local`, then run it
with those variables exported).

```bash
pnpm check:release --warn   # report, exit 0
pnpm check:release          # report, exit 1 if anything is left
```

## What it checks

| Rule            | Fails when                                                                                                                                                                          | Fix                                                                      |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Example content | `src/content/**` still wraps copy or values in `example(...)`                                                                                                                       | Replace with the client's real copy and drop the wrapper                 |
| `TODO(launch)`  | the marker appears anywhere in `src/`                                                                                                                                               | Do the thing it describes                                                |
| Image register  | an image in `public/` isn't in `docs/guides/images.md`, a registered file is missing, or a row is `provisional` / `placeholder`                                                     | Register it, or replace the asset with the final one and mark it `final` |
| Production env  | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SENTRY_DSN`, `SUPABASE_SERVICE_ROLE_KEY` or `SENTRY_AUTH_TOKEN` is unset or empty | Set it in Vercel (production)                                            |
| Tech debt       | a row in `docs/tech-debt.md` is tagged `[blocks launch]`                                                                                                                            | Resolve it and delete the row                                            |
| Next.js config  | `next.config.ts` defines a `webpack` config                                                                                                                                         | Turbopack builds production; move the setting to `turbopack`             |

## Marking things that must change before launch

- **Example content** (CLAUDE.md: dish names, extra prices, phone, closing days, last arrivals):
  `import { example } from './example'` and wrap the value, `phone: example('252 217 286')`. It
  returns the value unchanged; the guard lists every use.
- **Code:** `// TODO(launch): use the real listing URL`.
- **Debt:** put `[blocks launch]` at the start of the row's Item cell.

## How it is built

- `scripts/release-checks.ts`: each rule is a pure function from file contents to findings, so
  each has a passing and a failing unit test (`scripts/release-checks.test.ts`).
- `scripts/check-release.ts`: reads the files, runs the rules, prints the report. Node 26 runs the
  TypeScript directly (type stripping), so there is no build step; imports keep their `.ts`
  extension (`allowImportingTsExtensions` in `tsconfig.json`).

To add a rule: write the function and its two tests, then add a section in `check-release.ts`.
