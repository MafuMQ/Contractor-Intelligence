-- Schema documentation for Contractor Intelligence SA

-- Enable UUID extension for primary keys
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------------------
-- Table: company_profile
-- Module: 21 (Company Profile)
-- Description: Stores foundational business identity, CIDB grades, B-BBEE status, and contact info.
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS company_profile (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name text NOT NULL,
  registration_number text,
  director text,
  bbbee_status text,
  province text,
  cidb_grade text,
  website text,
  email text,
  services_portfolio text,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- Note: Future multi-tenant implementations will require Row Level Security (RLS)
-- e.g., 
-- ALTER TABLE company_profile ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Users can view their own company profile" ON company_profile FOR SELECT USING (auth.uid() = user_id);

-- --------------------------------------------------------
-- Table: compliance_certificates
-- Module: 7 (Compliance Intelligence)
-- Description: Tracks statutory and professional certificates.
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS compliance_certificates (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  certificate_type text NOT NULL,
  certificate_name text NOT NULL,
  status text DEFAULT 'Valid',
  expiry_date date,
  file_path text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- Note: In Supabase, files are stored in the 'compliance_documents' storage bucket.
-- The file_path column maps to the path in the bucket.

-- --------------------------------------------------------
-- Table: tender_intelligence_logs
-- Module: 6 (Tender Intelligence)
-- Description: Tracks tender PDFs uploaded for AI parsing and their extracted results.
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS tender_intelligence_logs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tender_title text NOT NULL,
  file_path text, -- Legacy (optional now)
  documents jsonb DEFAULT '[]'::jsonb, -- Array of {type: 'file', path: '...'} or {type: 'link', url: '...'}
  status text DEFAULT 'processing', -- 'processing', 'completed', 'error'
  extracted_data jsonb,
  source text DEFAULT 'Manual',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- Note: The raw tender documents are stored in the 'tender_documents' bucket.

-- --------------------------------------------------------
-- Table: alert_preferences
-- Module: 5 (Tender Alerts)
-- Description: Stores user preferences for filtering the tender feed.
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS alert_preferences (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  province text DEFAULT 'Gauteng',
  service_type text DEFAULT 'Facilities & Civil',
  cidb_grade text DEFAULT 'Grade 1',
  frequency text DEFAULT 'Instant (Pro)'
);

-- --------------------------------------------------------
-- Table: tender_alerts
-- Module: 5 (Tender Alerts)
-- Description: Stores the incoming tender feed (scraped/synced).
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS tender_alerts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  easytenders_id text UNIQUE,
  title text NOT NULL,
  company text,
  issuer text, -- legacy
  tender_number text,
  closing_date_text text,
  closing_date timestamp with time zone,
  detail_url text,
  industry text,
  province text,
  source text,
  service_type text, -- legacy
  cidb_grade text, -- legacy
  value_range text, -- legacy
  match_reason text, -- legacy
  is_new boolean DEFAULT true,
  is_saved boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- --------------------------------------------------------
-- Table: tenders
-- Module: Core Database
-- Description: Unified "Master" table for canonical tender data.
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenders (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  rfp_code text,
  cidb_grade text,
  value_range text,
  closing_date date,
  source_type text, -- 'alert' or 'intelligence'
  source_id uuid, -- Reference back to tender_alerts.id or tender_intelligence_logs.id
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- --------------------------------------------------------
-- Table: project_pipeline
-- Module: 13 (Project Pipeline)
-- Description: Stores projects/bids as a Kanban CRM.
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS project_pipeline (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tender_id uuid REFERENCES tenders(id) ON DELETE CASCADE,
  stage text DEFAULT 'To Analyse',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);
