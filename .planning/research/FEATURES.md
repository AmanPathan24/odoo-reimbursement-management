# Project Research: Feature Breakdown

## Employee Submissions & OCR
- **Table Stakes:** Users upload a receipt; system reads amount, date, description; falls back to manual entry on failure.
- **Differentiators:** Confidence-score highlighting; automatic multi-currency conversion to base currency immediately on scan.
- **Dependencies:** Relies on robust error handling if Tesseract fails to read crumpled receipts.

## Manager Actions & Approval Engine
- **Table Stakes:** Approvers see pending queue; can approve or reject with a comment.
- **Differentiators:** Escalation paths (over threshold redirects to CFO); conditional rule matching traversing up the management hierarchy.
- **Dependencies:** `approval_rules` schema defined in Phase 6 mappings. `approval_actions` append-only logs.

## Multi-Currency System
- **Table Stakes:** Fetch CAD/USD matrix against EUR base.
- **Differentiators:** Snapshots the FX rate explicitly *at the time of submission* in the DB so future rate fluctuations don't alter the approved amount. 

## Admin Management
- **Table Stakes:** Configure users, assign roles (employee, manager, admin), assign direct manager relationships.
- **Differentiators:** Ability to override or reassign pending tickets when an approver is out of office.
