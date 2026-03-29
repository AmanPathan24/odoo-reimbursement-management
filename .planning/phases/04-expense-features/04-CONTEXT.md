# Phase 4: Expense Features - Context

**Gathered:** 2026-03-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Implementing the core Expense CRUD logic allowing drafting to become pending, generating rules-based `current_step` tracking structures, and enforcing multi-level multi-currency limits on top of the Postgres rows.
</domain>

<decisions>
## Implementation Decisions

### Submission FX Conversion
- **D-01:** Currency FX checks will be completely Synchronous! The `POST /api/expenses/:id/submit` logic will instantaneously check the employee's `currency` against the `company.base_currency` calculating the exact `amount_in_base` mapping *before* assessing which Rule ID qualifies.

### Approval Step Sequence
- **D-02:** Strict Squential Approvals mapping! 
- An expense holds an integer `current_step` starting at `1`.
- When an approver linked to `step_order=1` hits the `/approve` endpoint, the API increments `current_step` to `2`.
- Anyone querying the API attempting to approve an expense outside of their exact matched `current_step` will instantly receive a `403 Forbidden`.

### Auto-Assignment Manager Hooks
- **D-03:** Auto-Step 1 enforcement logic!
- The system checks if the submitting `employee` row has a linked `manager_id`.
- If true, their Manager becomes `step_order = 1` universally regardless of the `approval_rules` database definitions!
- The `approval_rules` pipeline starts at `step_order = 2`, cascading structurally natively into the base system.

### the agent's Discretion
- Best structure/SQL queries mapping nested `approval_rule_steps` down into the `expenses` table linking.
- Where to mock static exchange rates when calculating FX boundaries. (e.g. constant `1.0` if `currency === base_currency`).
</decisions>

<canonical_refs>
## Canonical References
- `.planning/PROJECT.md`
- `.planning/REQUIREMENTS.md` (Specifically REQ-2 and REQ-5 Approval Tiers)
- `.planning/phases/02-user-management-and-rbac/02-CONTEXT.md` (RBAC parameters)
</canonical_refs>

---

*Phase: 04-expense-features*
*Context gathered: 2026-03-29*
