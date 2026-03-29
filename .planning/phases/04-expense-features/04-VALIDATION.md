# Phase 4: Expense Features - Validation

## Dimensions of Quality

### 1. Synchronous Submission Lifecycle
- Employee hits submitting route: `POST /api/expenses/:id/submit`.
- System converts the `amount_in_base` properly matching FX thresholds (fallback 1.0 multiplier).
- System transitions `status` from `'draft'` to `'pending'`.
- `current_step` shifts to `1`.

### 2. Auto-Manager Enforcement
- The system correctly isolates `manager_id` from the submitting user and logs `current_step = 1` requiring the manager's explicit HTTP approval before shifting to threshold matching sequences natively hooked to Postgres.

### 3. Progressive Sequence Strictness
- When Manager explicitly approves using `POST /api/expenses/:id/approve`:
  - `approval_actions` accurately appends a row referencing `action='approved'`, `step_order=1`, `comment='...'`.
  - The Expense shifts `current_step` to `2`.
- Subsequent `POST /api/expenses/:id/approve` correctly fails with HTTP 403 `Forbidden` if the JWT caller does not explicitly map to `step_order = 2` within `approval_rule_steps`.

## Automated Verification Protocol
```bash
# 1. Draft submission forcing the pending pipeline check
curl -X POST http://localhost:3000/api/expenses/<expense_id>/submit \
  -H "Authorization: Bearer <EMPLOYEE_TOKEN>"

# 2. Check current step
psql -d reimburse_flow_dev -c "SELECT id, status, current_step FROM expenses WHERE id='<expense_id>';"

# 3. Approve via Manager
curl -X POST http://localhost:3000/api/expenses/<expense_id>/approve \
  -H "Authorization: Bearer <MANAGER_TOKEN>" \
  -d '{"comment": "Looks good."}'
```
