# Legal pages (ticket #54)

`/privacidade` and the Livro de Reclamações link. The text is a NortBrand draft for Sushi King to
approve (tech-debt #55).

## Files

```
src/content/privacidade.ts             every word, as sections of label/value rows
src/app/(site)/privacidade/page.tsx    the page (static, one H1, Divider rows per section)
src/components/site/privacy-link.tsx   "Como tratamos os seus dados", under both consent boxes
src/content/shell.ts                   footer: Privacidade → /privacidade; Livro de reclamações (outbound)
e2e/privacidade.spec.ts                footer links, the retention facts, the form link
```

## Keeping it true

The page states facts the code enforces. Change them together:

| The page says                                                                      | Enforced by                                                                 |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Booking name, phone, email and notes deleted 2 days after the visit                | `private.anonymise_reservations()`, cron `anonymise-reservations` (ADR-008) |
| Messages deleted after 30 days                                                     | `private.purge_contact_messages()`, cron `purge-contact-messages`           |
| IP and phone become an irreversible code, deleted after a day                      | `clientKey()` (SHA-256), the `booking-phone:` key, and the same purge job   |
| No SMS, email, analytics or tracking cookies; one session cookie in the staff area | CLAUDE.md (not used on purpose); `src/proxy.ts` runs only on `/staff`       |
| Providers: Vercel, Supabase, Sentry (no personal data)                             | ADR-005, ADR-002; `src/lib/sentry/scrub.ts`                                 |

## Before launch

- The client approves the wording and sends the legal entity name and NIF (`example()` in the
  content file; `pnpm check:release` lists it).
- Production's Supabase region is chosen in #53; "servidores na União Europeia" is `example()`
  until then.
- Why the form link opens a new tab: following it from a half-filled booking or message would
  otherwise lose what the guest typed. Screen readers hear "(abre noutro separador)".
