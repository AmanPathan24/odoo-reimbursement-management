# Phase 1: Foundation Server Setup - Validation Strategy

## Dimensions of Quality

### 1. Functional Completeness
- All 7 predefined PostgreSQL tables (Companies, Users, Categories, Rules, Rule Steps, Expenses, Actions) exist with correct PK (`UUID`), checks, constraints, defaults, and relations.
- Triggers to keep `updated_at` correct are applied to the `expenses` table.
- A functional `pg` Pool singleton abstracts DB operations inside `server/db/index.js`.
- Express.js API mounts the base structure (modules) along with global 404/500 handlers.

### 2. Architecture Constraints
- Must NOT use ORM (such as Prisma or TypeORM).
- Express setup must enforce strict separation into `server/modules` instead of a flat list mapping.

### 3. Developer Experience
- `npm run dev` successfully spins up nodemon.
- Migrations (`.sql`) run automatically on API start to bridge definitions.

## Automated Verification Protocol
```bash
# Verify schema and tables exist using psql list
psql -d reimburse_flow_dev -c "\dt"

# Execute a raw query to verify auto-increment triggers logic
# Verify server heartbeat
curl -I http://localhost:PORT/health
```
