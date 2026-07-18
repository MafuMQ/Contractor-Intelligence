# Firebase Migration Architecture

## Overview
The backend architecture has been completely migrated from PostgreSQL (Supabase) to a NoSQL data model using Firebase Firestore and Firebase Storage. This migration supports a highly scalable, document-oriented approach. 

## Backend Interaction Flow
- **Frontend to Firestore**: The frontend applications interact directly with Firestore collections and documents using the Firebase JS SDK (`firebase/firestore`).
- **Scraper to Firestore**: The Node.js scraper uses the Firebase Admin SDK (`firebase-admin/firestore`) to securely batch-upsert data into global collections.
- **Storage**: Binary assets (PDFs, images) are uploaded to Firebase Storage (`firebase/storage`) from the client side, organized in folder paths (`compliance_documents/`, `tender_documents/`).

## Database Schema (NoSQL Collections)

### `companies` (Collection)
Each document represents a tenant/company. Document ID: `{COMPANY_ID}` (currently hardcoded as `default_company`).
- Fields:
  - `company_profile`: Object containing foundational business identity.
  - `alert_preferences`: Object storing user preferences for filtering the tender feed.

#### Subcollections under `companies/{COMPANY_ID}`:
- **`compliance_certificates`**: Tracks statutory and professional certificates.
- **`tender_intelligence_logs`**: Tracks AI parsing operations for tender documents.
- **`tenders`**: Unified canonical tender data saved by the user.
- **`project_pipeline`**: Kanban CRM tracking saved projects/bids and their pipeline stage.

### `tender_alerts` (Collection)
Global top-level collection populated by the scraper.
- Fields: `title`, `company`, `tender_number`, `closing_date`, `province`, `detail_url`, `industry`, `easytenders_id`, `is_saved` (currently acts globally due to single-tenant roots, should be migrated to user-specific subcollections in a true multi-tenant environment).

## Storage/Other
- **Buckets**: Files are stored in the default Firebase Storage bucket.
- **Folders**: 
  - `compliance_documents/certs/`: Stores statutory compliance PDFs/images.
  - `tender_documents/tenders/`: Stores raw tender files for AI analysis.

## Future Considerations
- **Authentication**: Firebase Authentication must be implemented to replace the hardcoded `default_company` ID.
- **Multi-Tenant Security**: Implement Firestore Security Rules to restrict document read/write access based on the authenticated user's UID.
- **Tender Alerts**: `tender_alerts` currently stores an `is_saved` boolean which modifies state for all users. In a multi-tenant environment, `is_saved` status should be moved to a user-specific subcollection (e.g., `companies/{COMPANY_ID}/saved_alerts`).
