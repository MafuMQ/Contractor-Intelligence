# Module 13: Project Pipeline

## Overview
The Project Pipeline module serves as a Kanban-style CRM (Customer Relationship Management) board specifically tailored for construction contractors. It allows users to track bids and projects across four primary stages: "To Analyse", "Pricing", "Submitted", and "Awarded/Lost". It integrates seamlessly with the Tender Alerts (Module 5) feed, allowing users to bookmark active tenders and track them through to completion.

## Backend Interaction Flow
1. **Initial Hydration**: When the `Pipeline.jsx` component mounts, it fetches all records from the `project_pipeline` table, ordering them by `created_at` descending.
2. **Integration with Tender Alerts**: 
   - When a user clicks "Save" on a tender in the `Alerts.jsx` feed, an `insert` operation is fired to create a new record in `project_pipeline` with the stage defaulted to "To Analyse". 
   - If the user clicks "Unsave", a `delete` operation removes the corresponding record from the pipeline using the `source_alert_id`.
3. **Kanban Drag and Drop**: 
   - The UI uses native HTML5 drag-and-drop (`onDragStart`, `onDragOver`, `onDrop`).
   - When a project card is dropped into a new column, the frontend instantly updates the state optimistically.
   - An asynchronous `update` request is dispatched to Supabase to update the `stage` column of the corresponding `id` in the `project_pipeline` table.

## Database Schema
Table: `project_pipeline`

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | uuid | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique identifier for the pipeline project. |
| `title` | text | NOT NULL | Project or tender title. |
| `stage` | text | DEFAULT 'To Analyse' | The current stage in the Kanban board. |
| `cidb_grade` | text | | Required CIDB grade for the project. |
| `value_range` | text | | Estimated project value or budget. |
| `closing_date` | date | | Tender closing date. |
| `source_alert_id` | uuid | | Optional foreign key linking back to the original `tender_alerts` record (if saved from the feed). |
| `created_at` | timestampz | DEFAULT now() | Timestamp of creation. |
| `updated_at` | timestampz | DEFAULT now() | Timestamp of last update. |

## Storage/Other
- No specific storage buckets are utilized natively by this module. It relies solely on relational data in the `project_pipeline` table.

## Future Considerations
- **RLS Policies**: Like all modules, Row Level Security is critical. Policies must ensure users can only interact with projects belonging to their `company_id`.
- **Custom Stages**: Future upgrades should allow users to define custom Kanban stages (e.g., adding a "Site Briefing Attended" stage) rather than hardcoding the four default columns.
- **Project Expansion**: Clicking on a Kanban card should eventually open a detailed drawer or sub-page where users can upload tender documents, track team assignments, and manage BOQ files.
