CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- COMPANIES
CREATE TABLE companies (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(255) NOT NULL,
  country       VARCHAR(100) NOT NULL,
  base_currency CHAR(3)      NOT NULL,
  created_at    TIMESTAMPTZ  DEFAULT NOW()
);

-- USERS (single table, role-discriminated)
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id    UUID         NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name          VARCHAR(255) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  role          VARCHAR(20)  NOT NULL CHECK (role IN ('admin','manager','employee')),
  manager_id    UUID         REFERENCES users(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ  DEFAULT NOW()
);

-- CATEGORIES
CREATE TABLE categories (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID         NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name       VARCHAR(100) NOT NULL
);

-- APPROVAL_RULES
CREATE TABLE approval_rules (
  id                   UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id           UUID         NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name                 VARCHAR(255) NOT NULL,
  description          TEXT,
  is_manager_first     BOOLEAN      NOT NULL DEFAULT FALSE,
  approvers_sequence   BOOLEAN      NOT NULL DEFAULT TRUE,
  min_approval_pct     NUMERIC(5,2) CHECK (min_approval_pct BETWEEN 0 AND 100),
  required_approver_id UUID         REFERENCES users(id) ON DELETE SET NULL,
  created_at           TIMESTAMPTZ  DEFAULT NOW()
);

-- APPROVAL_RULE_STEPS
CREATE TABLE approval_rule_steps (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_id     UUID    NOT NULL REFERENCES approval_rules(id) ON DELETE CASCADE,
  step_order  INT     NOT NULL,
  approver_id UUID    NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_required BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (rule_id, step_order)
);

-- EXPENSES
CREATE TABLE expenses (
  id               UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id       UUID          NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  submitted_by     UUID          NOT NULL REFERENCES users(id),
  category_id      UUID          REFERENCES categories(id) ON DELETE SET NULL,
  description      TEXT,
  expense_date     DATE          NOT NULL,
  amount           NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  currency         CHAR(3)       NOT NULL,
  amount_in_base   NUMERIC(12,2),
  fx_rate_used     NUMERIC(16,6),
  receipt_path     TEXT,
  status           VARCHAR(20)   NOT NULL DEFAULT 'draft'
                   CHECK (status IN ('draft','pending','approved','rejected')),
  current_step     INT           NOT NULL DEFAULT 0,
  approval_rule_id UUID          REFERENCES approval_rules(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ   DEFAULT NOW(),
  updated_at       TIMESTAMPTZ   DEFAULT NOW()
);

-- APPROVAL_ACTIONS (append-only audit table)
CREATE TABLE approval_actions (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id  UUID        NOT NULL REFERENCES expenses(id),
  approver_id UUID        NOT NULL REFERENCES users(id),
  step_order  INT         NOT NULL,  -- -1 for admin overrides
  action      VARCHAR(20) NOT NULL
              CHECK (action IN ('approved','rejected','escalated','overridden')),
  comment     TEXT,
  acted_at    TIMESTAMPTZ DEFAULT NOW()
);

-- AUTO-UPDATE updated_at
CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_expenses_updated
BEFORE UPDATE ON expenses FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
