-- 006_approval_engine.sql
-- Phase 9: Immutable Audit Loop modifications

-- 1. Modify the action CHECK constraint to safely inject 'undo'
DO $$ BEGIN
    ALTER TABLE approval_actions DROP CONSTRAINT IF EXISTS approval_actions_action_check;
EXCEPTION
    WHEN undefined_object THEN null;
END $$;

ALTER TABLE approval_actions ADD CONSTRAINT approval_actions_action_check 
CHECK (action IN ('approved','rejected','escalated','overridden','undo'));

-- 2. Prevent DELETEs explicitly utilizing an immutable database trigger preventing manual admin drops.
CREATE OR REPLACE FUNCTION prevent_approval_actions_delete()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'DELETE operations are strictly prohibited on approval_actions table (Audit Ledger Immutable Constraint).';
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_approval_actions_delete ON approval_actions;
CREATE TRIGGER trg_prevent_approval_actions_delete
BEFORE DELETE ON approval_actions
FOR EACH ROW
EXECUTE FUNCTION prevent_approval_actions_delete();

-- Note: FOR EACH ROW will fire on every deleted row, rejecting the batch explicitly.
