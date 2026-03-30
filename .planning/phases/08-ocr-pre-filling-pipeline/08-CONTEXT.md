# Phase 08: OCR Pre-filling Pipeline - Context

**Gathered:** 2026-03-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Allow users to securely scan a receipt using local `tesseract.js` on the backend, extracting Date, Amount, Description, and Merchant, and bounding the FX currency snapshot upon user submission.
</domain>

<decisions>
## Implementation Decisions

### 1. Upload Payload Format
- **D-01:** Stick with `multer` multipart uploads (overrides the ROADMAP.md Base64 expectation). Reuses existing setup in `ocr/routes.js` and standard form behavior natively.

### 2. Data Extraction Strategy
- **D-02:** Use a hybrid parsing approach. Add `chrono-node` to intelligently parse messy OCR text dates, while keeping standard heuristics for amounts/merchants.

### 3. FX Conversion Timeline
- **D-03:** FX snapshots will trigger primarily on completely final submission. OCR produces a draft and we wait until the user hits "Confirm" to pull the live FX rate.

### 4. Error Handling UX
- **D-04:** Graceful fallback. If OCR yields gibberish, return an empty draft form pre-attached with the image, plus a "Manual Entry required" flag, allowing the user to override entirely.

### the agent's Discretion
- Front-end loader styles communicating bounding box operations.
- Exact heuristic logic or simple array indexing to guess "Merchant Name" vs "Description".

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Foundational
- `.planning/ROADMAP.md` — Pipeline objectives.
- `.planning/REQUIREMENTS.md` — REQ-16, REQ-18 boundaries.

### Existing Architecture
- `server/modules/ocr/service.js` — Existing Tesseract stub code.
- `server/modules/ocr/controller.js` — The current draft processing.
- `server/modules/ocr/routes.js` — The multer payload layout.

</canonical_refs>
