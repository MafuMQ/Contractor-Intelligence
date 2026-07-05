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

const dummyProjects = [
  { title: 'DPW facilities management', stage: 'To Analyse', cidb_grade: 'Grade 1', value_range: 'R80k/mo', closing_date: '2026-07-14' },
  { title: 'School catering — NSNP', stage: 'To Analyse', cidb_grade: 'Grade 1', value_range: 'R45k/mo', closing_date: '2026-07-30' },
  { title: 'Ekurhuleni road rehab', stage: 'Pricing', cidb_grade: 'Pricing', value_range: 'R13M', closing_date: '2026-07-21' },
  { title: 'Security — Ekurhuleni Metro', stage: 'Pricing', cidb_grade: 'BOQ review', value_range: 'R95k/mo', closing_date: '2026-07-18' },
  { title: 'DPW building maintenance', stage: 'Submitted', cidb_grade: 'Awaiting', value_range: 'R180k', closing_date: '2026-07-07' },
  { title: 'School cleaning — Gauteng', stage: 'Awarded/Lost', cidb_grade: 'Won', value_range: 'R42k/mo', closing_date: '2026-06-15' },
  { title: 'Pest control — Tshwane', stage: 'Awarded/Lost', cidb_grade: 'Lost', value_range: 'R28k/mo', closing_date: '2026-06-20' }
];

async function setup() {
  await client.connect();
  
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS project_pipeline (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        title text NOT NULL,
        stage text DEFAULT 'To Analyse',
        cidb_grade text,
        value_range text,
        closing_date date,
        source_alert_id uuid,
        created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
        updated_at timestamp with time zone DEFAULT timezone('utc'::text, now())
      );
    `);
    console.log('Created project_pipeline table.');

    // Seed data
    const resCount = await client.query('SELECT COUNT(*) FROM project_pipeline');
    if (parseInt(resCount.rows[0].count) === 0) {
      for (const p of dummyProjects) {
        await client.query(`
          INSERT INTO project_pipeline (title, stage, cidb_grade, value_range, closing_date)
          VALUES ($1, $2, $3, $4, $5)
        `, [p.title, p.stage, p.cidb_grade, p.value_range, p.closing_date]);
      }
      console.log('Seeded project_pipeline with 7 initial projects.');
    } else {
      console.log('Pipeline already seeded.');
    }

  } catch(e) { 
    console.error(e);
  } finally {
    await client.end();
  }
}

setup();
