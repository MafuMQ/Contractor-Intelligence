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

const dummyTenders = [
  { title: 'General building maintenance & repairs', issuer: 'DPW Gauteng', province: 'Gauteng', service_type: 'Facilities & Civil', cidb_grade: 'Grade 1', value_range: 'R120k–R180k', closing_date: '2026-07-28', match_reason: 'Match: Grade 1 GB registration · General building & maintenance' },
  { title: 'Security guard services (24hr)', issuer: 'Ekurhuleni Metropolitan Municipality', province: 'Gauteng', service_type: 'Security', cidb_grade: 'Not Specified', value_range: 'R95k/month', closing_date: '2026-07-15', match_reason: 'Match: Security services in FSG portfolio · Ekurhuleni' },
  { title: 'City Power labour contract — MV/LV cable laying & jointing', issuer: 'City Power', province: 'Gauteng', service_type: 'Electrical', cidb_grade: 'Grade 1', value_range: 'R2M–R8M', closing_date: '2026-07-30', match_reason: 'Match: Electrical installations in FSG portfolio' },
  { title: 'Provision of deep cleaning services for 36 months', issuer: 'Gauteng Dept of Health', province: 'Gauteng', service_type: 'Cleaning', cidb_grade: 'Not Specified', value_range: 'R5M', closing_date: '2026-08-05', match_reason: 'Match: Cleaning services in FSG portfolio' },
  { title: 'Paving and kerbing for RDP housing project', issuer: 'City of Tshwane', province: 'Gauteng', service_type: 'Facilities & Civil', cidb_grade: 'Grade 2', value_range: 'R600k', closing_date: '2026-07-20', match_reason: 'Match: Civil works in FSG portfolio' },
  { title: 'Supply and installation of JoJo tanks and booster pumps', issuer: 'Mpumalanga Dept of Education', province: 'Mpumalanga', service_type: 'Facilities & Civil', cidb_grade: 'Grade 1', value_range: 'R350k', closing_date: '2026-07-18', match_reason: 'Match: Plumbing & Water reticulation' },
  { title: 'Weed control and grass cutting at substations', issuer: 'Eskom', province: 'Mpumalanga', service_type: 'Cleaning', cidb_grade: 'Not Specified', value_range: 'R200k', closing_date: '2026-07-12', match_reason: 'Match: Landscaping in FSG portfolio' },
  { title: 'Renovation of clinic ablution blocks', issuer: 'KZN Dept of Health', province: 'KwaZulu-Natal', service_type: 'Facilities & Civil', cidb_grade: 'Grade 1', value_range: 'R450k', closing_date: '2026-08-01', match_reason: 'Match: General building in FSG portfolio' },
  { title: 'High pressure cleaning of stormwater drains', issuer: 'City of Cape Town', province: 'Western Cape', service_type: 'Facilities & Civil', cidb_grade: 'Grade 2', value_range: 'R1.2M', closing_date: '2026-07-25', match_reason: 'Match: Civil works in FSG portfolio' },
  { title: 'Supply of personal protective equipment (PPE)', issuer: 'Transnet', province: 'All', service_type: 'Supply', cidb_grade: 'Not Specified', value_range: 'R800k', closing_date: '2026-07-22', match_reason: 'Match: General supply in FSG portfolio' },
  { title: 'Patching of potholes in CBD area', issuer: 'Mangaung Municipality', province: 'Free State', service_type: 'Facilities & Civil', cidb_grade: 'Grade 1', value_range: 'R150k', closing_date: '2026-07-14', match_reason: 'Match: Civil works in FSG portfolio' },
  { title: 'Fumigation and pest control services', issuer: 'Dept of Correctional Services', province: 'Gauteng', service_type: 'Cleaning', cidb_grade: 'Not Specified', value_range: 'R300k', closing_date: '2026-07-19', match_reason: 'Match: Hygiene services in FSG portfolio' },
  { title: 'Roof waterproofing at various schools', issuer: 'Gauteng Dept of Education', province: 'Gauteng', service_type: 'Facilities & Civil', cidb_grade: 'Grade 1', value_range: 'R400k', closing_date: '2026-07-26', match_reason: 'Match: General building in FSG portfolio' },
  { title: 'Installation of perimeter palisade fencing', issuer: 'SANRAL', province: 'Mpumalanga', service_type: 'Facilities & Civil', cidb_grade: 'Grade 2', value_range: 'R900k', closing_date: '2026-08-02', match_reason: 'Match: Civil works in FSG portfolio' },
  { title: 'Window cleaning for high-rise provincial buildings', issuer: 'DPW Western Cape', province: 'Western Cape', service_type: 'Cleaning', cidb_grade: 'Not Specified', value_range: 'R250k', closing_date: '2026-07-16', match_reason: 'Match: Cleaning services in FSG portfolio' }
];

async function setup() {
  await client.connect();
  
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS alert_preferences (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        province text DEFAULT 'Gauteng',
        service_type text DEFAULT 'Facilities & Civil',
        cidb_grade text DEFAULT 'Grade 1',
        frequency text DEFAULT 'Instant (Pro)'
      );
    `);
    console.log('Created alert_preferences table.');

    await client.query(`
      CREATE TABLE IF NOT EXISTS tender_alerts (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        title text NOT NULL,
        issuer text NOT NULL,
        province text NOT NULL,
        service_type text NOT NULL,
        cidb_grade text NOT NULL,
        value_range text,
        closing_date date,
        match_reason text,
        is_new boolean DEFAULT true,
        is_saved boolean DEFAULT false,
        created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
      );
    `);
    console.log('Created tender_alerts table.');

    // Seed preferences
    const resPref = await client.query('SELECT COUNT(*) FROM alert_preferences');
    if (parseInt(resPref.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO alert_preferences (province, service_type, cidb_grade, frequency) 
        VALUES ('Gauteng', 'Facilities & Civil', 'Grade 1', 'Instant (Pro)')
      `);
      console.log('Seeded alert_preferences.');
    }

    // Seed alerts
    const resAlerts = await client.query('SELECT COUNT(*) FROM tender_alerts');
    if (parseInt(resAlerts.rows[0].count) === 0) {
      for (const t of dummyTenders) {
        await client.query(`
          INSERT INTO tender_alerts (title, issuer, province, service_type, cidb_grade, value_range, closing_date, match_reason)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        `, [t.title, t.issuer, t.province, t.service_type, t.cidb_grade, t.value_range, t.closing_date, t.match_reason]);
      }
      console.log('Seeded tender_alerts with 15 records.');
    } else {
      console.log('Tenders already seeded.');
    }

  } catch(e) { 
    console.error(e);
  } finally {
    await client.end();
  }
}

setup();
