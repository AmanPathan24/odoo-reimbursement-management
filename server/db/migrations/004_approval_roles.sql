-- Add External Account Tracking bounds cleanly mapping to native structures
ALTER TABLE expenses ADD COLUMN odoo_expense_id INT;

-- Re-architect the approval logic bounding natively over the strings instead of absolute UUIDs scaling organizational requirements properly
ALTER TABLE approval_rule_steps 
  DROP CONSTRAINT IF EXISTS approval_rule_steps_approver_id_fkey,
  DROP COLUMN IF EXISTS approver_id,
  ADD COLUMN required_role VARCHAR(50) NOT NULL;

-- Ensure internal system safety defining acceptable limits organically mapping out bad boundaries seamlessly
ALTER TABLE approval_rule_steps
  ADD CONSTRAINT roles_allowed_check 
  CHECK (required_role IN ('employee', 'manager', 'admin', 'director', 'accounting'));

-- Add mathematical scaling limits representing dynamic admin thresholds
ALTER TABLE approval_rules ADD COLUMN amount_threshold NUMERIC(12,2) DEFAULT 0;
