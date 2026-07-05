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
    await client.query(`
      ALTER TABLE tender_intelligence_logs ADD COLUMN documents jsonb DEFAULT '[]'::jsonb;
    `);
    console.log('Added documents column successfully.');
  } catch(e) { 
    if (e.message.includes('already exists')) {
       console.log('Column documents already exists.');
    } else {
       console.error('Error adding documents column', e.message); 
    }
  }
  
  // Also drop the old NOT NULL constraint on file_path since we won't use it for new records
  try {
     await client.query(`ALTER TABLE tender_intelligence_logs ALTER COLUMN file_path DROP NOT NULL;`);
     console.log('Dropped NOT NULL constraint on file_path.');
  } catch(e) {
     console.error('Error dropping constraint', e.message);
  }

  await client.end();
}

setup();
