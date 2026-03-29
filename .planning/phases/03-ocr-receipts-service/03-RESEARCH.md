# Phase 3: OCR & Receipts Service - Research

## Context Overview
Phase 3 requires ingesting an image from the frontend using `multipart/form-data`, saving it, and immediately returning an asynchronous tracking ID. The Node process then spins up a native `Tesseract.js` worker to parse text logic and append it to the database.

## Requirements Addressed
- **REQ-8:** OCR Receipt Scanning (`Tesseract.js` integration).

## Subsystems Researched

### 1. File Ingestion Wrapper (`multer`)
- The Express `multer` middleware buffers HTTP incoming data bounds and natively drops them into `server/uploads/`.
- We can serve `uploads` globally using `app.use('/uploads', express.static(path.join(__dirname, 'uploads')))`.

### 2. Database Adjustments (Migration `003_ocr.sql`)
- The current `expenses` table acts well, but we need a way to track the raw Tesseract text extraction asynchronously.
- We will add two columns to `expenses` via an ALTER query: `ocr_text (TEXT)` and `ocr_status (VARCHAR)`.
- The OCR status defaults to `'processing'`, switching to `'complete'` or `'failed'`.

### 3. Tesseract Parsing Strategy
- Tesseract outputs blocks of generalized string rows. We can iterate its `data.text` to isolate potential currency bounds using Regex: `/\b\d{1,3}(?:,\d{3})*(?:\.\d{2})?\b/g`.
- The largest numerical match usually represents the `Total` receipt amount.

### 4. Background Processing Strategy
- `POST /api/expenses/scan` (Requires JWT `employee` or `manager`).
- Immediately inserts an `expenses` row leaving `amount`=0, `expense_date` mapped to `NOW()`, `currency` matching the Company's base_currency. `status='draft'`, `ocr_status='processing'`.
- Spawns the Async function `processOCR(expenseId, filePath)` globally without `await` block.
- Service returns `{ success: true, expenseId }`.
