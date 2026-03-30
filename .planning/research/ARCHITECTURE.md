# Project Research: Architecture

## Data Flow (New Capabilities)

1. **OCR Pipeline:**
   Client form uploads Base64 image -> Express `POST /api/expenses/scan` -> `Tesseract.js` parsing worker -> JSON mapped response -> Client displays fields to confirm -> POST `/api/expenses`.

2. **Approval Engine Execution:**
   Express `POST /api/expenses/:id/approve` -> Fetch applicable rule from `approval_rules` -> Check user role vs `required_role` -> Insert `approval_actions` record -> If `amount > amount_threshold` AND more steps exist, bump state to `pending_escalation` -> Else set to `approved`.

3. **Multi-Currency:**
   Background `currencyService.js` fetched every 60m from `exchangerate-api`.

## Suggested Build Order
1. FX Service & Caching (Foundational standalone module)
2. OCR Upload Pipeline (Standalone helper)
3. Expense Submission Controller (Uses FX + OCR)
4. Approval Engine Controller (Core logic)
5. Teams / Pending Views (Frontend consumption)
6. Admin User Management Portal (Management view)
