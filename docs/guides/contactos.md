# The Contactos page

`/contactos` (ticket #11): the restaurant's details, the actions, the map slot, and the
"Grupos e eventos" form that stores a message for Gerente. Figma: Desktop 93:190, Mobile 93:352.

## Files

```
src/app/(site)/contactos/page.tsx          static page: details + form section
src/content/contactos.ts                    every string (facts come from restaurant.ts)
src/features/contactos/contact-details.tsx  H1, divider rows, Reservar mesa / Ligar / Obter direções, map slot
src/features/contactos/contact-form.tsx     the form (client): React Hook Form + the shared schema
src/features/contactos/schema.ts            Zod schema, phone → E.164, Lisbon "today", RPC arguments
src/features/contactos/actions.ts           Server Action sendContactMessage()
supabase/migrations/20261219120000_contact_messages.sql   table, function, RLS, rate limits, purge
```

## Runtime flow

1. The page is **static** (`○ /contactos`): nothing reads the request at render. The form is a
   Client Component; the date picker's minimum (today in Lisbon) is read in the browser, because
   a date computed at build time would go stale.
2. **In the browser** React Hook Form validates with `contactSchema` on blur and on submit.
   Errors show under each field with an icon and text, `aria-invalid` and `aria-describedby` are
   set, and the first invalid field takes focus.
3. **Submit** calls the Server Action `sendContactMessage(values)`:
   - it validates again with the same schema (never trust the browser);
   - a filled honeypot (`website`, off-screen and out of the tab order) returns success and
     stores nothing, so bots learn nothing;
   - it hashes the visitor's IP (`x-forwarded-for`, set by Vercel) with SHA-256 as the rate-limit
     key;
   - it calls `submit_contact_message()` with the anon key. The database validates, rate-limits
     and inserts in one transaction ([database.md](database.md#contact-messages-ticket-11)).
4. **Result.** Success replaces the form with a confirmation that takes focus. Rate limited or
   failed: an error toast with "Tentar", and the typed values stay. On a failure only the
   Postgres error code goes to Sentry: the message and details could quote the name or phone.
5. **Afterwards** only Gerente can read the message (Mensagens view, a later ticket), and it is
   deleted after 30 days.

## Decisions and trade-offs

- **One schema** for browser and server; the database repeats the hard limits as constraints.
- **Phone numbers** are accepted the way people write them ("912 345 678", "+351…", "00351…")
  and stored as E.164.
- **Consent checkbox**: required by CLAUDE.md (Key flows) but not drawn in Figma; built from the
  existing tokens (tech-debt).
- **Map slot**: the map image is not supplied (tech-debt #3), so the panel shows the address and
  points to "Obter direções" instead of an empty box.
- **No email or SMS** is sent (brief §10): the restaurant reads messages in the staff app.

## How to extend

- **A new field**: add it to the migration (new migration file), the function arguments, the
  schema, `toRpcArgs` and the form, then regenerate the types.
- **Different limits**: change the two `hit_rate_limit` calls in `submit_contact_message()` in a
  new migration and update the pgTAP test.
