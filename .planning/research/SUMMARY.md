# Research Summary: End-to-End Delivery

## Core Findings

- **Stack additions:** Tesseract.js (Node worker OCR), `exchangerate-api` integration, in-memory caching.
- **Feature table stakes:** OCR pre-fill with manual override, recursive approval traversal matching `approval_rules`, snapshotting FX rates.
- **Architecture Flow:** OCR is an independent pre-processing route before the expense is formally submitted. The Engine uses raw SQL transitions referencing the append-only `approval_actions` ledger.
- **Watch Out For:** Blocking the Node event loop with Tesseract parsing. Historical FX mutations (always store frozen local and base currency amounts identically at submission).

*Synthesized from 4 parallel domain researchers across Stack, Features, Architecture, and Pitfalls.*
