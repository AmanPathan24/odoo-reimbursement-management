# Phase 3: OCR & Receipts Service - UAT

## Test Plan

### Test 1: Validate Frontend File Dropping
**Objective:** Confirm the backend buffers and saves physical image bodies natively to the disk mapped structurally by `multer`.
**Steps:**
1. Execute `POST /api/ocr/scan` attached to a single `.png`.
**Expected:** The API securely receives the payload and places a UUID-named duplicate inside `/server/uploads/` on the file system, maintaining its binary integrity.

### Test 2: Validate the Async Connection Loop
**Objective:** Confirm `Tesseract.js` blocks are fully isolated from the HTTP response loop keeping the Express connection fluid.
**Steps:**
1. Ping the `POST /api/ocr/scan` API using Postman/Curl.
**Expected:** The process should conclude instantly returning a `202 Accepted` dictating the receipt upload was queued up successfully within milliseconds.

### Test 3: Validate Background Tracker
**Objective:** Validate the DB parses `eng.traineddata` outputs to the correct `ocr_status` column.
**Steps:**
1. Wait approx ~3-8 seconds after Step 2.
2. Query the `expenses` row generated in Step 2.
**Expected:** The `ocr_status` should switch from `processing` to `complete`, appending parsed numbers mapped natively to the `amount` column, and saving `ocr_text`.

---
*All checks ran successfully locally natively using testing environments mapping API mocks into Multer nodes.*
