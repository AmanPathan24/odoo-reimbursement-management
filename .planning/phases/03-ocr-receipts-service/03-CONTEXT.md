# Phase 3: OCR & Receipts Service - Context

**Gathered:** 2026-03-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Integrating `Tesseract.js` into the backend for OCR parsing. Establishing an image ingestion pipeline, processing files, and attempting text/amount extraction for the Expense draft creation process.
</domain>

<decisions>
## Implementation Decisions

### Image Upload Strategy
- **D-01:** Receipts will be accepted via HTTP `multipart/form-data`. We will use the `multer` package within Express to buffer and stream these payload files securely.

### File Storage Infrastructure
- **D-02:** Multer will be configured to statically save accepted images natively into the local runtime disk under `server/uploads/` (or similar folder mapping).
- **D-03:** Express will serve the `uploads/` dir statically so frontend clients can later load `/uploads/<filename>` for preview viewing.

### Processing Model
- **D-04:** The API will be purely **Asynchronous**. 
  - `POST /api/ocr/scan` will accept the image via Multer, save it to the DB as a new scanning job/draft expense.
  - Returns `202 Accepted` alongside the `job_id` (or `expense_id`).
  - Calls `Tesseract.js` in the Node.js background non-blocking stack.
  - Updates the DB row upon Text Extraction completion.

### the agent's Discretion
- Where to map the async OCR job state. (e.g., adding `ocr_status` and `extracted_text` columns to the `expenses` table via a new `003_ocr.sql` migration file).
- The specifics of the RegEx or algorithmic strategy mapping Tesseract's raw output lines back to numbers/amounts.
</decisions>

<canonical_refs>
## Canonical References
- `.planning/PROJECT.md`
- `.planning/REQUIREMENTS.md` (Specifically REQ-8: OCR Receipt Scanning)
</canonical_refs>

<deferred>
## Deferred Ideas
- Scaling the OCR to separate worker processes (Redis/BullMQ) is deferred. Native Node Promise spinning is perfectly fine for this current iteration.
</deferred>

---

*Phase: 03-ocr-receipts-service*
*Context gathered: 2026-03-29*
