// A new installation has no wards, which would leave the sign-up ward list empty.
// When (and only when) no ward exists at all, create a starter hospital that an
// administrator can extend. Set DEFAULT_WARDS=off to skip.
export const DEFAULT_WARDS = {
  Medicine: ['Medical Ward', 'Cardiac Care Ward'],
  Surgery: ['Surgical Ward', 'Orthopaedic Ward'],
  'Critical Care': ['Intensive Care Unit', 'Emergency Department'],
  'Mother and Child': ['Maternity Ward', 'Paediatric Ward']
};

export async function ensureDefaultWards(client, env = process.env) {
  if (env.DEFAULT_WARDS === 'off') return false;
  if ((await client.query('SELECT 1 FROM wards LIMIT 1')).rowCount) return false;
  // This release serves one hospital: reuse the existing one if an administrator already made it.
  let hospital = (await client.query('SELECT id FROM hospitals WHERE is_active=true ORDER BY created_at LIMIT 1')).rows[0]?.id;
  if (!hospital) hospital = (await client.query("INSERT INTO hospitals(name,code) VALUES($1,'MAIN') RETURNING id", [env.HOSPITAL_NAME || 'NurseCare General Hospital'])).rows[0].id;
  for (const [department, wards] of Object.entries(DEFAULT_WARDS)) {
    let d = (await client.query('SELECT id FROM departments WHERE hospital_id=$1 AND name=$2 AND is_active=true LIMIT 1', [hospital, department])).rows[0]?.id;
    if (!d) d = (await client.query('INSERT INTO departments(hospital_id,name) VALUES($1,$2) RETURNING id', [hospital, department])).rows[0].id;
    for (const name of wards) {
      const w = (await client.query('INSERT INTO wards(department_id,name,capacity) VALUES($1,$2,6) RETURNING id', [d, name])).rows[0].id;
      const room = (await client.query("INSERT INTO rooms(ward_id,room_number) VALUES($1,'1') RETURNING id", [w])).rows[0].id;
      await client.query("INSERT INTO beds(room_id,bed_number) SELECT $1,g::text FROM generate_series(1,6) g", [room]);
    }
  }
  return true;
}
