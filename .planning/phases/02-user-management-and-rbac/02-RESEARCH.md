# Phase 2: User management & RBAC - Research

## Context Overview
Phase 2 builds atop the Express server foundation created in Phase 1 to fulfill the initial authentication and user administration requirements. A custom JWT stateless authentication approach alongside a strong RBAC middleware engine is required.

## Requirements Addressed
- **REQ-3:** Authentication and RBAC Middleware.
- **REQ-4:** User Management Interface and APIs (Create, Change Role, Assign Manager).

## Technical Architecture
1. **JWT & Passwords**
   - Use `bcryptjs` for hashing the `password_hash` column.
   - Use `jsonwebtoken` to sign and verify payloads `{ id, email, role, companyId }`.
2. **Auth Routes (`/api/auth`)**
   - `POST /register`: Accepts `companyName, country, baseCurrency, adminName, adminEmail, password`. Creates the company and the super admin row. Returns JWT.
   - `POST /login`: Standard JWT login returning `{ success: true, token, user: {...} }`.
3. **User Internal API (`/api/users`)**
   - `GET /api/users`: List users in the company.
   - `POST /api/users`: Create an employee/manager (Admin only).
   - `PUT /api/users/:id`: Change role or assign manager (Admin only).
4. **Middleware Design**
   - `authenticateJWT(req, res, next)`: Validates Bearer token headers, attaches `req.user`.
   - `requireRoles(allowedRoles)`: Express middleware factory acting after auth. `if(!allowedRoles.includes(req.user.role)) return 403`.

## Risk Factors
- Ensuring SQL inserts for the public `register` flow are transactional (`BEGIN / COMMIT`) so we don't end up with orphaned companies.
- Using parameterized queries strictly (`$1`, `$2`) to prevent injection.
