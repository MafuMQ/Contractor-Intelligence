# Module 7: Compliance Intelligence (Backend Documentation)

This document outlines the backend architecture, data flow, and storage mechanism for the **Compliance Intelligence** module.

## Overview
The Compliance Intelligence module acts as a digital vault for a contractor’s statutory and professional certificates (e.g., CSD, CIDB, Tax Clearance, B-BBEE, COIDA). It allows users to track expiry dates and securely store physical documents so they are always ready for tender submissions.

## Backend Interaction Flow
The module interacts with both the Supabase Postgres Database and Supabase Storage via the client-side `@supabase/supabase-js` library.

### 1. Data Fetching (Read)
When `Compliance.jsx` mounts, it queries the database for all certificates:
```javascript
const { data, error } = await supabase
  .from('compliance_certificates')
  .select('*')
  .order('created_at', { ascending: false });
```

### 2. Document Uploading (Create)
When a user uploads a new certificate, the frontend performs a two-step transaction:

**Step A: Storage Upload**
The physical file is uploaded to the `compliance_documents` bucket. The file name is sanitized and prefixed with a timestamp to prevent collisions.
```javascript
const { error: uploadError } = await supabase.storage
  .from('compliance_documents')
  .upload(filePath, file);
```

**Step B: Database Insert**
A record is inserted into the `compliance_certificates` table linking the metadata (name, type, expiry) to the `file_path` returned from Step A.

### 3. Document Retrieval (Signed URLs)
To view a file, the frontend requests a temporary signed URL from Supabase Storage using the `file_path`. This ensures documents remain secure.
```javascript
const { data, error } = await supabase.storage
  .from('compliance_documents')
  .createSignedUrl(filePath, 60); // 60-second valid URL
```

## Database Schema

### Table: `compliance_certificates`

| Column Name | Data Type | Constraints / Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `default uuid_generate_v4()` | Unique identifier for the certificate. |
| `certificate_type` | `text` | `NOT NULL` | Category (e.g., 'Registration', 'Tax & Financial'). |
| `certificate_name` | `text` | `NOT NULL` | Specific name (e.g., 'CIDB Grade 1'). |
| `status` | `text` | `DEFAULT 'Valid'` | Current status (Valid, Expiring, Missing). |
| `expiry_date` | `date` | `NULL` | When the certificate expires. |
| `file_path` | `text` | `NULL` | The path to the physical file in the storage bucket. |
| `created_at` | `timestamp` | `default timezone('utc'::text, now())` | Creation timestamp. |
| `updated_at` | `timestamp` | `default timezone('utc'::text, now())` | Last modified timestamp. |

### Storage Bucket: `compliance_documents`
- **Visibility**: `Public` (Note: In production with authentication, this should be set to restricted with RLS policies).
- **Purpose**: Stores the actual PDF and image files uploaded by the user.

## Future Security Considerations (RLS)
As we scale to a multi-tenant SaaS architecture:
1. `compliance_certificates` will require a `user_id` column and RLS policies so companies can only see their own certificates.
2. The `compliance_documents` storage bucket must have RLS policies applied so users can only download files they uploaded.
