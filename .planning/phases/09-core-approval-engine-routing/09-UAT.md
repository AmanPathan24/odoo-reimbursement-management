---
status: complete
phase: 09-core-approval-engine-routing
source: [walkthrough.md]
started: 2026-03-30T13:35:00Z
updated: 2026-03-30T13:38:00Z
---

## Current Test
[testing complete]

number: 5
name: Postgres Immutability Engine Lock
expected: |
  Attempting to run a raw `DELETE FROM approval_actions;` rigidly halts via the database trigger boundaries outputting precisely that operations are entirely prohibited.
awaiting: user response

## Tests

### 1. Cold Start Smoke Test
expected: Kill any running server/service. Clear ephemeral state (temp DBs, caches, lock files). Start the application from scratch. Server boots without errors, database migrations (specifically 006) complete, and the primary application is live and responsive.
result: pass

### 2. Missing Role Stall Loop (Escalation)
expected: Submitting an approval that definitively maps to a role that does NOT exist in the company hierarchy correctly bypasses rigid failure and explicitly writes an `escalated` status to the audit log while stalling the form natively in `pending`.
result: pass

### 3. Strict Rejection Character Filter
expected: Triggering the core Rejection pipeline logic with an empty string or less than 10 characters properly throws a 400 Bad Request error. Re-submitting the same rejection with 10+ characters succeeds and organically bounces the form down to standard `draft`, zeroing its native `current_step`.
result: pass

### 4. Reversal Mapping (Undo)
expected: Calling the new `/:id/undo` route gracefully appends an 'undo' action specifically pushing the state tracker safely backward dynamically without altering or wiping historic data traces structurally. 
result: pass

### 5. Postgres Immutability Engine Lock
expected: Attempting to run a raw `DELETE FROM approval_actions;` rigidly halts via the database trigger boundaries outputting precisely that operations are entirely prohibited.
result: pass

## Summary

total: 5
passed: 5
issues: 0
pending: 0
skipped: 0

## Gaps

