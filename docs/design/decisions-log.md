# Sushi King — Decisions Log

Short record of confirmed decisions. **Where this log differs from a spec, this log wins** until the specs are revised.
Specs: `design-direction-brief.md` · `reservations-technical-spec.md` · `motion-spec.md`

| Date | Decision | Source |
|---|---|---|
| 10 Dec 2026 | ~~Light and Dark modes~~ (dark mode removed 12 Dec); aesthetic, minimalist, Asian-themed; not cluttered, hard to understand or generic | Kennedy |
| 10 Dec 2026 | No takeaway ordering on the website; live table reservations added | Kennedy |
| 11 Dec 2026 | Copy voice: warm, plain Portuguese, one playful line, never in UI controls | Kennedy |
| 11 Dec 2026 | ~~Default modes: website follows the system setting~~ (superseded 12 Dec: light only); staff app light | Kennedy |
| 11 Dec 2026 | Takeaway: information only, links to Uber Eats and Bolt Food | Kennedy |
| 11 Dec 2026 | ~20 tables; lunch 12–15, dinner 19–23; no time limit at the table | Kennedy |
| 11 Dec 2026 | Auto-confirm when available; staff clear tables in a dashboard and the website syncs live; no-show released after 15 min | Kennedy |
| 11 Dec 2026 | Notifications v1: on-screen confirmation + SMS confirmation + SMS reminder 2h before with a cancel link; email optional; WhatsApp v2 | Kennedy approved |
| 11 Dec 2026 | Tables mostly 4 seats, some 2 seats (exact layout after proposal acceptance) | Kennedy |
| 11 Dec 2026 | Walk-in reserve: **5 tables** never bookable online (15 bookable) | Kennedy |
| 11 Dec 2026 | **Largest online party: 4 people.** Larger groups call the restaurant. No table joining online. *Supersedes the spec's 6/8.* | Kennedy |
| 11 Dec 2026 | **Online bookings are same-day only.** No date picker: the flow shows "Hoje" + a Lunch/Dinner switch (lunch shows "Terminou" once it has ended) + party size + time. Other days by phone. Flow is 2 steps (Hora → Dados) + confirmation. *Supersedes the spec's "next 30 days" and date step.* SMS reminder 2h before still applies when the booking is more than 2h ahead. | Kennedy |
| 11 Dec 2026 | Floor view designed for laptop and tablet for now | Kennedy |
| 11 Dec 2026 | **Light mode uses a white canvas** (#FFFFFF); cards and inputs use paper/50 (#FAF8F5) with subtle borders. Matches the real white logo wall. | Kennedy |
| 11 Dec 2026 | Slot status labels: Livre · Quase cheio · Esgotado | Design |
| 11 Dec 2026 | Crimson stays reserved for the single primary action, including in the staff app | Design |
| 11 Dec 2026 | Gold ring motif kept for meaningful moments only: intro, Preços and Reservar section heads, booking confirmation. Removed from price cards and other section heads. | Design review |
| 11 Dec 2026 | ~~Room section is a full-bleed photo~~ superseded by the O salão walk (below) | Design review |
| 11 Dec 2026 | Buttons have a visible focus state (3px gold ring, keyboard focus only) | Design review (accessibility) |
| 11 Dec 2026 | ~~Motion stack: Motion + CSS only, no GSAP~~ see the O salão library entry below | Design + NortBrand engineering standard |
| 11 Dec 2026 | **Prices: lunch 13,90 €, dinner 17,90 €** (per person, rodízio) | Kennedy |
| 11 Dec 2026 | Hero uses the sizzling shrimp and beef plate photo; copy "Feito na hora. À vontade." with an info rail (Almoço · Jantar · Hoje) | Kennedy + design |
| 11 Dec 2026 | Preços photo: the blossom-tree table corner | Kennedy |
| 11 Dec 2026 | Feito na hora and Cardápio headlines set in Shippori Mincho Medium (one step heavier), for review | Kennedy (trial) |
| 11 Dec 2026 | **O salão:** scroll-scrubbed walk through the room (canvas image sequence, not video) that ends on the logo wall, whitens to the centred lockup, and flies the emblem into the Reservar ring. Desktop plays the portrait footage in a 9:16 panel until the wall. Feasibility in motion-spec §4b | Kennedy brief |
| 11 Dec 2026 | **Motion stack: Motion + CSS everywhere, plus GSAP + ScrollTrigger for the desktop O salão sequence only.** Both libraries are justified here; GSAP is scoped to that section, lazy-loaded at ≥1024px, and recorded as an ADR in the repo. Native scroll, no Lenis/WebGL | Kennedy |
| 11 Dec 2026 | **Mobile has no O salão section.** O cardápio leads straight to Reservar, which uses the standard Emil reveals | Kennedy |
| 11 Dec 2026 | Peça na mesa on white: paper tile with the phone and a QR table tent, and a serif divider list (zen, calm references) | Kennedy |
| 11 Dec 2026 | Takeaway redesigned: "Em casa, também." with Uber Eats, Bolt Food and pickup rows on the left, looping delivery illustration on the right | Kennedy |
| 11 Dec 2026 | Hero headline in Jost Regular (trial, replaces Shippori in the hero only); hero photo edge blended so the image runs seamlessly under the nav | Kennedy |
| 11 Dec 2026 | All section headlines on the page use Shippori Mincho Medium (was a trial on two sections) | Kennedy |
| 11 Dec 2026 | Reservar: the room photo beside the heading is replaced by the vector emblem | Kennedy |
| 11 Dec 2026 | Peça na mesa step titles in Jost Medium 24; Peça na mesa and Takeaway illustration areas sit on white (no paper tile) | Kennedy |
| 11 Dec 2026 | Takeaway illustration: courier in crimson, scooter front in green (#34D186), no necklace on the customer | Kennedy |
| 12 Dec 2026 | Preços uses the new blossom-table photo (tableref.png). Prices on the price cards set in Jost Regular, matching the hero headline | Kennedy |
| 12 Dec 2026 | O salão mirrors Feito na hora (room panel 584 × 697 on the left, copy right, same labels and rail) | Kennedy |
| 12 Dec 2026 | **Tone locked for the whole site** (see "Tone contract" below). Horário rebuilt in the editorial split; mobile Light aligned to desktop; (dark pages later removed) | Kennedy |
| 12 Dec 2026 | **No dark mode.** The website has one theme (light). No theme toggle in the header. Dark pages deleted. The colour variable mode formerly "Dark" is renamed "Dark section" and only colours the cinematic bands (hero, Feito na hora, O salão, cardápio cover, footer) | Kennedy |
| 12 Dec 2026 | **Navigation:** Preços · Cardápio · Reservar · Contactos + "Reservar mesa" button. O salão and Takeaway leave the nav (they stay as sections on Home). Each nav item is a dedicated page: /precos, /cardapio, /reservar, /contactos | Kennedy |
| 12 Dec 2026 | Figma file reorganised: 00 Cover · 01 Foundations · 02 Components · 03 Website · 04 Flows · 05 Staff app · 06 Motion storyboards · 07 Moodboard · 08 Documentation. New components: Nav (desktop/mobile), Text link, Divider row. New styles: Display/Hero, Mobile/Hero, Price/XL; headline styles now Shippori Medium | Design |
| 12 Dec 2026 | **Contactos page** (/contactos, desktop + mobile): contact details as divider rows (phone, address, hours, Instagram, takeaway), Reservar mesa / Ligar / Obter direções, map frame 584 × 697, and a "Grupos e eventos" message form (assunto, nome, telemóvel, data, pessoas, email opcional, mensagem). New Textarea component | Design |
| Pending | Where the contact form goes (restaurant email or the staff app) and who answers; form needs spam protection and a privacy line approved by the client | Dev team + client |
| 12 Dec 2026 | **Reservar page** (/reservar): desktop 1 Hora (policy rows + live picker), 2 Dados (summary + nome, telemóvel, email opcional, notas, consent), Confirmado (ring + check, booking rows with code, cancel note). Mobile: 1 Hora page + existing Dados sheet and Confirmado screens. Notes field added for allergies / high chair | Design |
| 12 Dec 2026 | Text link has an "Outbound arrow" toggle: arrow only for links that leave the site (directions, phone, Instagram); off for Alterar, Voltar, Cancelar, calendar | Design |
| 12 Dec 2026 | **Cardápio page** (/cardapio): the booklet section, then "Menu completo" with a sticky category index (desktop) or sticky category chips (mobile), one block per category (photo where we have a real one, then menu rows), and a dark "Rodízio" band with prices and Reservar mesa. New Menu row component (Incluído / Extra / Bebida). Dishes and prices are placeholders until the client sends the real menu | Design |
| 12 Dec 2026 | Website page canvas: each site page sits side by side in one row (Home, Contactos, Reservar, Cardápio, then Preços), labelled with its route | Kennedy |
| 12 Dec 2026 | **Accent colour changed from crimson to "aburi" #B5502A**, sampled from the seared salmon in Feito na hora (photo median #AF5F25, moved toward the salmon hue and darkened for contrast). White text on it 5.07:1 (AA). Hover #9C4424, pressed #843A1F, links in dark sections #E8987A. Crimson now lives only in the logo wordmark; "Esgotado" keeps its own status red | Kennedy |
| 12 Dec 2026 | Cardápio page v2: booklet removed from this page; intro + index merged into one sticky left column; a sticky progress rail on the right (big numeral, category, gold track); Sobremesas and Bebidas moved into a dark "Para terminar" section in the Feito na hora palette, and the page crossfades to dark when you scroll into it. Motion in motion-spec §4d | Kennedy |
| Pending | Dessert photo (e.g. gelado frito) for the Sobremesas panel | Client |
| 12 Dec 2026 | Cardápio is **paged**: one category per view; scroll, swipe or a click on the index crossfades to the next category instead of scrolling the page. Tapping a dish opens a dish view (video + description + details). Provisional category photos and one provisional dish video (general-view.mp4) in place. Rodízio section uses the Feito na hora layout on white | Kennedy |
| 12 Dec 2026 | Cardápio Rodízio photo is the slate board of rolls ("tudo.jpg"), desktop and mobile | Kennedy |
| 12 Dec 2026 | **Preços page** (/precos, desktop + mobile): editorial split "Um preço, à vontade." with both prices and hours, Reservar mesa + Ver o cardápio, blossom-table photo right; then "Como funciona" mirrored (photo left): "Tudo à vontade, menos as bebidas." with divider rows (rondas, tempo à mesa, como pedir, bebidas, pratos extra, crianças). Mobile stacks the same content | Design |
| 12 Dec 2026 | **Children 5 to 9 years: 8,90 €** (shown in the Crianças row on Preços) | Kennedy |
| 12 Dec 2026 | Preços: the top photo becomes the preço video (from 0:26, muted loop; trimmed file and poster in sushimood/Claude outputs); Como funciona uses the "all" photo grid | Kennedy |
| 12 Dec 2026 | **QR ordering, guest phone** (Figma page 05): Bem-vindo → Cardápio (category chips, dish rows with photo and a − n + stepper) → Ronda sheet (kitchen note, extras this round) → Ronda enviada toast → A minha mesa (rounds with Enviada / A preparar / Servida, extras and drinks to pay at the till) → Sem ligação error. No payment in the app. Menu item gained an "Added" variant with a Qty property; new Round status component. Figma pages renumbered: 05 QR ordering, 06 Staff app, 07 Motion, 08 Moodboard, 09 Documentation | Design |
| 12 Dec 2026 | QR Bem-vindo cover is a koi loop instead of a photo: our own koi vector (Koi component; red patches, aburi-brown spine/fins, no blue), animated SVG in CSS (transform only), 36 s cycle: school of five → pair → one slow koi, always at least one fish in view; tail sways, fins flap; reduced motion shows a still of three koi. File: koi-loop.svg | Kennedy |
| 12 Dec 2026 | Chips (category and subject chips) use a 4px corner radius instead of pills | Kennedy |
| 12 Dec 2026 | Staff floor view: the Livres / Reservadas / Ocupadas counts use the same style as the "Mesa N" labels (Kitchen/Item, Jost Medium 22) | Kennedy |
| 12 Dec 2026 | **Kitchen panel** (staff app, laptop + tablet, tab "Cozinha"): columns Novos (oldest first, gold 2px outline, "Começar") → A preparar ("Servido", time in amber after 10 min) → Servidos (last 15 min, collapsed, "Desfazer"). Card: table in Kitchen/Table, round, time since sent, Order lines (new component: Qty, Dish, Extra badge), guest note in an amber strip. Drinks are not sent to the kitchen (assumption) | Design |
| 12 Dec 2026 | **QR welcome cover becomes an interactive koi pond** (supersedes the CSS loop): white background, one koi size (176 px), 1–3 koi drifting right; tapping sends a ripple and nearby koi flee with a C-start escape, then calm down. Built as one rAF steering loop in a small client component, no animation library; reduced motion shows two koi at rest. Spec: motion-spec §6b. Prototype: https://claude.ai/artifact/TGG4ZUMFoM4qRGJieE2kj2 | Kennedy |
| 12 Dec 2026 | **Staff app · Reservas** (laptop + tablet): today's bookings for the selected service (time, name and party, source Site/Telefone, status, notes, actions Chegou / Não veio / Desfazer) and a phone-booking form (any day, any party size; date, service, party, live slots, name, phone, notes). On tablet the form opens from "+ Telefone". New Booking status component: Confirmada, A chegar, Atrasada, Sentada, Não veio, Cancelada. Documentation page updated to the new page numbering (05 QR ordering, 06 Staff app, 07 Motion, 08 Moodboard, 09 Documentation) with a v0.4 changelog | Design |
| 12 Dec 2026 | Mobile booking details sheet gains "Notas (opcional)" (allergies, high chair), matching desktop. Hero "Ver o cardápio" is now the Text link component (was a ghost button) | Design |
| 12 Dec 2026 | **No client design review yet.** Design handed off to dev for a working demo (website + live same-day bookings + QR ordering + kitchen panel; Sala/Reservas as stretch). Handoff: `handoff/dev-handoff.md` + `handoff/tokens.css`. Portal: Design stage completed, Development started (milestone posted, no email) | Kennedy |
| 12 Dec 2026 | **20 development tickets approved** (milestone "Development · Demo"). Portal: created in the Development stage, To do; infra, database and backend tickets are team-only, feature tickets client-visible. GitHub: issue bodies ready in `handoff/github-issues.md`, to be created when the dev team creates the repo | Kennedy |
| Assumption | No per-round item limit and no guest count entered in the app (staff charge the rodízio at the till). Confirm with Sushi King | Design |
| Pending | Closing days and the list of chargeable extras (noted on Preços); whether under-5s eat free and whether the children's price is the same at lunch and dinner | Client |
| Pending | Real dish videos and descriptions (one per dish) and photos for Cozinha chinesa and Bebidas | Client |
| Pending | Official Uber Eats and Bolt Food logos (placeholders in the design) | Client / Kennedy |
| Pending | Room walk reshoot on a gimbal (portrait + landscape), or approval to use the stabilised herointro clip | Client |
| Pending | SMS budget and provider (discuss with client and dev team) | — |
| Pending | Exact table map (seats per table) | After proposal acceptance |
| Pending | Last arrival times (assumed lunch 14:00, dinner 21:30) | Client |

## Tone contract (12 Dec 2026)
Use this for every new screen. Where a spec differs, this wins.
- **Canvas:** white page, no grey tiles behind content. Dark bands (Feito na hora, O salão) carry the cinematic moments. Hero is always black, blended into its photo.
- **Editorial split:** text column + one 584 × 697 photo or media panel, alternating sides down the page (Feito na hora right, O salão left, Horário right). Corner labels on photos are 10px caps.
- **Type:** section headlines Shippori Mincho Medium; hero headline and prices Jost Regular; UI, lists and steps Jost (step titles Jost Medium 20–24); overlines 12px caps in gold text.
- **Lists:** thin divider rows with a small caps tag or key column, never cards or bullets. Active row in ink, others muted.
- **Links:** ink text with an underline and a drawn arrow. Aburi orange (#B5502A) only for the one primary action. No emoji glyphs.
- **Imagery:** real restaurant photos. Illustration only in two places, both our own vectors: the Takeaway delivery loop and the koi on the QR welcome.
- **One theme:** light only, no dark mode or theme toggle.
- **Motion:** scroll tells the story (Feito na hora wipe, Cardápio booklet, O salão walk); everything else stays calm (Emil defaults).
