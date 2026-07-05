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

async function dropConstraints() {
  await client.connect();
  try {
    const queries = [
      'ALTER TABLE tender_alerts ALTER COLUMN issuer DROP NOT NULL;',
      'ALTER TABLE tender_alerts ALTER COLUMN service_type DROP NOT NULL;',
      'ALTER TABLE tender_alerts ALTER COLUMN cidb_grade DROP NOT NULL;',
      'ALTER TABLE tender_alerts ALTER COLUMN province DROP NOT NULL;'
    ];

    for (const sql of queries) {
      await client.query(sql);
      console.log(`Executed: ${sql}`);
    }

    console.log('✅ Dropped NOT NULL constraints on legacy columns.');
  } catch(e) { 
    console.error(e);
  } finally {
    await client.end();
  }
}

dropConstraints();
