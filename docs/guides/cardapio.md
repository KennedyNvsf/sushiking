# The Cardápio page

`/cardapio` (ticket #7) shows the menu one category at a time, with a dish view for every dish.
Figma: Desktop 103:480, Mobile 103:850, category states 112:981, dish view 113:759 / 113:864.
Motion: motion-spec §4d, with the lead's changes of 19 Dec: **scroll pages through the categories
on desktop**, **the header turns dark with the dark categories**, and **no Rodízio section**.

## Files

```
src/app/(site)/cardapio/page.tsx              server page: getMenu() → <MenuStage>
src/content/cardapio.ts                       every string, the category photos by slug, DARK_FROM_SLUG
src/features/cardapio/menu.ts, queries.ts     menu types and the cached getMenu() (ticket #6)
src/features/cardapio/stage/menu-stage.tsx    the stage: intro + index, chips, category, rail
src/features/cardapio/stage/menu-row.tsx      Menu row (102:504) and the price tag
src/features/cardapio/stage/dish-dialog.tsx   the dish view: desktop dialog, mobile sheet
src/features/cardapio/stage/dish-video.tsx    the provisional dish video with pause and progress
src/features/cardapio/stage/use-category-hash.ts   the category in the URL hash
src/components/site/dark-band.ts              tells the header a dark band is behind it
public/images/cardapio/                       dish video and poster (docs/guides/images.md)
```

## Runtime flow

1. **Build.** The page is a Server Component. `getMenu()` is a `'use cache'` function (tag `menu`,
   `cacheLife('hours')`), so the page **prerenders at build** (`○ /cardapio  1h`) and revalidates
   hourly or when an action calls `updateTag('menu')`. The build reads the demo project, so CI
   needs the public Supabase URL and key ([ci.md](ci.md)). If the menu is empty the stage shows
   an empty state; if Supabase fails at build, the build fails instead of shipping an empty menu.
2. **Hydration.** `MenuStage` gets the whole menu as props (plain objects). The server HTML shows
   category 01; the browser then reads the hash (`/cardapio#bebidas`) and switches to it.
3. **Which category is open?**
   - **Desktop tall enough** (`PINNED`: ≥ 1024 px wide and ≥ 700 px tall, CSS variant `pin:`): the
     stage pins (`sticky`, full viewport height) inside a track that is
     `100dvh + 8 × 70vh` tall. `useScroll` gives the progress through the track and
     `floor(progress × 8)` is the category. Scrolling past 08 releases the pin and the footer
     follows. Scrolling _replaces_ the hash (no history entry per step).
   - **Clicks** on the index, the chips or ← → ↑ ↓ / Home / End _push_ the hash (`openCategory`),
     so back/forward step through what the visitor opened. While pinned, a click, back/forward
     or a shared link scrolls to that category's step (`CATEGORY_OPENED` / `popstate`), never the
     hash we replace ourselves while scrolling.
   - **Phones, tablets and short windows**: the hash alone decides; the page scrolls normally.
     Tablets (768–1023) show no category photo (lead, 19 Dec); phones and desktop do.
4. **Dark categories.** From Sobremesas (`DARK_FROM_SLUG`) the section gets
   `data-section="dark"`, so every token flips and the background crossfades (400 ms). An
   IntersectionObserver checks whether the stage is behind the header; when both are true,
   `setDarkBand(true)` sets `html[data-dark-band]` and the header takes `data-section="dark"` too.
   Leaving the page clears it.
5. **Dish view.** Each row is a button. Clicking stores `{categoryIndex, itemIndex, trigger}`.
   Radix Dialog gives the focus trap, Esc, the scrim click and the label (the dish name is
   `Dialog.Title`). On close, `onCloseAutoFocus` sends focus back to the row. Desktop: centred
   dialog, video 560 × 680 left, details right, scrim ink 60 % + 8 px blur. Below 1024 px: a sheet
   from the bottom; drag the video area down (or flick) to close. Anterior / Seguinte crossfade
   the details inside the open view.
6. **Video.** One provisional file for every dish. It loads only when the view opens, plays muted
   and looped, pauses with the tab hidden, has an always-visible pause button (WCAG 2.2.2), and a
   gold line follows the loop (requestAnimationFrame, not `timeupdate`). Reduced motion: no
   autoplay, poster and play button.

## Motion

| What            | How                                                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Category change | Outgoing block fades and drifts 12 px the way you travel with a 2 px blur (200 ms); incoming title rises from the other side, rows 40 ms apart (320 ms) |
| Photo           | Fades in and settles from scale 1.04 (450 ms, from 80 ms)                                                                                               |
| Index marker    | Gold dash slides between rows (`layoutId`, spring, no bounce)                                                                                           |
| Rail            | Numeral rolls like an odometer; track and head dot glide to n/8                                                                                         |
| 06 → 07         | Stage and header switch to the dark palette (400 ms)                                                                                                    |
| Dish view       | Dialog: 320 ms spring in, 220 ms out. Sheet: 400 ms drawer curve in, 280 ms out                                                                         |
| Reduced motion  | 150 ms crossfades, no drift, blur, roll or scale; video does not autoplay                                                                               |

## Decisions and trade-offs

- **Scroll paging without hijacking the wheel.** The spec asks for "one gesture = one category"
  with input locks. We map the scroll position to the category instead: it works the same with a
  wheel, a trackpad, the keyboard and the scrollbar, needs no event lock, and stays accessible.
  A long trackpad swipe can move more than one step (70 % of the viewport each).
- **Hash as state.** No client state library (CLAUDE.md): `useSyncExternalStore` over the URL.
- **No Rodízio section** (lead, 19 Dec), so the stage leads straight into the footer.
- **Details not in the data yet.** Peças, alergénios and picante say "A confirmar" until the
  client's menu adds them to the schema (tech-debt #37). Allergens are never guessed.
- **Chips centre themselves** by scrolling the row only, and only for keyboard focus, so a tap
  never slides the chip from under the finger.

## How to extend

- **Real dish data**: add columns in a migration, map them in `toMenuItem`, and replace
  `cardapio.dish.details` with the item's values.
- **Per-dish video or photo**: `menu_items.photo_path` already exists; pass a `src` to
  `DishVideo` (or show the photo) when present.
- **Another dark category**: move `DARK_FROM_SLUG` or turn it into a set of slugs.
- **Tests**: `e2e/cardapio.spec.ts` (chips + hash, back/forward, deep link, scroll paging, dark
  header, dialog label/Esc/focus) and the shared harness route in `e2e/harness/routes.ts`.
