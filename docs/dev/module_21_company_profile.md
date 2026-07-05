# Module 21: Company Profile (Backend Documentation)

This document outlines the backend architecture, data flow, and database schema for the **Company Profile** module.

## Overview
The Company Profile module is the foundational settings hub for the Contractor Intelligence SA platform. It establishes the user's business identity, CIDB grades, B-BBEE status, and brand identity. Other modules (such as Tender Alerts and Bid Intelligence) inherently rely on this profile data to filter tenders and calculate bid recommendations accurately.

## Backend Interaction Flow
Currently, the module interacts with the backend (Supabase) entirely via the client-side `@supabase/supabase-js` library.

### 1. Data Fetching (Read)
When the `Profile.jsx` component mounts, it executes a `SELECT` query against the backend:
```javascript
const { data, error } = await supabase
  .from('company_profile')
  .select('*')
  .limit(1)
  .single();
```
- **Action**: Fetches the first (and only) company profile record.
- **Handling**: If no record exists (`PGRST116` error code), the frontend suppresses the error and keeps the default placeholder state.

### 2. Data Saving (Create / Update)
When the user clicks "Save profile", the frontend determines whether to execute an `INSERT` or an `UPDATE`:
- **UPDATE (if `profile.id` exists)**:
  Matches the row by its UUID and updates all fields, injecting a new `updated_at` timestamp.
- **INSERT (if `profile.id` is null)**:
  Creates a brand new row in the database, returning the generated UUID, which the frontend then adopts into its state to ensure subsequent saves are processed as updates.

## Database Schema

The data is stored in the PostgreSQL database hosted on Supabase.

### Table: `company_profile`

| Column Name | Data Type | Constraints / Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `default uuid_generate_v4()` | Unique identifier for the company profile. |
| `company_name` | `text` | `NOT NULL` | The registered name of the business. |
| `registration_number` | `text` | `NULL` | CIPC company registration number. |
| `director` | `text` | `NULL` | Name of the primary director/owner. |
| `bbbee_status` | `text` | `NULL` | B-BBEE level and ownership percentage. |
| `province` | `text` | `NULL` | Primary operating province (e.g., Gauteng). |
| `cidb_grade` | `text` | `NULL` | Current CIDB contractor grading. |
| `website` | `text` | `NULL` | Company website URL. |
| `email` | `text` | `NULL` | Primary contact email address. |
| `services_portfolio` | `text` | `NULL` | Comma-separated or free-text list of services offered. |
| `updated_at` | `timestamp with time zone` | `default timezone('utc'::text, now())` | Automatically tracks when the profile was last modified. |

### Future Security Considerations (RLS)
As the platform scales to support multiple isolated companies (multi-tenant SaaS), we will need to implement **Row Level Security (RLS)** on this table.
- A `user_id` or `tenant_id` column will be added.
- RLS policies will be activated to ensure `auth.uid() = user_id`, preventing companies from reading or updating each other's profiles.
