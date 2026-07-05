# Module 6: Tender Intelligence

## Overview
The Tender Intelligence module allows users to upload multiple tender documents (PDF, TXT, DOCX, XLSX) and web links into a staging area. It parses these files locally where necessary (e.g., translating spreadsheets to CSV) and sends a unified payload to Google's Gemini AI (`gemini-flash-latest`). The AI extracts administrative details (dates, RFP codes, CIDB grades, contact info) alongside deep analytical insights (Scope, Red Flags, Compliance Checklists) to help contractors evaluate tenders quickly.

## Backend Interaction Flow
1. **File Upload**: When a user stages files and starts analysis, the frontend directly uploads all files to the Supabase `tender_documents` storage bucket.
2. **Log Creation**: The frontend creates a new record in the `tender_intelligence_logs` table with a status of `processing` and a JSON array of the `documents` (containing both storage paths and web links).
3. **AI Triggering & Polling**: The frontend triggers an asynchronous call to the Gemini REST API. The UI polls the `tender_intelligence_logs` table every 5 seconds to display real-time status.
4. **Completion/Error Handling**: Once Gemini returns the JSON payload, the frontend updates the log record's `status` to `completed` and stores the payload in the `extracted_data` JSONB column. If it fails, the status is set to `error`.
5. **Deletion**: Users can delete an analysis. The frontend deletes the associated files from the `tender_documents` bucket and then deletes the database record.
6. **Redo**: Users can redo an analysis. The frontend sets the log status back to `processing` and re-triggers the Gemini API call using the existing `documents` array.

## Database Schema
Table: `tender_intelligence_logs`

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | uuid | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique identifier for the log. |
| `tender_title` | text | NOT NULL | User-defined title for the tender bundle. |
| `file_path` | text | | Legacy column for backwards compatibility. |
| `documents` | jsonb | DEFAULT '[]'::jsonb | Array of documents/links (e.g., `[{type: 'file', path: '...'}, {type: 'link', url: '...'}]`). |
| `status` | text | DEFAULT 'processing' | Current processing state (`processing`, `completed`, `error`). |
| `extracted_data` | jsonb | | The structured JSON payload returned by Gemini. |
| `created_at` | timestampz | DEFAULT now() | Timestamp of creation. |
| `updated_at` | timestampz | DEFAULT now() | Timestamp of last update. |

## Storage/Other
- **Storage Bucket**: `tender_documents`
  - Publicly accessible bucket where uploaded tender documents (PDFs, Excel sheets, Word docs) are stored before analysis.
- **External API**: Google Gemini REST API (`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent`)
  - Used for large context window extraction.

## Future Considerations
- **RLS Policies**: Currently missing Row Level Security. Once multi-tenant user authentication is added, policies must be enforced so users can only view, edit, and delete their own company's tender logs and documents.
- **Backend AI Worker**: Currently, the Gemini API is called directly from the frontend React client. For production security (to avoid exposing the Gemini API key in the browser) and reliability (to avoid browser disconnects interrupting long analysis jobs), this logic should be moved to a Supabase Edge Function or a dedicated backend worker queue.
