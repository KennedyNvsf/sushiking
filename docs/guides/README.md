# Guides

Walkthroughs written with each pull request, by topic (not by ticket). Every guide is listed here.

| Guide                                        | Covers                                                                                                           |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [local-development.md](local-development.md) | Prerequisites, first run, scripts, env variables, local Supabase, project layout                                 |
| [ci.md](ci.md)                               | What CI runs, the bundle secret check, database tests, how to reproduce CI locally                               |
| [images.md](images.md)                       | Image register: source, licence and alt text for every image in the repo                                         |
| [deployment.md](deployment.md)               | Vercel project, preview and production deploys, protection, env vars per environment                             |
| [testing.md](testing.md)                     | The e2e page harness: checks, projects, adding a page or a check, running it                                     |
| [ui-components.md](ui-components.md)         | Tokens, dark bands, the base components and how to add one                                                       |
| [site-shell.md](site-shell.md)               | Header, mobile menu, reserve bar, footer, focus under fixed layers, building a page with a hero                  |
| [release.md](release.md)                     | The release guard: what blocks launch, how to mark it, how to run it                                             |
| [observability.md](observability.md)         | Sentry errors without personal data, the Content-Security-Policy, how to check both                              |
| [database.md](database.md)                   | Migrations, RLS and privileges, pgTAP, generated types (CI drift check), the menu schema and getMenu()           |
| [home.md](home.md)                           | The Home page: sections, responsive approach, the live "Hoje" line, prices, changing content                     |
| [precos.md](precos.md)                       | The Preços page: one source of truth for prices, the muted video and its pause control, reveals                  |
| [cardapio.md](cardapio.md)                   | The Cardápio page: paging by scroll or click, the hash, dark categories and header, the dish view                |
| [contactos.md](contactos.md)                 | The Contactos page: details, the Grupos e eventos form, the Server Action, rate limit and honeypot               |
| [reservar.md](reservar.md)                   | Booking: the Server Actions, live availability over Realtime, the cancel link, no-shows, rate limits             |
| [staff.md](staff.md)                         | The staff app: session refresh (proxy), login, roles and sections, creating logins                               |
| [performance.md](performance.md)             | The #20 pass: how to run Lighthouse, what was fixed (fonts, video, AVIF), results, what still costs              |
| [legal.md](legal.md)                         | Privacidade and the Livro de Reclamações: files, the facts the page states and what enforces them, before launch |
