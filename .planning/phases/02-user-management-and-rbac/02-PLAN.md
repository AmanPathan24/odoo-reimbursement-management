---
wave: 1
depends_on: []
files_modified:
  - package.json
  - server/index.js
  - server/middleware/auth.js
  - server/modules/auth/routes.js
  - server/modules/auth/controller.js
  - server/modules/auth/service.js
  - server/modules/users/routes.js
  - server/modules/users/controller.js
  - server/modules/users/service.js
autonomous: false
requirements:
  - REQ-3
  - REQ-4
---

# Phase 2: User management & RBAC - Plan 01

## Objective
Establish the initial admin registration (creating the Company), basic authentication (login), and the Role-Based Access Control APIs for the admin to create subsequent managers and employees.

## Dependencies
- Phase 1 PostgreSQL Connection Pool & `server/index.js` global handlers.

## Tasks

### 1. Install Auth Dependencies
<read_first>
- `package.json`
</read_first>
<action>
Execute `npm install bcryptjs jsonwebtoken` in the `/server` directory.
</action>
<acceptance_criteria>
- `package.json` reflects `bcryptjs` and `jsonwebtoken` installed.
</acceptance_criteria>

### 2. Implement RBAC & JWT Middleware
<read_first>
- `.env`
- `server/middleware/auth.js`
</read_first>
<action>
Create `server/middleware/auth.js`. 
- Export `authenticateJWT` which reads `req.headers.authorization`, verifies the Bearer token with `process.env.JWT_SECRET`, and appends the payload to `req.user`. Returns 401 on failure.
- Export `requireRoles(allowedRoles)` which returns a middleware function checking `allowedRoles.includes(req.user.role)`, throwing a 403 on failure.
</action>
<acceptance_criteria>
- File exports `authenticateJWT` and `requireRoles`.
</acceptance_criteria>

### 3. Implement Auth Module (Service, Controller, Routes)
<read_first>
- `server/modules/auth/service.js`
- `server/modules/auth/controller.js`
- `server/modules/auth/routes.js`
</read_first>
<action>
Draft the Auth module:
- `service.js`: 
  - `registerCompanyAdmin()`: Runs a SQL transaction (`BEGIN/COMMIT`) to `INSERT INTO companies` and `INSERT INTO users` (role='admin', password hashed with `bcryptjs.hash`). Returns user (excluding password) and JWT (`jsonwebtoken.sign`).
  - `login()`: Fetches user by email, verifies vs `bcryptjs.compare`, returns JWT (`{userId, companyId, role}`).
- `controller.js`: Express request wrappers passing `req.body` to the service block, passing errors to `next(err)`.
- `routes.js`: Maps `POST /register`, `POST /login` routing through the controller.
</action>
<acceptance_criteria>
- Auth routing maps publicly without `authenticateJWT`.
</acceptance_criteria>

### 4. Implement Users Module (Service, Controller, Routes)
<read_first>
- `server/modules/users/service.js`
- `server/modules/users/controller.js`
- `server/modules/users/routes.js`
</read_first>
<action>
Draft the Users module:
- `service.js`:
  - `getUsers(companyId)`: Basic query reading all users mapping to `companyId`.
  - `createUser({ companyId, name, email, password, role, managerId })`: Hashes password, runs `INSERT INTO users`.
  - `updateUser(userId, companyId, { role, managerId })`: Issues `UPDATE users SET...` scoped to `companyId`.
- `controller.js`: Extracts `req.user.companyId` securely to pass to service alongside `req.body` ensuring cross-tenant isolation.
- `routes.js`: 
  - Mounts `GET /`, `POST /`, `PUT /:id`.
  - Protects with `authenticateJWT`. 
  - `POST` and `PUT` strictly protected by `requireRoles(['admin'])`.
</action>
<acceptance_criteria>
- User endpoints enforce tenant boundaries utilizing `req.user.companyId`.
- Mutations blocked for non-admins.
</acceptance_criteria>

### 5. Mount API Routes globally
<read_first>
- `server/index.js`
</read_first>
<action>
Import auth and users routes in `server/index.js` and mount them:
- `app.use('/api/auth', require('./modules/auth/routes'));`
- `app.use('/api/users', require('./modules/users/routes'));`
</action>
<acceptance_criteria>
- APIs accurately map to Postman / Application structure.
</acceptance_criteria>
