# UI components and design tokens

The base components every page builds on (ticket #2). See them, in every state and inside a dark
band, at **`/dev/ui`** (local and previews; 404 in production).

## Tokens

- `src/app/globals.css` imports `docs/design/tokens.css` in place. Every colour, radius, text style
  and motion duration in a component comes from there: `bg-primary`, `text-fg-muted`,
  `rounded-sm`, `text-label`, `duration-(--dur-press)`, `ease-out`.
- **Dark bands are not a theme.** Put `data-section="dark"` on a section and the same semantic
  tokens switch to their night values inside it, so components need no dark variants. Assets are
  drawn in `currentColor` for the same reason (below).
- Two local overrides, both logged in `docs/tech-debt.md`: `text-price-l` weight 400 (decisions log
  wins over tokens.css) and the toast width (420 px, Figma 23:72).

## Components (`src/components/ui/`)

| Component                   | Figma         | Notes                                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                    | 22:35         | `variant`: primary (the one main action per view), secondary, ghost. `loading` shows the spinner, keeps the width, sets `aria-busy` and disables the button so a form can't submit twice. `asChild` renders a single child (a `Link`) with button styles. Press scales to .97 in 140 ms; reduced motion skips the scale.                                                               |
| `TextLink`                  | 90:7          | Internal links use `next/link`, no arrow. `outbound` renders `<a>` with the drawn arrow; with `target="_blank"` it adds `rel="noopener noreferrer"` and "(abre noutro separador)" for screen readers.                                                                                                                                                                                  |
| `Input`, `Textarea`         | 23:17, 93:342 | Built on `Field`: the label is always visible, the helper sits below, and `error` replaces the helper with an icon + text and sets `aria-invalid` and `aria-describedby`. Focus and error draw a 2 px border as border + 1 px inset ring, so nothing shifts. `id` is required (it links label, helper and error). Textarea is 140 px and grows with content (`field-sizing: content`). |
| `DividerList`, `DividerRow` | 90:11         | A `<dl>`: caps key + Jost value with a top rule; the list adds the bottom rule. Lists are divider rows, never cards or bullets.                                                                                                                                                                                                                                                        |
| `Segmented`                 | 30:24         | Radix ToggleGroup, client component. One option is always selected (Radix's deselect is ignored); `disabled` options ("Terminou") can't be chosen. The selected block slides with the `snappy` spring through a Motion `layoutId`; arrow keys move between options.                                                                                                                    |
| `Toaster` + `notify`        | 23:72         | Sonner, styled to Figma (ink bar, status ring, Body/S). Use `notify.success`, `notify.info` (4 s) and `notify.error(message, { label, onClick })`, which stays until dismissed and always offers an action. `<Toaster />` is mounted once in the root layout.                                                                                                                          |
| `MaskIcon`                  | —             | Paints a Figma SVG from `public/ui/` in `currentColor` via CSS mask: one file per shape, any colour, correct in dark bands. Decorative (`aria-hidden`).                                                                                                                                                                                                                                |

Shared helpers:

- `cn()` (`src/lib/cn.ts`): clsx + tailwind-merge, taught the tokens.css text styles so `text-label`
  and `text-fg` don't cancel each other (unit-tested).
- `spring` (`src/lib/motion.ts`): the motion-spec springs. `MotionProvider` in the root layout sets
  `reducedMotion="user"` for every Motion animation.

## Server and client boundary

Everything is a Server Component except `Segmented`, `Toaster` and `MotionProvider` (state, Motion,
Sonner). Pages stay static: `/` and `/dev/ui` both prerender (`○` in the build output).

## Adding a component

1. Read the node with Figma's design context and the component's description in Figma.
2. Build it in `src/components/ui/` from tokens only. If Figma uses a value with no token, ask
   design or log it in `docs/tech-debt.md` with the node id.
3. Export assets into `public/ui/`, draw them with `MaskIcon`, and add them to
   [images.md](images.md).
4. Add every state to `/dev/ui` in both bands: the e2e harness then checks it with axe, overflow,
   keyboard focus and reduced motion at all four breakpoints.

`components.json` points the shadcn CLI at these folders; anything added with `shadcn add` must
be restyled with our tokens before it's used.
