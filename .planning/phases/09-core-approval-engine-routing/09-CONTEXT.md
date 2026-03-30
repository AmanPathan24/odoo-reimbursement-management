# Phase 09: Core Approval Engine Routing - Context

**Gathered:** 2026-03-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement the strict backend conditional loop that triggers specific management tier cascades when actions are taken (REQ-21, REQ-24, REQ-25).
</domain>

<decisions>
## Implementation Decisions

### Core Workflow Routing
- **D-01 (Rejection Path):** Rejection must return the expense form directly to the `draft` state so employees can fix specific issues manually.
- **D-02 (Immutable Mitigation):** Implementation must support specific "Undo" or "Reversal" rows to circumvent the strictly blocked postgres `DELETE` triggers natively, allowing managers to safely fix mistakes seamlessly via append-only ledgers.

### Exception Hierarchies
- **D-03 (Missing Approvers):** If an established threshold requires a role that does not exist directly, the conditional pipeline goes into a Stall Loop remaining strictly `pending`. It outputs flag warnings directly instead of auto-failing the employee submission. 

### Data Validation
- **D-04 (Comment Enforcement):** Explicit backend routing enforcing a minimum length (e.g., 10+ characters) on rejection comments.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Architecture
- `.planning/REQUIREMENTS.md` — Core triggers and audit specs (REQ-21, REQ-24, REQ-25).
- `server/modules/expenses/service.js` — The current logic implementations surrounding `submitExpense`, `approveExpense`, and `rejectExpense`.
- `server/db/migrations/001_init.sql` — Existing constraints, specifically looking at `approval_actions`.

</canonical_refs>
