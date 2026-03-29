# Phase 1: Foundation Server Setup - Context

**Gathered:** 2026-03-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Set up the core Express.js server, establish a connection to PostgreSQL (`pg` Pool), and implement the initial schema migrations securely.
</domain>

<decisions>
## Implementation Decisions

### Database Operations
- **D-01:** Migrations will be executed automatically on server startup.
- **D-02:** Initial seed data (default categories, initial admin) will be inserted via a dedicated `npm run db:seed` script.

### Developer Experience
- **D-03:** Set up a fully configured local developer environment using `nodemon`, `eslint`, and `prettier` for code hygiene.

### Architecture Constraints
- **D-04:** Adhere strictly to the chosen stack constraints (raw SQL via `pg` driver, feature-based modular folder structure under `/server/modules`).

### the agent's Discretion
- ESLint/Prettier rule details (beyond standard clean-code configs).
- Specific HTTP error handler middleware mapping logic, provided it aligns with the `{ success: false, errors }` format constraint.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### System Architecture
- `.planning/PROJECT.md` — Overall system specifications.
- `.planning/REQUIREMENTS.md` — Functional specifications list.
</canonical_refs>

<specifics>
## Specific Ideas

- The PostgreSQL schema mapping exactly to the PRD (7 normalized tables, UUID PKs, triggers for `updated_at`) must be properly captured in `db/migrations/001_init.sql`.

</specifics>

<deferred>
## Deferred Ideas

None.
</deferred>

---

*Phase: 01-foundation-server-setup*
*Context gathered: 2026-03-29*
