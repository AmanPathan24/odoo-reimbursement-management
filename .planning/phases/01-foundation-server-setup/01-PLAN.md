---
wave: 1
depends_on: []
files_modified:
  - server/db/index.js
  - server/db/migrate.js
  - package.json
  - server/index.js
  - server/db/migrations/001_init.sql
  - server/db/migrations/002_indexes.sql
  - server/db/seed.js
autonomous: false
requirements:
  - REQ-1
  - REQ-2
---

# Phase 1: Foundation Server Setup - Plan 01

## Objective
Establish the core Node.js application, Express.js server, PostgreSQL database adapter (`pg`), structural migrations, and baseline development tooling (Nodemon, ESLint, Prettier).

## Dependencies
- None.

## Context
This phase will bootstrap the local `pg` database and Express app relying strictly on modular structure and parameter queries as mandated by `01-CONTEXT.md` and the original technical PRD details (schema creation, indexes).

## Tasks

### 1. Initialize Node Project & Dev Dependencies
<read_first>
- package.json (if exists)
- `.planning/phases/01-foundation-server-setup/01-CONTEXT.md`
</read_first>
<action>
Execute `npm init -y` inside `reimburse-flow/server` or the root workspace if it handles both. Install production dependencies: `express`, `pg`, `cors`, `dotenv`. Install dev dependencies: `nodemon`, `eslint`, `prettier`. Add scripts to `package.json`:
- `"dev": "nodemon server/index.js"`
- `"db:seed": "node server/db/seed.js"`
</action>
<acceptance_criteria>
- `package.json` contains `express`, `pg`, `nodemon` and scripts `dev` and `db:seed`.
</acceptance_criteria>

### 2. Configure PostgreSQL Connection Pool
<read_first>
- `server/db/index.js`
- `01-CONTEXT.md` for `pg` standard configuration checks.
</read_first>
<action>
Create `server/db/index.js` exporting a configured `pg.Pool` instance. It should fetch `process.env.DATABASE_URL` or fallback to default local database string `postgresql://localhost:5432/reimburse_flow_dev`. Add a helper `.query(text, params)` to log requests and automatically pass through to the pool.
</action>
<acceptance_criteria>
- `server/db/index.js` contains `new Pool()` and exports `query` function wrapper.
</acceptance_criteria>

### 3. Setup Migration Executor
<read_first>
- `server/db/migrate.js`
</read_first>
<action>
Write `server/db/migrate.js` to execute `.sql` files automatically. 
- Create a `migrations_log` table if it doesn't exist.
- Loop and read all `.sql` files from `server/db/migrations/` in alphabetical order.
- Track executed files inside `migrations_log`, and execute `pool.query(sql)` sequentially for unexecuted files.
</action>
<acceptance_criteria>
- `server/db/migrate.js` contains queries to `CREATE TABLE IF NOT EXISTS migrations_log` and extracts SQL using `fs.readdirSync`.
</acceptance_criteria>

### 4. Definition of PostgreSQL Tables `001_init.sql`
<read_first>
- `server/db/migrations/001_init.sql`
- `.planning/PROJECT.md` for the explicit SQL definitions.
</read_first>
<action>
Create file `server/db/migrations/001_init.sql` mapping strictly to the provided complete SQL Schema inside `PROJECT.md`. Must implement:
- `CREATE EXTENSION IF NOT EXISTS "pgcrypto";`
- Detailed schema creating: companies, users, categories, approval_rules, approval_rule_steps, expenses, approval_actions tables.
- Incorporating `UUID` PKs formatting, ON DELETE CASCADE refs, and `touch_updated_at` plpgsql function wrapper trigger.
</action>
<acceptance_criteria>
- file `server/db/migrations/001_init.sql` contains `CREATE TABLE users`, `companies`, `expenses`, `categories`, `approval_rules`, `approval_rule_steps`, `approval_actions`.
- file contains `CREATE OR REPLACE FUNCTION touch_updated_at()` definition.
</acceptance_criteria>

### 5. Definitions of Initial Indexes `002_indexes.sql`
<read_first>
- `server/db/migrations/002_indexes.sql`
</read_first>
<action>
Create file `server/db/migrations/002_indexes.sql` generating the specified performance indexes: `idx_expenses_company`, `idx_expenses_submitter`, `idx_expenses_status`, `idx_expenses_step`, `idx_actions_expense`, `idx_users_company`, `idx_rule_steps_rule`.
</action>
<acceptance_criteria>
- file `server/db/migrations/002_indexes.sql` contains EXACTLY the required `CREATE INDEX` SQL definitions.
</acceptance_criteria>

### 6. Definitions of Seed Executable `server/db/seed.js`
<read_first>
- `server/db/seed.js`
</read_first>
<action>
Create script `server/db/seed.js` mapping to the `db:seed` node command. It should connect via `server/db/index.js`, execute simple initial INSERT requests generating a test `company`, an `admin` user, and categories. Include `console.log("Database seeded")` and process exit hooks.
</action>
<acceptance_criteria>
- `server/db/seed.js` contains valid parameterized query insertion arrays for default startup data.
</acceptance_criteria>

### 7. Express.js Main Application Start
<read_first>
- `server/index.js`
</read_first>
<action>
Create `server/index.js` bridging the App architecture. Include:
- standard `express()` init, `cors()` and standard global handling mapping res `{ success: false, errors }`.
- call `require('./db/migrate.js')` asynchronously. 
- start `app.listen(PORT=3000)`.
</action>
<acceptance_criteria>
- `server/index.js` contains `app.listen(3000)` and invokes migrations prior to accepting routing definitions.
</acceptance_criteria>
