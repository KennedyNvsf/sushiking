# ADR-001: One Next.js app

- **Status:** Accepted, 12 Dec 2026 (brief §5, §18, §20)
- **Deciders:** Kennedy (lead), NortBrand dev

## Context

Sushi King needs a public website, a guest QR ordering app on phones and a staff app on
laptops and tablets. They share the menu, tables, sessions and bookings, and the team has four
weeks to the demo, two of them holidays.

## Decision

Build all three in **one Next.js App Router app**, separated by route groups and folders:
`src/app/(site)/` for the website, `src/app/mesa/[token]/` for guests, `src/app/staff/` for
staff. No monorepo: there is no second app to share code with.

## Consequences

- One deploy, one set of types and Zod schemas, one design system.
- Route-level separation matters: guest and staff code must not leak into the website bundle.
  Feature code lives in `src/features/<feature>/`.
- Staff routes need auth checks in the server layer, not only in the UI (ADR-004).
