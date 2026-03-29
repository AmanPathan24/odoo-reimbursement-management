# Requirements Requirements

## 1. Setup & Platform Foundation
- **REQ-1:** Project Bootstrap (Vite React + Node.js Express).
- **REQ-2:** PostgreSQL DB schema setup (Companies, Users, Categories, Expenses, Rules, Steps, Actions) with constraints and triggers.
- **REQ-3:** Authentication and RBAC Middleware.

## 2. Admin Capabilities
- **REQ-4:** User Management Interface and APIs (Create, Change Role, Assign Manager).
- **REQ-5:** Approval Rule Engine Configuration (Rule Builder UI + Steps DB tx).
- **REQ-6:** View All Expenses with base currency conversion and filtering.
- **REQ-7:** Admin Override functionality appending to the audit log.

## 3. Employee Workflows
- **REQ-8:** OCR Receipt Scanning (`Tesseract.js` integration).
- **REQ-9:** Expense Submission form handling multi-currency.
- **REQ-10:** Expense History Dashboard with tabs and real-time Approval Status Timeline.

## 4. Manager Workflows
- **REQ-11:** Team Expenses View (amounts in base currency).
- **REQ-12:** Approve/Reject actions with comments.
- **REQ-13:** Escalate action incrementing `current_step` in the approval engine.

## 5. Core Services & Engine
- **REQ-14:** `approvalEngine.js` (Handles complex rule logic: Manager First, %, Specific Approver, Escalate).
- **REQ-15:** Currency & Exchange Rate Service with caching.
