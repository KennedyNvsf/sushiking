# ADR-004: Shared staff logins with three roles

- **Status:** Accepted, 12 Dec 2026 (brief §3, §8, §20)

## Context

The restaurant runs a kitchen tablet, a floor tablet and a manager. Individual accounts are
not wanted for the demo or the launch.

## Decision

- Three Supabase Auth accounts: `cozinha`, `sala`, `gerente`.
- The role is stored in `staff_profiles` and exposed as a **`staff_role` JWT claim** through a
  custom access token hook.
- Permissions (brief §3 matrix) are enforced by **RLS and security-definer functions**, never
  only in the UI.

## Consequences

- No individual accountability; accepted for demo and launch, revisited if staff grows.
- Each role gets pgTAP tests, including attempts with the wrong role.
