import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('backend JavaScript modules pass Node syntax checks', () => {
  for (const file of ['server/src/index.js', 'server/src/security.js', 'server/src/db.js', 'server/src/audit.js', 'server/src/pdf.js', 'server/src/allergy-screen.js']) {
    const result = spawnSync(process.execPath, ['--check', path.join(root, file)], { encoding: 'utf8' });
    assert.equal(result.status, 0, `${file}: ${result.stderr || result.stdout}`);
  }
});

test('critical API route groups are present', () => {
  const source = read('server/src/index.js');
  for (const route of ['/api/health', '/api/auth/register', '/api/public/wards', '/api/auth/staff-registration', '/api/auth/verify-registration', '/api/auth/forgot-password', '/api/auth/reset-password', '/api/auth/logout', '/api/auth/login', '/api/patients', '/api/me/profile', '/api/admin/registration-requests', '/api/wound-care', '/api/intake-output', '/api/clinical-alerts', '/api/clinical-alert-rules', '/api/sbar', '/api/tasks', '/api/vitals', '/api/medications/schedules', '/api/care-plans', '/api/notes', '/api/shifts', '/api/discharges', '/api/discharges/:id/report.pdf', '/api/medications/:scheduleId/safety-check', '/api/notifications', '/api/reports/summary']) {
    assert.ok(source.includes(`'${route}'`), `Missing route ${route}`);
  }
});

test('database schema contains core clinical entities and integrity controls', () => {
  const sql = read('database/schema.sql');
  for (const table of ['users','roles','hospitals','departments','wards','rooms','beds','patients','admissions','allergies','medication_orders','medication_administrations','vital_signs','nursing_notes','note_addenda','sbar_reports','discharge_plans','audit_logs','staff_registration_requests','password_reset_tokens','clinical_alert_rules','clinical_alerts']) {
    assert.match(sql, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}\\b`), `Missing table ${table}`);
  }
  assert.match(sql, /CREATE UNIQUE INDEX IF NOT EXISTS one_active_admission_per_bed/);
  assert.match(sql, /CREATE TRIGGER audit_no_update/);
  assert.match(sql, /CREATE TRIGGER finalized_note_immutable/);
});

test('production configuration requires explicit secrets and CORS', () => {
  const source = read('server/src/index.js');
  assert.match(source, /JWT_SECRET.*32/);
  assert.match(source, /FIELD_ENCRYPTION_KEY/);
  assert.match(source, /BOOTSTRAP_SECRET/);
  assert.match(source, /CORS_ORIGIN/);
});

test('SQL statements use parameter placeholders for user-controlled values in core handlers', () => {
  const source = read('server/src/index.js');
  assert.match(source, /WHERE u\.username=\$1/);
  assert.match(source, /WHERE id=\$1/);
  assert.match(source, /INSERT INTO patients\([\s\S]*?VALUES\(\$1/);
});

test('deployment and backup/restore artifacts are included', () => {
  for (const file of ['render.yaml','vercel.json','docker-compose.yml','scripts/backup.sh','scripts/restore.sh','scripts/backup.ps1','scripts/restore.ps1']) {
    assert.ok(fs.existsSync(path.join(root, file)), `Missing ${file}`);
  }
});
