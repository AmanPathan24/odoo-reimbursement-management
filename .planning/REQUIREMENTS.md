# Requirements

## Active: Milestone v1.0 End-to-End Delivery

### 1. Employee Workflows
- [ ] **REQ-16**: OCR pre-filling: Employee can upload a receipt image, and `Tesseract.js` will extract Date, Amount, Description, and Merchant to pre-fill the form, with fallback to manual entry.
- [ ] **REQ-17**: Real-time approval timeline display on the employee dashboard for specific expenses.
- [ ] **REQ-18**: Expense form captures local currency and stores both local and Base Currency snapshot simultaneously upon submission.

### 2. Core Engine & FX
- [ ] **REQ-19**: FX `currencyService.js` pulls from `exchangerate-api.com` every 60m into in-memory cache to prevent rate limits.
- [ ] **REQ-20**: Base currency mapping determined via the `restcountries` API payload lookup.
- [ ] **REQ-21**: `approvalEngine.js` automatically cascades pending expenses up the `approval_rules` chains, handling "Manager First", percent thresholds, and "Specific Approver" steps properly.

### 3. Manager Interactions
- [ ] **REQ-22**: Manager dashboard displays their direct reports' expenses queued up in the base currency only.
- [ ] **REQ-23**: Managers can click "Approve" which executes the rule engine cascade (e.g. promoting the state to the CFO if threshold > $X).
- [ ] **REQ-24**: Managers can click "Reject" requiring an explicit text comment logged in the audit trail.
- [ ] **REQ-25**: Postgres `approval_actions` append-only constraint ensures every manager click is permanently etched in the audit ledger without allowing DELETEs.

### 4. Admin Finalization
- [ ] **REQ-26**: User Management: Admins can create new employees and manually map them to exact managers.

---

## Future Requirements
- Machine Learning automated fraud flagging based on receipt coordinate distances.
- Integration directly into external Odoo instances (deferred to v2.0).
- Push notifications via WebSockets.

## Out of Scope
- External proprietary SaaS OCR (AWS Textract, Google Cloud Vision), per judge requirement constraints.
- Any BaaS infrastructure (Firebase, Supabase).
- Local ORMs (Prisma, TypeORM) — exclusively `node-postgres` raw SQL bounds.

---
## Traceability
- **Phase 07: Live Currency Engine** → REQ-19, REQ-20
- **Phase 08: OCR Pre-filling Pipeline** → REQ-16, REQ-18
- **Phase 09: Core Approval Engine Routing** → REQ-21, REQ-24, REQ-25
- **Phase 10: Manager Dashboards & Finalization** → REQ-17, REQ-22, REQ-23, REQ-26
