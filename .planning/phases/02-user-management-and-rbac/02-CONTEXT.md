# Phase 2: User Management & RBAC - Context

**Gathered:** 2026-03-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Setting up the initial company/admin registration flow, establishing JWT stateless authentication, implementing RBAC middleware, and creating the internal admin API routes to manage team members (employees/managers).
</domain>

<decisions>
## Implementation Decisions

### Authentication Storage
- **D-01:** JWTs will be stored and transmitted using the `Authorization: Bearer <token>` HTTP header strategy. 

### Onboarding Flow
- **D-02:** Strict route segregation: 
  - `POST /api/auth/register` (Public) - For creating the Company and initial Admin simultaneously.
  - `POST /api/users` (Protected) - For Admins to create employees and managers.

### RBAC Middleware
- **D-03:** Express route controllers will use an explicit `requireRoles(['role'])` middleware factory rather than dynamic database permission mapping.
- **D-04:** JWT payloads must contain the `userId`, `role`, and `companyId` to ensure the middleware can validate boundaries without constant DB lookups.

### the agent's Discretion
- JWT signing secrets (provided via `.env`).
- Hashing logic (`bcryptjs`) implementations and hash complexity.
- Specific folder organization within `server/modules/auth/` vs `server/modules/users/`.
</decisions>

<canonical_refs>
## Canonical References
- `.planning/PROJECT.md` — The overall PRD goals and architecture.
- `.planning/REQUIREMENTS.md` — The requirements breakdown for all phases.
</canonical_refs>

<specifics>
## Specific Ideas
- The `req.user` object appended by the `authenticateJWT` middleware should expose `id`, `companyId`, and `role`.
- `POST /api/users` must enforce that an admin creating a `manager` properly links their mapping if necessary, though direct mapping overrides will apply later.
</specifics>

<deferred>
## Deferred Ideas
None.
</deferred>

---

*Phase: 02-user-management-and-rbac*
*Context gathered: 2026-03-29*
