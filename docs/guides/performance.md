# Performance and accessibility pass (ticket #20)

How the pre-demo pass was run, what it found and fixed, and how to measure again.

## How to measure

Lighthouse is not a project dependency; run it once against a production build:

```
pnpm build && pnpm start --port 3100
CHROME_PATH=<Playwright's chromium> pnpm dlx lighthouse@13.9.1 http://localhost:3100/ \
  --chrome-flags="--headless=new" --throttling.cpuSlowdownMultiplier=2 \
  --only-categories=performance,accessibility,best-practices,seo --view
```

Lighthouse's mobile preset slows the CPU 4×, tuned for a desktop with a benchmark index of about
1000 or more. The development laptop scores **488**, so 4× there means roughly a phone twice as slow
as Lighthouse's reference; `--throttling.cpuSlowdownMultiplier=2` brings it back to that reference.
The numbers that count are PageSpeed Insights on the deployed preview (Google's hardware).

## What it found and fixed

| Problem                                                                                                                                   | Effect                                             | Fix                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Shippori Mincho is a Japanese family split into ~100 numbered unicode-range slices; none match `latin`, so next/font **preloaded all 78** | 126 font files, **3.85 MB** on Home                | `preload: false` for that family (`src/app/fonts.ts`): the browser fetches only the slices a page uses. Home 4.4 MB → 0.66 MB |
| Preços video 720 × 1280, 3.5 MB, autoplays when in view                                                                                   | 4.1 MB page on phones                              | A 540 × 960 encode (2.1 MB) for screens under 768 px via `<source media>`                                                     |
| `next/image` served WebP only (the default)                                                                                               | CLAUDE.md asks for AVIF                            | `images.formats: ['image/avif', 'image/webp']`: the hero is 13 KB instead of 18.6 KB                                          |
| No favicon                                                                                                                                | A 404 on every page (best practices)               | `src/app/favicon.ico`, `icon.svg`, `apple-icon.png` from the emblem                                                           |
| Zod 4 probes `new Function` for a fast path                                                                                               | A CSP violation in the console on pages with forms | `z.config({ jitless: true })` in `src/instrumentation-client.ts`                                                              |

## Results (local, calibrated, mobile)

| Page           | Performance | Accessibility | Best practices | SEO | LCP   | TBT    |
| -------------- | ----------- | ------------- | -------------- | --- | ----- | ------ |
| Home           | 54          | 97\*          | 100            | 100 | 4.2 s | 1.75 s |
| Reservar       | 61          | 100           | 100            | 100 | 5.8 s | 0.55 s |
| Preços         | 71          | 100           | 100            | 100 | 2.1 s | 1.48 s |
| Cardápio       | 73          | 100           | 100            | 100 | 1.9 s | 1.40 s |
| Contactos      | 73          | 100           | 100            | 100 | 1.4 s | 1.76 s |
| Staff · Entrar | 77          | 100           | 100            | 63† | 1.4 s | 1.12 s |

\* The one finding is the menu button's contrast over the hero: axe cannot see the dark hero behind
the fixed header and measures against the white page. The harness excludes the header from axe
over the hero and checks the dark band itself (`checkHeaderOverDarkBand`), which passes.
† `noindex` on purpose (staff pages).

Before the fixes, uncalibrated: Home 35 performance with a 16.4 s LCP and 4.4 MB.

## What still costs (tech-debt #54)

- **Blocking time** of 1–1.8 s on every page, including the near-empty login: React and the Sentry
  browser SDK hydrating on a slow CPU. Candidate: load Sentry after the page is interactive.
- **Home LCP**: the load sequence (lead, 19 Dec) holds the hero copy until 1.85 s on a first visit,
  so LCP can't be lower than that plus rendering.
- **Reservar LCP**: the slots render after the server reads today's availability from Supabase;
  on Vercel (same region) this is far shorter than from this laptop.
