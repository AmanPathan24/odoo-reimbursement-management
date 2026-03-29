# Phase 2: User management & RBAC - UAT

## Test Plan

### Test 1: Validate Public Registration Boundary 
**Objective:** Confirm a brand new unauthenticated user can post a company definition alongside an admin definition and receive a securely signed JWT token.
**Steps:**
1. Send a POST request to `/api/auth/register` passing `companyName`, `adminName`, `adminEmail`, and `password`.
**Expected:** Reponds with HTTP 201 `{"success": true, "user": {...}, "token": "..."}`. The returned user should visibly map to the `admin` role. Password payload is omitted.

### Test 2: Validate Standard Login 
**Objective:** Existing users should be able to map to identical JWTs.
**Steps:**
1. Send a POST request to `/api/auth/login` passing the `email` and `password` created in Test 1.
**Expected:** Responds identically to Test 1, issuing a verified JSON payload alongside the respective JWT string.

### Test 3: Validate Role-Based API Guards (`employee` creation via `/api/users`)
**Objective:** Route specific POST traffic into the internal Users API securely isolating the payload to the JWT's `companyId`.
**Steps:**
1. Execute a POST to `/api/users/` passing ` Authorization: Bearer <TOKEN>` in the headers, with body: `{"name":"Emp 1", "email":"e1@...", "password": "...", "role":"employee"}`.
**Expected:** HTTP 201 Created. The newly returned row clearly states `role: 'employee'` and aligns securely to the Admin's tenant space.
