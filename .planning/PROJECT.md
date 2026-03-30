# ReimburseFlow

**Core Value:** A locally-hosted, full-stack reimbursement management platform with production-grade modular Node.js services, raw SQL, proper RBAC, and a self-hosted OCR pipeline.

## Current Milestone: v1.0 End-to-End Delivery

**Goal:** Implement the entire remainder of the project backlog to produce a fully deployment-ready, interactive ReimburseFlow application.

**Target features:**
- Employee Submissions & OCR
- Manager Actions & Approval Engine
- Multi-Currency System
- Admin Management
- System Hardening

## What This Plugs Into

**Users:**
- Admins (Create users, configure approval rules, view all expenses, override approvals)
- Managers (View team expenses, approve/reject/escalate expenses)
- Employees (Submit expenses with OCR, view history, check approval status)

**Systems:**
- `restcountries` API (Base currency determination based on country)
- `exchangerate-api.com` (Real-time FX rates, cached in-memory)
- PostgreSQL Database (Locally hosted, normalized schema)
- React Frontend (Vite, custom CSS)

## The Core Interaction

When an **Employee** scans a receipt, OCR extracts data to auto-fill the expense claim, which is submitted in any currency. The expense then enters a multi-level sequential or conditional approval flow (e.g., direct manager -> CFO). **Managers** review claims in the company's base currency, approving, rejecting, or escalating as per rules. Finally, the **Admin** maintains overall control with the ability to override any claim, all tracked via a permanent append-only audit log.

## Requirements

### Validated

- [x] **REQ-5:** Admin: Approval Rules - Configure sequential, conditional (percentage/specific approver), or hybrid rules. `IS MANAGER APPROVER` toggle. (Validated in Phase 06: final-uis)
- [x] **REQ-6:** Admin: View Expenses - View all company expenses filterable by status, date, category, and employee. (Validated in Phase 06: final-uis)
- [x] **REQ-7:** Admin: Override Approvals - Override pending approvals with an audit trail (`step_order = -1`). (Validated in Phase 06: final-uis)
- [x] **REQ-10:** Employee: Expense History - View expenses filtered by Approved/Rejected/Pending tabs. (Validated in Phase 06: final-uis)

### Active

- [ ] **Admin: User Management** - Create, assign, and change roles. Change manager relationships.
- [ ] **Employee: Submit Expense** - OCR receipt scanning (Tesseract.js) to auto-fill amount, date, description, type, and merchant.
- [ ] **Employee: Approval Status** - Real-time vertical timeline view of the current approval step.
- [ ] **Manager: View Team Expenses** - View pending queue and all team expenses in the company base currency.
- [ ] **Manager: Approvals & Escalation** - Approve, reject (with comments), or escalate expenses to the next level in the rule.
- [ ] **System: Live Multi-Currency** - FX rates via `exchangerate-api` cached for 60 minutes. Base currency via `restcountries`.
- [ ] **System: Database & Audit** - PostgreSQL with 7 normalized tables, UUIDs, CHECK constraints, and append-only `approval_actions` log.
- [ ] **System: RBAC & Auth** - Stateless JWT auth, bcrypt scaling, and strict RBAC middleware on all routes.

### Out of Scope

- Firebase, Supabase, or any BaaS solutions. Judges want local databases.
- ORMs like Prisma or TypeORM. We use raw parameterized SQL.
- Tailwind CSS or component libraries (using Custom CSS and design tokens instead).
- Third-party approval SaaS (engine built from scratch).

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| PostgreSQL + Raw SQL | Judges evaluate database design above all else. Raw SQL shows database fluency. | — Pending |
| Tesseract.js | Keep OCR 100% local (Node.js) without third-party API keys or cloud dependencies. | — Pending |
| Append-only Audit Table | `approval_actions` never uses DELETE/UPDATE to ensure a permanent, tamper-proof audit trail for all approvals and overrides. | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-03-30 starting Milestone v1.0*
