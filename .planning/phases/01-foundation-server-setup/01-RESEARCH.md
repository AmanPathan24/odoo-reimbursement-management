# Phase 1: Foundation Server Setup - Research

## Context Overview
The core foundation of **ReimburseFlow** depends on this phase being perfectly set up for future modular routing and database constraints. The goal is building out the Node.js Express architecture, PostgreSQL connection, and complete DB schemas.

## Requirements Addressed
- **REQ-1:** Project Bootstrap (Vite React + Node.js Express)
- **REQ-2:** PostgreSQL DB schema setup (Companies, Users, Categories, Expenses, Rules, Steps, Actions)

## Technical Architecture & Dependencies
1. **Express Architecture (`/server`)**
   - Configured with `dotenv`, `cors`, and global error handling (`{success: false, errors}`).
   - Feature-based structure: `/server/modules/{auth, users, expenses, approvals, company}/{routes.js, controller.js, service.js}`
2. **Database (`pg` stack)**
   - Utilize a `pg` Pool wrapper (e.g., `server/db/index.js`) to expose query patterns.
3. **Database Migrations**
   - Implemented as `.sql` files (`001_init.sql`, `002_indexes.sql`, `003_seed.sql`).
   - Ran automatically on server boot by reading and checking run state in a `migrations_log` table or equivalent tracking mechanism.
4. **Developer Tooling**
   - Needs `eslint` (bare minimum standard) and `nodemon`.
   - `npm run db:seed` executes the seed script to avoid running it repeatedly on restarts.

## Key Risks / Considerations
- **SQL Injection:** Avoid string interpolation. Strictly pass variables to PostgreSQL arrays.
- **Triggers:** Ensure the `touch_updated_at` triggers and extensions like `pgcrypto` are properly initiated in `001_init.sql`.

## Validation Architecture
- Boot server verify: `curl http://localhost:PORT/api/health`
- Database verify: Look for all 7 tables utilizing `\dt` in `psql`.
