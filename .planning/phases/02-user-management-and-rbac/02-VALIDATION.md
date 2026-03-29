# Phase 2: User management & RBAC - Validation Strategy

## Dimensions of Quality

### 1. Functional Completeness
- Public endpoint `/api/auth/register` successfully creates a `company` and an `admin` user simultaneously, returning a valid JWT.
- Protected endpoint `/api/users` allows an Admin-roled JWT to create managers and employees seamlessly.
- Trying to hit `/api/users` without `Authorization: Bearer <...>` fails with 401 Unauthorized.
- Trying to hit `/api/users` with an `employee` JWT fails with 403 Forbidden.

### 2. Security Metrics
- Passwords must be hashed via `bcryptjs` and stored safely, never returned in API payloads.
- `JWT_SECRET` must be configurable via `.env`.

### 3. Developer Standards
- All route mapping inside `server/modules/auth/` and `server/modules/users/`.
- No ORMs; Raw SQL Pool usage matching Phase 1 context.

## Automated Verification Protocol
```bash
# Verify Auth Registration
curl -X POST http://localhost:3000/api/auth/register \
-H "Content-Type: application/json" \
-d '{ "companyName": "Test Corp", "country": "USA", "baseCurrency": "USD", "name": "Admin", "email": "a@t.co", "password": "123" }'

# It should respond with a JWT token inside `token`.

# Verify Auth Login
curl -X POST http://localhost:3000/api/auth/login \
-H "Content-Type: application/json" \
-d '{ "email": "a@t.co", "password": "123" }'
```
