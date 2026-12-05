// Creates or upgrades the database tables. Safe to run repeatedly.
// Add --demo (or set SEED_DEMO=true) to load clearly fictional sample data into an empty database.
import '../server/src/env.js';
import fs from 'node:fs';
import pg from 'pg';
import { databaseConfig } from '../server/src/db-config.js';
import { ensureDefaultWards } from '../server/src/default-wards.js';

const config = databaseConfig();
if (!config) {
  if (process.env.VERCEL) { console.warn('DATABASE_URL is not set: skipping database setup. Add it in Vercel and redeploy.'); process.exit(0); }
  console.error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.'); process.exit(1);
}
const client = new pg.Client({ ...config, connectionTimeoutMillis: 20000 });
async function demo() {
  if ((await client.query('SELECT 1 FROM hospitals LIMIT 1')).rowCount) return console.log('Hospital data already exists: demo data skipped.');
  const one = async (sql, values) => (await client.query(sql + ' RETURNING id', values)).rows[0].id;
  const hospital = await one('INSERT INTO hospitals(name,code) VALUES($1,$2)', ['Demo Teaching Hospital', 'DEMO']);
  const department = await one('INSERT INTO departments(hospital_id,name) VALUES($1,$2)', [hospital, 'Medicine']);
  const ward = await one('INSERT INTO wards(department_id,name,floor,capacity) VALUES($1,$2,$3,$4)', [department, 'Medical Ward A', '1', 4]);
  const room = await one('INSERT INTO rooms(ward_id,room_number) VALUES($1,$2)', [ward, '101']);
  const beds = [];
  for (const n of ['1', '2', '3', '4']) beds.push(await one('INSERT INTO beds(room_id,bed_number) VALUES($1,$2)', [room, n]));
  const clinician = await one('INSERT INTO clinicians(full_name,specialty,license_no) VALUES($1,$2,$3)', ['Dr. Demo Clinician', 'Internal Medicine', 'DEMO-000']);
  const people = [['DEMO-001', 'Sample Patient One', '1980-01-15', 'female', 'Demo: community-acquired pneumonia', 'Paracetamol'], ['DEMO-002', 'Sample Patient Two', '1972-06-30', 'male', 'Demo: type 2 diabetes review', 'Metformin']];
  for (const [i, [no, name, dob, gender, diagnosis, drug]] of people.entries()) {
    const patient = await one('INSERT INTO patients(patient_no,full_name,date_of_birth,gender) VALUES($1,$2,$3,$4)', [no, name, dob, gender]);
    const admission = await one('INSERT INTO admissions(patient_id,ward_id,room_id,bed_id,diagnosis,admitting_clinician_id) VALUES($1,$2,$3,$4,$5,$6)', [patient, ward, room, beds[i], diagnosis, clinician]);
    await client.query("UPDATE beds SET status='occupied' WHERE id=$1", [beds[i]]);
    const order = await one('INSERT INTO medication_orders(admission_id,drug_name,order_details,route,frequency,start_datetime,ordering_clinician_id) VALUES($1,$2,$3,$4,$5,now(),$6)', [admission, drug, 'Fictional demonstration order - not for clinical use', 'oral', 'demo', clinician]);
    await client.query("INSERT INTO medication_schedules(order_id,scheduled_datetime) VALUES($1,now()+interval '2 hours')", [order]);
    await client.query('INSERT INTO nursing_tasks(admission_id,title,category) VALUES($1,$2,$3)', [admission, 'Demo task: record observations', 'monitoring']);
  }
  console.log('Fictional demo data loaded.');
}
try {
  await client.connect();
  await client.query('BEGIN');
  await client.query('SELECT pg_advisory_xact_lock(71923012)');
  await client.query(fs.readFileSync(new URL('../database/schema.sql', import.meta.url), 'utf8'));
  if (process.argv.includes('--demo') || process.env.SEED_DEMO === 'true') await demo();
  if (await ensureDefaultWards(client)) console.log('No wards found: starter wards created.');
  await client.query('COMMIT');
  console.log('Database is ready.');
} catch (e) {
  await client.query('ROLLBACK').catch(() => {});
  console.error(`Database setup failed (${e.code || 'error'}): ${e.message}`);
  process.exitCode = 1;
} finally { await client.end().catch(() => {}); }
