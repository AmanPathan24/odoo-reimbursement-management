# Project Research: Stack Additions

## New Dependencies

| Library / Tool | Version | Purpose | Integration Point |
|----------------|---------|---------|-------------------|
| `tesseract.js` | `v5.x` | On-device/Node OCR execution for receipt parsing without external API keys | Employee expense submission API/route |
| `exchangerate-api.com` (REST) | N/A | Fetch real-time FX conversions | `FXService` / expense ingestion |
| `node-cache` (or native memory) | `v5.x` | Cache FX rates for 60m to prevent rate limits | Inside `FXService` |

## Libraries NOT to Add

- Prisma or TypeORM: Project constraints explicitly forbid ORMs in favor of raw SQL (`node-postgres`).
- TailwindCSS: Prohibited per requirement. Custom CSS + tokens must remain.
- Cloud Vision API or AWS Textract: OCR must be 100% locally self-hosted through `Tesseract.js`.
