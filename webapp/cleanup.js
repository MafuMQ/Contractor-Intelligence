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

async function cleanup() {
  await client.connect();
  try {
    // Delete all projects from pipeline
    await client.query('DELETE FROM project_pipeline;');
    // Reset any saved alerts back to false
    await client.query('UPDATE tender_alerts SET is_saved = false;');
    console.log('Dummy data cleared from pipeline, and all alerts reset to unsaved.');
  } catch(e) { 
    console.error(e);
  } finally {
    await client.end();
  }
}
cleanup();
