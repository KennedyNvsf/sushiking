# ADR-008: Personal data retention

- **Status:** Accepted, 12 Dec 2026 (brief §4, §8; overrides the reservations spec's 90 days)

## Decision

- **Reservations:** personal data (name, phone, email, notes) removed **2 days after the booking
  date** by pg_cron. The row is anonymised, not deleted, so availability history stays
  consistent (open question Q7, decided in M3).
- **Contact messages:** deleted **30 days** after they arrive, by pg_cron.
- Sentry never receives booking names, phones or contact messages.

## Consequences

- Both jobs get pgTAP tests (ticket #9 and the contact schema ticket).
- The privacy page (before launch) states these periods.
