# Phase 1: Foundation Server Setup - UAT

## Test Plan

### Test 1: Validate Express.js API Boot
**Objective:** Ensure the server starts, migrations run without crashing, and the server accepts traffic.
**Steps:**
1. Observe the background terminal running `npm run dev`. It should say "Successfully migrated" and "Server started on http://localhost:3000".
2. Run `curl http://localhost:3000/` in a new terminal.
**Expected:** The output must be JSON matching: `{"success": true, "message": "ReimburseFlow API Running"}`

### Test 2: Validate Postgres Schema Exists
**Objective:** Confirm the relational mapping structure is active inside the local Postgres server.
**Steps:**
1. Execute `psql -d reimburse_flow_dev -c "\dt"` in your terminal.
**Expected:** The output should list `companies`, `users`, `categories`, `approval_rules`, `approval_rule_steps`, `expenses`, `approval_actions`, and `migrations_log`.

### Test 3: Validate Seed Generation
**Objective:** Ensure the seed script runs exactly as desired for initializing local developer setups.
**Steps:**
1. The `npm run db:seed` command output previously showed "Database seeded successfully."
2. Run `psql -d reimburse_flow_dev -c "SELECT * FROM users;"`
**Expected:** The output returns the row `Admin User` mapped to `admin@testcorp.com`.
