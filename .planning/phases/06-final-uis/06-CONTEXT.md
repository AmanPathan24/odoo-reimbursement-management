# Phase 6: Final UIs - Context

**Gathered:** 2026-03-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Establishing the interactive React application mapping the entirety of Phase 1-5's backend Node.js endpoints! Integrating the Manager 'Inbox' view, Admin rules configurator, and User submission timeline visualizations dynamically.
</domain>

<decisions>
## Implementation Decisions

### Manager Inbox Paradigm
- **D-01:** Implement a universal "Action Required" Inbox interface. 
- Instead of forcing approvers to filter lakes of data, the frontend will specifically query GET endpoints evaluating `pending` tasks implicitly awaiting the Caller's UUID (Manager Step 1) or Role string natively (Admin Steps) utilizing Tailwind `Card` structures summarizing the `OCR Text` + `Amount` elegantly!

### Admin Policy Editor Layout
- **D-02:** Cascading Block Configurations natively. 
- The `/settings` admin page will generate a beautiful vertical list `DESC` by `amount`. Admins will click "Add Step" beneath blocks generating dynamic dropdowns (`manager`, `director`, `admin`) to replace complex JSON editing with seamless React state binds mapped directly to the `POST /api/settings/rules` JSON body.

### Expense Journey Visualization
- **D-03:** Step-by-step Timeline Bar! 
- Employees navigating to their specific `Expense Detail` page will query the PostgreSQL `approval_actions` log natively parsing the historical timestamps generating a horizontal (or vertical) Progress UI indicating absolute certainty (`Draft -> OCR -> Bob Approved -> Final Odoo Sync`).

### the agent's Discretion
- Extracting specific Tailwind UI combinations mapping the exact padding limits bounding headers to lists efficiently.
- Creating the core `API Fetch` Axios contexts wrapping Bearer JWTs gracefully intercepting `401 Unauthorized` handling auto-logout logic perfectly.
</decisions>

<canonical_refs>
## Canonical References
- `.planning/PROJECT.md`
- `.planning/ROADMAP.md`
</canonical_refs>

---

*Phase: 06-final-uis*
*Context gathered: 2026-03-29*
