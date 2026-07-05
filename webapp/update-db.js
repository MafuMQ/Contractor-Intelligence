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
    // Add new columns for real scraped data
    const columns = [
      'ALTER TABLE tender_alerts ADD COLUMN IF NOT EXISTS easytenders_id text UNIQUE;',
      'ALTER TABLE tender_alerts ADD COLUMN IF NOT EXISTS company text;',
      'ALTER TABLE tender_alerts ADD COLUMN IF NOT EXISTS tender_number text;',
      'ALTER TABLE tender_alerts ADD COLUMN IF NOT EXISTS closing_date_text text;',
      'ALTER TABLE tender_alerts ADD COLUMN IF NOT EXISTS detail_url text;',
      'ALTER TABLE tender_alerts ADD COLUMN IF NOT EXISTS industry text;',
      'ALTER TABLE tender_alerts ADD COLUMN IF NOT EXISTS province text;',
      'ALTER TABLE tender_alerts ADD COLUMN IF NOT EXISTS source text;',
      'ALTER TABLE tender_alerts ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();',
    ];

    for (const sql of columns) {
      await client.query(sql);
    }

    // Clear out old seed data
    await client.query('DELETE FROM tender_alerts;');

    console.log('✅ tender_alerts table updated with scraper-ready columns and cleared seed data.');
  } catch(e) { 
    console.error(e);
  } finally {
    await client.end();
  }
}

setup();
