# Sushi King — design docs for the dev team

Snapshot of 12 Dec 2026. Source of truth stays in the NortBrand Claude project (`clients/sushiking/`) and Figma:
https://www.figma.com/design/fmo8uMz2q4pB5t35ZCVFLl/Sushi-King

## Read in this order
1. **`handoff/dev-handoff.md`**: start here. Demo scope, stack, Figma map with every node id, components → code, routes, data model for ordering, motion priorities, assets, content status, open questions, acceptance criteria.
2. **`decisions-log.md`**: every confirmed decision, plus the tone contract at the bottom. **Where it differs from any spec, the decisions log wins.**
3. **`handoff/github-issues.md`**: the 20 approved issues (labels, dependencies, scope, acceptance) and the `gh` script to create them.
4. **`handoff/tokens.css`**: generated from the Figma variables (colours, dark-section bands, radius, type utilities, motion tokens). Drop into Tailwind v4.
5. **`specs/motion-spec.md`** (v0.7): all motion, including the koi pond (§6b).
6. **`specs/reservations-technical-spec.md`**: availability model, data model, concurrency, RLS, no-show lifecycle.
7. `specs/design-direction-brief.md` and `specs/discovery-log.md`: background only (why the design looks the way it does).

## Superseded in the older specs (use the decisions log)
| Older doc says | Current decision |
|---|---|
| Light and Dark modes, theme toggle (brief, discovery log) | **One light theme.** `data-section="dark"` only re-colours the cinematic bands |
| Crimson primary buttons | **Aburi #B5502A** for the one primary action; crimson is the logo wordmark only |
| Motion + CSS only, no GSAP (brief) · GSAP + Lenis (discovery log) | Motion + CSS everywhere, **GSAP + ScrollTrigger only for the desktop O salão sequence**, no Lenis; koi pond is a plain rAF loop |
| Bookings for the next 30 days with a date picker; party size up to 8 (reservations spec §2, §8) | **Same day only**, Hoje + Almoço/Jantar, **max 4 online**, larger groups and other days by phone (staff app Reservas) |
| Walk-in reserve ~6 of 20 tables | **5 walk-in tables, 15 bookable online** |
| "Poucos lugares" | **Quase cheio** |
| No illustration | Two own illustrations: Takeaway delivery loop and the koi on the QR welcome |
| SMS confirmation + reminder in v1 | **Not in the demo**: on-screen confirmation only; SMS provider and budget still open |

## Prototype
`prototype/koi-pond.html`: the interactive koi pond for the QR welcome screen. Open it in any browser (no server needed); tap the water. The checkboxes under it are prototype-only controls. `prototype/koi.svg` is the koi vector (Figma component 131:332).

## Media not included (too large)
Photos and videos live in Kennedy's `sushimood/` folder; locations and status in `dev-handoff.md` §9. Ask Kennedy for a share link.
