# Project Research: Pitfalls & Watches

## Common Mistakes Adding These Features

1. **OCR Main Thread Blocking:**
   - **Pitfall:** Running `Tesseract.js.recognize()` exactly inside the request handler on a single-threaded Node process will block all other requests during the 2-5 second recognition window.
   - **Prevention:** Dispatch to a background worker class or utilize `Tesseract.createWorker` initialization asynchronously.

2. **FX Rate Drift:**
   - **Pitfall:** Converting amounts on the fly inside SELECT queries causes historical expenses to change value dynamically as the currency market shifts.
   - **Prevention:** The submitted `amount` and the `base_currency_amount` must be explicitly hardcoded and persisted into the PostgreSQL row simultaneously upon `INSERT`.

3. **Race Conditions in Approvals:**
   - **Pitfall:** Two managers clicking "Approve" at the same time could push the state twice.
   - **Prevention:** State guard clauses in raw SQL with `FOR UPDATE` or `WHERE status = 'pending'`.
