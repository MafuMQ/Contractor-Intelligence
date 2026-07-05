import pg from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const { Client } = pg;
const __dirname = dirname(fileURLToPath(import.meta.url));
const envLocal = readFileSync(join(__dirname, '.env.local'), 'utf-8');
const directUrlMatch = envLocal.match(/DIRECT_URL="(.*)"/);
if (!directUrlMatch) process.exit(1);

const client = new Client({
  connectionString: directUrlMatch[1],
  ssl: { rejectUnauthorized: false }
});

async function setup() {
  await client.connect();
  try {
    // Drop existing pipeline
    await client.query('DROP TABLE IF EXISTS project_pipeline CASCADE;');
    console.log('Dropped old project_pipeline table.');

    // Create new unified tenders table
    await client.query(`
      CREATE TABLE IF NOT EXISTS tenders (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        title text NOT NULL,
        rfp_code text,
        cidb_grade text,
        value_range text,
        closing_date date,
        source_type text,
        source_id uuid,
        created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
        updated_at timestamp with time zone DEFAULT timezone('utc'::text, now())
      );
    `);
    console.log('Created unified tenders table.');

    // Create new project_pipeline table
    await client.query(`
      CREATE TABLE IF NOT EXISTS project_pipeline (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        tender_id uuid REFERENCES tenders(id) ON DELETE CASCADE,
        stage text DEFAULT 'To Analyse',
        created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
        updated_at timestamp with time zone DEFAULT timezone('utc'::text, now())
      );
    `);
    console.log('Created new project_pipeline table with tender_id foreign key.');

    // Reset tender alerts save state
    await client.query('UPDATE tender_alerts SET is_saved = false;');
    await client.query('UPDATE tender_intelligence_logs SET is_saved = false;');
    console.log('Reset all saved states.');

  } catch(e) { 
    console.error(e);
  } finally {
    await client.end();
  }
}

setup();
