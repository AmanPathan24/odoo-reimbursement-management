---
wave: 1
depends_on: []
files_modified:
  - server/db/migrations/004_approval_roles.sql
  - server/modules/expenses/service.js
  - server/modules/settings/controller.js
  - server/modules/settings/routes.js
  - server/index.js
autonomous: false
requirements:
  - REQ-5
---

# Phase 5: Approval Engine Customization - Plan 01

## Objective
Convert strict UUID mapping constraints into dynamic scalar Roles, allow Admins to build `approval_rules` natively via REST, and finalize the structural `odoo-xmlrpc` bindings upon boundary closure!

## Dependencies
- Phase 4 Expense rules natively. `odoo-xmlrpc` Node package.

## Tasks

### 1. Database Adjustments (Schema Migrations)
<action>
Create `server/db/migrations/004_approval_roles.sql`:
- ALTER `expenses` table ADD COLUMN `odoo_expense_id INT`.
- ALTER TABLE `approval_rule_steps` 
  - DROP CONSTRAINT `approval_rule_steps_approver_id_fkey` if exists.
  - DROP COLUMN `approver_id`.
  - ADD COLUMN `required_role VARCHAR(50) NOT NULL`.
  - ADD CONSTRAINT `roles_allowed_check CHECK (required_role IN ('employee', 'manager', 'admin', 'director'))`. (Assuming these are target mapping strings!) 
</action>
<acceptance_criteria>
- The database actively refuses to structurally fail inside UUID lookups, forcing string comparisons natively.
</acceptance_criteria>

### 2. Odoo API Wrapper
<action>
Run: `npm install odoo-xmlrpc`
Create `server/modules/odoo/service.js`:
- Instantiate XML-RPC context mapping `url`, `db`, `username`, `password` natively parsing `.env`.
- Implement function `pushExpenseToOdoo(expenseId, companyId)`:
  - Scrapes `expenses` + `users` metadata securely.
  - Parses physical `/uploads/...` receipt back into Base64 format `fs.readFileSync(path)`.
  - Creates the equivalent proxy transaction using `hr.expense` XML-RPC object structures!
  - Stores the returned `odooExpenseId` securely into the PostgreSQL tracker utilizing `UPDATE expenses SET odoo_expense_id = $1`.
</action>
<acceptance_criteria>
- Odoo XML synchronization mapping executes seamlessly behind dynamic Node.js async event loop integrations.
</acceptance_criteria>

### 3. Dynamic Rule Checking Logic Updates
<read_first>
- `server/modules/expenses/service.js`
</read_first>
<action>
Modify `approveExpense`:
- Replace `stepRes.rows[0].approver_id !== userId` checking.
- Instead, extract the active JWT caller's `role` mapping.
- Compare `role === stepRes.rows[0].required_role`. If not equal natively, throw HTTP 403.
- After updating `status = 'approved'`, asynchronously execute `require('../odoo/service').pushExpenseToOdoo()` to prevent blocking HTTP mapping loops!
</action>
<acceptance_criteria>
- Dynamic authorization resolves immediately returning success messages masking background ledger syncing correctly!
</acceptance_criteria>

### 4. Setup Customization APIs
<action>
Create `server/modules/settings/` mapping endpoints allowing native configuration over the DB:
- `GET /api/settings/rules` (Fetch existing rule maps)
- `POST /api/settings/rules` (Admin only. Structurally deletes existing company rules, and inserts new ones sorting `amount_threshold DESC` logically)
Mount inside `server/index.js`!
</action>
<acceptance_criteria>
- True customization API maps directly to the DB securely parsing JSON array steps accurately.
</acceptance_criteria>
