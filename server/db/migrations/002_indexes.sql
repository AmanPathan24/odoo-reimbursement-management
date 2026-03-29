-- PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_expenses_company   ON expenses(company_id);
CREATE INDEX IF NOT EXISTS idx_expenses_submitter ON expenses(submitted_by);
CREATE INDEX IF NOT EXISTS idx_expenses_status    ON expenses(status);
CREATE INDEX IF NOT EXISTS idx_expenses_step      ON expenses(current_step);
CREATE INDEX IF NOT EXISTS idx_actions_expense    ON approval_actions(expense_id);
CREATE INDEX IF NOT EXISTS idx_users_company      ON users(company_id);
CREATE INDEX IF NOT EXISTS idx_rule_steps_rule    ON approval_rule_steps(rule_id, step_order);
