# Roadmap v1.0

## Phase 07: Live Currency Engine
**Goal:** Implement the foundation caching and service integrations for automated FX conversions using node.
**Requirements:** REQ-19, REQ-20
**Success Criteria:**
1. Background `currencyService.js` caches `exchangerate-api` output exactly every 60m successfully.
2. The core system accurately pulls ISO currency codes from `restcountries` API.
3. System logs errors cleanly when the FX API is unreachable and maintains identical previous cached fallback.

## Phase 08: OCR Pre-filling Pipeline
**Goal:** Allow users to scan a receipt securely on the backend using `tesseract.js` without cloud constraints.
**Requirements:** REQ-16, REQ-18
**Success Criteria:**
1. A valid Base64 image payload hits `api/expenses/scan` returning the parsed Date, Amount, Description, and Merchant.
2. Form captures and stores both the original user inputted local amount and the exact base currency conversion scalar into PostgreSQL row.
3. If OCR fails due to poor image resolution, the system explicitly defaults to a graceful manual entry warning.

## Phase 09: Core Approval Engine Routing
**Goal:** Implement the strict backend conditional loop that triggers specific management tier cascades when actions are taken.
**Requirements:** REQ-21, REQ-24, REQ-25
**Success Criteria:**
1. The `approvalEngine.js` verifies if an amount requires a "Manager First" trigger or cascades dynamically to the next threshold approver ID.
2. Manager "Reject" API payload strictly enforcing non-null string text comments.
3. The raw DB trigger strictly blocks any `DELETE` clauses from being sent to `approval_actions` regardless of system user level.

## Phase 10: Manager Dashboards & Finalization
**Goal:** Construct the authenticated UI components allowing Approver hierarchies and Admins to override the matrix.
**Requirements:** REQ-17, REQ-22, REQ-23, REQ-26
**Success Criteria:**
1. The dashboard explicitly filters for expenses mapped where `next_approver_id === currentManager.id`.
2. An employee views the precise visual timeline layout plotting all their accepted or rejected blocks dynamically.
3. Admins effectively create and bind an employee node to a generic manager ID inside their portal.
