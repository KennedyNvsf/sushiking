# ADR-003: Anonymous guests via a per-table QR token

- **Status:** Accepted, 12 Dec 2026 (brief §3, §8, §20)

## Context

Guests at a table order from their phone. Asking them to sign up would kill the flow, and
there is no payment in the app.

## Decision

- Each table has a random `qr_token` (at least 128 bits), unique and **rotatable by Gerente**.
  The QR code links to `/mesa/[token]`.
- The token maps to the table's **one open session** (partial unique index); the session opens
  on the first round or on "Sentar" and closes on "Libertar mesa".
- Guests never query tables directly. **Server Actions** validate the token, the session and the
  items with Zod, then call security-definer functions. Round submits are rate-limited per session.

## Consequences

- Anyone with a photo of the QR can order for that table until the session closes or the token
  rotates; staff see every round and charge at the till, which bounds the risk.
- Token rotation, cross-session access and rate limits get pgTAP tests (ticket #12, #13).
