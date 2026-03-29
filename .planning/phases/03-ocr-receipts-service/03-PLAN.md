---
wave: 1
depends_on: []
files_modified:
  - server/package.json
  - server/index.js
  - server/db/migrations/003_ocr.sql
  - server/modules/ocr/service.js
  - server/modules/ocr/controller.js
  - server/modules/ocr/routes.js
autonomous: false
requirements:
  - REQ-8
---

# Phase 3: OCR & Receipts Service - Plan 01

## Objective
Establish the async optical character recognition parsing system utilizing Tesseract.js directly inside our node processes, wrapping it inside a new `/api/ocr` HTTP pipeline that ingests binary files asynchronously via `multer`.

## Dependencies
- Phase 2 Authentication constraints ensuring `/api/ocr/scan` verifies active JWTs.

## Tasks

### 1. Database Adjustments (Migration)
<read_first>
- `server/db/migrations/001_init.sql`
</read_first>
<action>
Create `server/db/migrations/003_ocr.sql`:
```sql
ALTER TABLE expenses 
ADD COLUMN ocr_text TEXT,
ADD COLUMN ocr_status VARCHAR(20) DEFAULT 'processing' CHECK (ocr_status IN ('processing', 'complete', 'failed'));
```
</action>
<acceptance_criteria>
- File runs cleanly during the spinup migration cycle injecting two fields into `expenses`.
</acceptance_criteria>

### 2. Install Packages
<read_first>
- `server/package.json`
</read_first>
<action>
Execute `npm install multer tesseract.js` in the `server` directory.
Also make a `/server/uploads` directory immediately and put `.gitignore` inside ignoring `*` but keeping the directory (via `!/.gitignore`).
</action>
<acceptance_criteria>
- Both libraries are safely tracked.
</acceptance_criteria>

### 3. OCR Background Service
<read_first>
- `server/modules/ocr/service.js`
</read_first>
<action>
Implement the core background Tesseract job loop:
- `require('tesseract.js')`.
- Function `processReceiptAsync(expenseId, filePath, companyId)`:
  - Runs `Tesseract.recognize(filePath, 'eng')`.
  - Parses `data.text` mapping standard `$\d+\.\d{2}` RegEx isolating the highest amount.
  - Generates an `UPDATE expenses SET amount = $1, ocr_text = $2, ocr_status = 'complete' WHERE id = $3 AND company_id = $4`.
  - Uses `try/catch` resolving `ocr_status = 'failed'` if crash.
</action>
<acceptance_criteria>
- This function spins asynchronously without blocking Express HTTP cycles.
</acceptance_criteria>

### 4. Direct Upload Pipe (`ocr` controller and route)
<read_first>
- `server/modules/ocr/controller.js`
- `server/modules/ocr/routes.js`
</read_first>
<action>
Architect the API:
- `routes.js`: Instantiates `multer({ dest: 'uploads/' })`. Mounts `router.post('/scan', authenticateJWT, upload.single('receipt'), ocrController.scanReceipt)`.
- `controller.js`: The `scanReceipt` controller handles the insertion of the `draft` base expense instantly giving it `req.file.path` mapped to `receipt_path` and defaults the `currency` looking up the company currency constraints. Sends `202 Accepted { id: expenseRow }` back safely to the client. Afterwards, invokes `ocrService.processReceiptAsync()` decoupled from the HTTP pipe!
</action>
<acceptance_criteria>
- `/api/ocr/scan` runs perfectly async, immediately terminating the connection returning standard JSON.
</acceptance_criteria>

### 5. Serving Locally
<read_first>
- `server/index.js`
</read_first>
<action>
Inside `server/index.js`, mount statically the image assets folder:
`app.use('/uploads', express.static(path.join(__dirname, 'uploads')));`
Mount the api route base `app.use('/api/ocr', require('./modules/ocr/routes'));`.
</action>
<acceptance_criteria>
- Requesting `/uploads/somefile` natively renders it.
</acceptance_criteria>
