// Loads a clearly fictional ward for presentations. Run on a demonstration database only:
//   node scripts/demo-ward.mjs --yes
// It adds a separate "Demo Safety Hospital" and does not change existing records.
import '../server/src/env.js';
import pg from 'pg';
import { databaseConfig } from '../server/src/db-config.js';
import { raiseScoreAlert } from '../server/src/safety-routes.js';

const config = databaseConfig();
if (!config) { console.error('DATABASE_URL is not set.'); process.exit(1); }
if (!process.argv.includes('--yes')) { console.error('This adds fictional patients to the database in DATABASE_URL. Re-run with --yes to confirm.'); process.exit(1); }
const pool = new pg.Pool(config);
const one = async (sql, values) => (await pool.query(sql + ' RETURNING *', values)).rows[0];
// [rr, spo2, onOxygen, systolic, diastolic, pulse, consciousness, temperature, minutesAgo]
const patients = [
  ['Demo Patient Ahmed', '1958-03-12', 'male', 'Pneumonia', 'Penicillin', [[18, 96, false, 124, 78, 88, 'alert', 37.4, 480], [22, 94, false, 112, 70, 104, 'alert', 38.4, 240], [26, 91, true, 96, 60, 118, 'alert', 39.2, 12]]],
  ['Demo Patient Bibi', '1949-11-02', 'female', 'Urinary tract infection', null, [[18, 97, false, 132, 80, 84, 'alert', 37.2, 300], [22, 95, false, 108, 66, 102, 'alert', 38.3, 25]]],
  ['Demo Patient Khan', '1971-07-21', 'male', 'Day 1 after abdominal surgery', null, [[16, 98, false, 118, 74, 76, 'alert', 36.8, 420], [17, 97, false, 116, 72, 80, 'alert', 36.9, 60]]],
  ['Demo Patient Gul', '1990-01-30', 'female', 'Asthma, improving', 'Aspirin', [[24, 93, false, 120, 76, 112, 'alert', 37.0, 600], [20, 96, false, 118, 74, 92, 'alert', 36.9, 400]]],
  ['Demo Patient Rehman', '1965-05-09', 'male', 'Type 2 diabetes review', null, [[16, 98, false, 128, 82, 72, 'alert', 36.7, 90]]],
  ['Demo Patient Sana', '1983-09-17', 'female', 'Observation after a fall', null, []]
];
try {
  if ((await pool.query("SELECT 1 FROM hospitals WHERE code='SAFETYDEMO'")).rowCount) { console.log('Demo safety ward already exists.'); }
  else {
    const h = await one('INSERT INTO hospitals(name,code) VALUES($1,$2)', ['Demo Safety Hospital (fictional)', 'SAFETYDEMO']);
    const d = await one('INSERT INTO departments(hospital_id,name) VALUES($1,$2)', [h.id, 'Medicine']);
    const w = await one('INSERT INTO wards(department_id,name,capacity) VALUES($1,$2,$3)', [d.id, 'Demo Ward', patients.length]);
    const room = await one('INSERT INTO rooms(ward_id,room_number) VALUES($1,$2)', [w.id, '1']);
    for (const [i, [name, dob, gender, diagnosis, allergy, sets]] of patients.entries()) {
      const bed = await one("INSERT INTO beds(room_id,bed_number,status) VALUES($1,$2,'occupied')", [room.id, String(i + 1)]);
      const p = await one('INSERT INTO patients(patient_no,full_name,date_of_birth,gender) VALUES($1,$2,$3,$4)', [`SAFE-00${i + 1}`, name, dob, gender]);
      const a = await one('INSERT INTO admissions(patient_id,ward_id,room_id,bed_id,diagnosis,clinical_history) VALUES($1,$2,$3,$4,$5,$6)', [p.id, w.id, room.id, bed.id, diagnosis, 'Fictional history for demonstration only']);
      if (allergy) await pool.query('INSERT INTO allergies(patient_id,allergen,reaction) VALUES($1,$2,$3)', [p.id, allergy, 'rash (fictional)']);
      const order = await one('INSERT INTO medication_orders(admission_id,drug_name,order_details,route,frequency,start_datetime) VALUES($1,$2,$3,$4,$5,now())', [a.id, 'Paracetamol', 'Fictional demonstration order - not for clinical use', 'oral', 'demo']);
      await pool.query('INSERT INTO medication_schedules(order_id,scheduled_datetime) VALUES($1,now()+interval \'2 hours\')', [order.id]);
      await pool.query("INSERT INTO nursing_tasks(admission_id,title,category,due_datetime) VALUES($1,$2,'monitoring',now()+($3||' hours')::interval)", [a.id, 'Record observations', i === 1 ? '-1' : '3']);
      let last;
      for (const [rr, spo2, o2, sys, dia, hr, avpu, temp, mins] of sets) last = await one("INSERT INTO vital_signs(admission_id,respiratory_rate,spo2,on_oxygen,systolic_bp,diastolic_bp,heart_rate,consciousness,temperature,recorded_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,now()-($10||' minutes')::interval)", [a.id, rr, spo2, o2, sys, dia, hr, avpu, temp, String(mins)]);
      if (last) await raiseScoreAlert(pool, last);
    }
    console.log('Fictional demo safety ward loaded.');
  }
} catch (e) { console.error(`Demo ward failed: ${e.message}`); process.exitCode = 1; }
finally { await pool.end(); }
