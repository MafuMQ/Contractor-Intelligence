# Module 12: BOQ Conversion Intelligence™

## Overview
The BOQ Conversion Intelligence module converts a PDF or pasted Bill of Quantities into a clean, auditable Excel (XLSX) file — faithfully, without altering tender values. This is a critical tool for contractors who receive BOQs as locked PDFs and need to re-enter them into their own pricing spreadsheets. The system uses AI to extract rows, detect headings, infer units and quantities, and flag anything that is ambiguous for manual review.

**Core principle**: The system does NOT guess. When confidence is low, it preserves the raw extracted text and marks the row "Needs Review" rather than inventing a value that could corrupt a tender price.

### Three Conversion Modes
1. **Preserve Layout**: Best for tender submission. Recreates the BOQ with the original row order, page references, and headings intact. Columns: Page · Row · Text · Item · Desc · Unit · Qty · Rate · Amount · Notes · Status.
2. **Clean BOQ**: Best for pricing. Groups items into sections, strips page breaks and carry-forward lines, adds confidence scores. Columns: Section · Item · Desc · Unit · Qty · Rate · Amount · Page · Confidence · Status.
3. **Audit Mode**: Best for accuracy checking. Produces the converted BOQ plus a full extraction audit log with per-row confidence, issues, and original extracted text.

### Confidence Levels
- **High**: Item, description, unit, and quantity are all cleanly parsed. Safe to use without review.
- **Medium**: One field required inference (e.g. unit not stated, assumed from context). Flagged for verification.
- **Low**: Multiple fields uncertain or conflicting. Must be manually verified before pricing.

### Status Flags
- **OK**: Row is clean and ready to price.
- **Needs Review**: Row has a confidence < High, is a carry-forward/summary line, or has a parsing issue. User must verify before submission.

## Backend Interaction Flow (Planned)
The current implementation is UI-complete with static dummy data. When activated:

1. User uploads a PDF → sent to backend/Cloud Function for text extraction via **pdf.js** (text-based) or **Google Document AI** (scanned/OCR PDFs).
2. Extracted text is sent to the **Gemini API** with a structured BOQ parsing prompt.
3. Gemini returns a JSON array of rows with: `item`, `description`, `unit`, `qty`, `confidence`, `status`, `notes`.
4. Results are rendered in the preview table.
5. User clicks "Download XLSX" → `SheetJS` (`xlsx` library) generates a real Excel file client-side from the JSON.
6. User can optionally "Save to project" → saves the BOQ JSON to Firestore under the active project's tender document.

## Database Schema (Planned)
### `companies/{COMPANY_ID}/tenders/{TENDER_ID}/boq_rows` (subcollection)
| Field | Type | Description |
|---|---|---|
| `page` | number | PDF page number the row was extracted from |
| `row` | number | Row number in extraction order |
| `item` | string | BOQ item number (e.g. "3.1.2") |
| `description` | string | Full item description |
| `unit` | string | Unit of measurement (m, m², m³, no, sum, etc.) |
| `qty` | number (nullable) | Quantity |
| `rate` | number (nullable) | Rate (blank until user fills in) |
| `amount` | number (nullable) | Amount (qty × rate) |
| `confidence` | string | 'high' / 'medium' / 'low' |
| `status` | string | 'ok' / 'review' |
| `notes` | string | Parser notes or flags |
| `created_at` | string ISO | Conversion timestamp |

### Optional top-level metadata field on the tender document
```json
{
  "boq_converted": true,
  "boq_mode": "preserve",
  "boq_total_rows": 48,
  "boq_review_count": 3,
  "boq_accuracy_pct": 75,
  "boq_converted_at": "2026-07-18T..."
}
```

## Storage/Other
- Original uploaded PDFs stored in Firebase Storage: `companies/{COMPANY_ID}/tenders/{TENDER_ID}/boq_source.pdf`.
- Generated XLSX files are created client-side via `SheetJS` and not stored on the server.
- AI extraction calls go to the **Gemini API** (via `VITE_GEMINI_API_KEY`).
- For scanned PDFs, a Cloud Function using **Google Document AI** (Form Parser) would be required.

## Future Considerations
- **Live AI conversion**: Connect the "Convert" button to the Gemini API to perform real BOQ extraction.
- **XLSX download**: Wire up SheetJS to produce a real downloadable file from the extracted JSON.
- **OCR support**: Add Google Document AI support for scanned/photographed PDFs.
- **Rate auto-fill**: After BOQ extraction, auto-populate rates from the Market Intelligence module's rate library for matched item descriptions.
- **RLS**: When multi-tenancy is added, BOQ data should be scoped to the user's company.
