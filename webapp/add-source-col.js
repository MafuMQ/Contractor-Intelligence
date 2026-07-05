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

async function addSourceColumn() {
  await client.connect();
  try {
    const sql = "ALTER TABLE tender_intelligence_logs ADD COLUMN IF NOT EXISTS source text DEFAULT 'Manual';";
    await client.query(sql);
    console.log(`Executed: ${sql}`);
  } catch(e) { 
    console.error(e);
  } finally {
    await client.end();
  }
}

addSourceColumn();
