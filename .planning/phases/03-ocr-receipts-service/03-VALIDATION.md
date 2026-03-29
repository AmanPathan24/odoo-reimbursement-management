# Phase 3: OCR & Receipts Service - Validation

## Dimensions of Quality

### 1. File Buffering completeness
- Sending a raw `.png` or `.jpg` to `/api/ocr/scan` results in an `uploads/` asset creation that renders properly in macOS `Preview` or Chrome HTTP serving (`localhost:3000/uploads/...`).

### 2. Async Lifecycle Metric
- The `POST` returns a `202 Accepted` immediately without blocking for the 3-second OCR sequence.
- Querying the database row returns `ocr_status = processing`.
- After ~5 seconds, querying the exact row ID returns `ocr_status = complete` and houses a `ocr_text` blob matching the image receipt.

### 3. Parse Logic Completeness
- Tesseract successfully extracts arbitrary amounts, converts commas properly, and injects the highest Float detected mapping straight to `amount_in_base` or `amount`.

## Automated Verification Protocol
```bash
# Upload standard file using Form-Data targeting Multer.
curl -X POST http://localhost:3000/api/ocr/scan \
  -H "Authorization: Bearer <TOKEN>" \
  -F "receipt=@/local/path/to/test_receipt.png"

# Wait 5 seconds, check DB row directly:
psql -d reimburse_flow_dev -c "SELECT id, ocr_status, amount FROM expenses WHERE ocr_status='complete';"
```
