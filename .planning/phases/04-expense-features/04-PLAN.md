---
wave: 1
depends_on: []
files_modified:
  - server/modules/expenses/service.js
  - server/modules/expenses/controller.js
  - server/modules/expenses/routes.js
  - server/index.js
autonomous: false
requirements:
  - REQ-2
  - REQ-5
---

# Phase 4: Expense Features - Plan 01

## Objective
Implement the core sequential Approval engine for the `expenses` table, handling the transition from `draft` to `pending`, executing synchronous FX conversion mapping, and enforcing strict REST-based rule cascades mapped to user JWT hierarchies.

## Dependencies
- Phase 2 User Management (`users` must support `manager_id`).
- Phase 3 Expense structure (`expenses` drafting flow).

## Tasks

### 1. Expense Service Scaffold
<read_first>
- `server/modules/ocr/service.js` (Reference only)
</read_first>
<action>
Create `server/modules/expenses/service.js`:
- Function `getExpense(id, companyId)` to cleanly query the row + nested `users` data.
- Function `submitExpense(expenseId, userId, companyId)`:
  - Validates expense is `'draft'`.
  - Determines FX multiplier (mock `1.0` if `expense.currency === company.base_currency`).
  - Sets `amount_in_base = amount * rate`.
  - Shifts `status = 'pending'`, `current_step = 1`.
  - Determines optimal `approval_rule_id` based on `amount_in_base` (this queries `approval_rules` checking thresholds).
</action>
<acceptance_criteria>
- Submission triggers deterministic rule alignment blocking unauthorized `'approved'` overrides.
</acceptance_criteria>

### 2. The Step Engine (Approval Service)
<action>
Inside `server/modules/expenses/service.js`:
- Function `approveExpense(expenseId, userId, companyId, comment)`:
  - Fetches the current expense and confirms `status === 'pending'`.
  - Evaluates logic: Is the user mapping valid for `current_step`? 
    - Case A: `current_step = 1` -> Check if `userId === expense.manager_id`.
    - Case B: `current_step > 1` -> Query `approval_rule_steps` mapped to `approval_rule_id` linking the `approver_id === userId` at `step_order = current_step`.
  - If valid user:
    - Insert into `approval_actions` mapping `action = 'approved'`.
    - Query `MAX(step_order)` for the linked rule. If `current_step` equals `MAX(step_order)`, then `UPDATE expenses SET status = 'approved'`. Else, `current_step + 1`.
</action>
<acceptance_criteria>
- Safe cascading integer increments guaranteeing sequences flawlessly inside a Postgres transaction.
</acceptance_criteria>

### 3. Reject / Reroute Action
<action>
Inside `server/modules/expenses/service.js`:
- Function `rejectExpense(expenseId, userId, companyId, comment)`:
  - Similar validation for `current_step`.
  - Insert `approval_actions (action = 'rejected')`.
  - Instantly terminates sequence: `UPDATE expenses SET status = 'rejected'`. (Requires employee to draft a new one).
</action>
<acceptance_criteria>
- Rejection halts the workflow entirely preventing subsequent approvers from acting.
</acceptance_criteria>

### 4. API Endpoints
<read_first>
- `server/modules/expenses/controller.js`
- `server/modules/expenses/routes.js`
</read_first>
<action>
Architect the REST controllers mapping `req.user` JWT payloads correctly down to the service blocks natively.
- `GET /api/expenses/:id` (Returns details + action timeline)
- `POST /api/expenses/:id/submit` (Draft -> Pending)
- `POST /api/expenses/:id/approve`
- `POST /api/expenses/:id/reject`
Mount them inside `server/index.js` as `/api/expenses`.
</action>
<acceptance_criteria>
- HTTP responses gracefully block unauthorized `403` hits masking the DB sequences cleanly.
</acceptance_criteria>
