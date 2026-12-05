import crypto from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { news2 } from './news2.js';
import { FAMILY_REASONS, ageFrom, rankWard, draftSbar, suggestAssignments, escalationTimes } from './safety-logic.js';

const sha = v => crypto.createHash('sha256').update(v).digest('hex');
const uuid = z.string().uuid();
const WIDE = ['nurse_admin', 'clinical_reviewer'];
const CARE = ['nurse_admin', 'charge_nurse', 'staff_nurse'];
const ACCESS = `($1::boolean OR a.assigned_nurse_id=$2 OR a.ward_id IN (SELECT ward_id FROM nurse_ward_assignments WHERE nurse_id=$2 AND start_date<=CURRENT_DATE AND (end_date IS NULL OR end_date>=CURRENT_DATE)))`;

// One unresolved alert per patient and source. A new report after someone has
// acknowledged closes the old row (keeping the response-time history) and opens a new one.
async function raiseAlert(pool, { admissionId, source, reasons, note, reopen }) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    await c.query('SELECT pg_advisory_xact_lock(hashtext($1))', [admissionId + source]);
    const found = (await c.query("SELECT * FROM safety_alerts WHERE admission_id=$1 AND source=$2 AND status<>'resolved'", [admissionId, source])).rows[0];
    if (!found) {
      await c.query('INSERT INTO safety_alerts(admission_id,source,reasons,note) VALUES($1,$2,$3,$4)', [admissionId, source, reasons, note]);
    } else if (found.status === 'acknowledged' && reopen(found)) {
      await c.query("UPDATE safety_alerts SET status='resolved',resolved_at=now(),outcome='Replaced by a newer alert' WHERE id=$1", [found.id]);
      await c.query('INSERT INTO safety_alerts(admission_id,source,reasons,note) VALUES($1,$2,$3,$4)', [admissionId, source, reasons, note]);
    } else {
      // Still waiting for an answer: keep the original time so escalation is never reset.
      const merged = source === 'family' ? [...new Set([...found.reasons, ...reasons])] : reasons;
      const fullNote = source === 'family' && !found.note.includes(note) ? `${found.note} | Then: ${note}`.slice(-1500) : note;
      await c.query('UPDATE safety_alerts SET reasons=$1,note=$2 WHERE id=$3', [merged, fullNote, found.id]);
    }
    await c.query('COMMIT');
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
}

export async function raiseScoreAlert(pool, vitalsRow) {
  const r = (await pool.query('SELECT a.spo2_scale,p.date_of_birth FROM admissions a JOIN patients p ON p.id=a.patient_id WHERE a.id=$1', [vitalsRow.admission_id])).rows[0];
  const result = news2(vitalsRow, { spo2Scale: r.spo2_scale, ageYears: ageFrom(r.date_of_birth) });
  if (['low-medium', 'medium', 'high'].includes(result.risk)) {
    await raiseAlert(pool, {
      admissionId: vitalsRow.admission_id, source: 'score', reasons: [`news2:${result.total}`],
      note: `NEWS2 ${result.total}${result.complete ? '' : ' (incomplete set)'}, ${result.risk} risk. ${result.response}`,
      reopen: old => result.total > Number(String(old.reasons[0] || '').split(':')[1] || 0)
    });
  }
  return result;
}

// Family routes need no login. The bed link is a long random secret and reveals no medical records.
export function registerFamilyRoutes(app, { pool, wrap }) {
  app.use('/api/public/family', rateLimit({ windowMs: 10 * 60 * 1000, limit: 120, standardHeaders: true, legacyHeaders: false, keyGenerator: req => sha(String(req.body?.token || req.ip)) }));
  async function findLink(token) {
    const r = await pool.query(`SELECT f.admission_id,w.name ward_name,rm.room_number,b.bed_number FROM family_links f
      JOIN admissions a ON a.id=f.admission_id AND a.status='admitted' LEFT JOIN wards w ON w.id=a.ward_id
      LEFT JOIN rooms rm ON rm.id=a.room_id LEFT JOIN beds b ON b.id=a.bed_id
      WHERE f.token_hash=$1 AND f.revoked_at IS NULL`, [sha(token)]);
    if (!r.rowCount) throw Object.assign(new Error('This bed link is no longer active. Please speak to a nurse directly.'), { status: 404 });
    return r.rows[0];
  }
  const tokenSchema = z.string().min(20).max(100);
  app.post('/api/public/family/status', wrap(async (req, res) => {
    const link = await findLink(tokenSchema.parse(req.body?.token));
    const a = (await pool.query("SELECT status,created_at,acknowledged_at FROM safety_alerts WHERE admission_id=$1 AND source='family' ORDER BY created_at DESC LIMIT 1", [link.admission_id])).rows[0];
    res.json({ ward: link.ward_name, room: link.room_number, bed: link.bed_number, message: a ? { status: a.status, sentAt: a.created_at, seenAt: a.acknowledged_at } : null });
  }));
  app.post('/api/public/family/concern', wrap(async (req, res) => {
    const d = z.object({ token: tokenSchema, reasons: z.array(z.enum(Object.keys(FAMILY_REASONS))).min(1).max(6), note: z.string().trim().max(300).optional() }).parse(req.body);
    const link = await findLink(d.token);
    const reasons = [...new Set(d.reasons)];
    const note = `${reasons.map(r => FAMILY_REASONS[r]).join(', ')}${d.note ? `. Family wrote: "${d.note}"` : ''}`;
    await raiseAlert(pool, { admissionId: link.admission_id, source: 'family', reasons, note, reopen: () => true });
    res.status(201).json({ ok: true });
  }));
}

export function registerSafetyRoutes(app, { pool, wrap, allow, audit, nurseIdFor, assertAdmissionAccess }) {
  const scope = async req => [WIDE.includes(req.user.role), await nurseIdFor(req.user.sub)];

  async function wardPatients(req, admissionId = null) {
    const r = await pool.query(`SELECT a.id admission_id,a.diagnosis,a.clinical_history,a.spo2_scale,a.admission_datetime,a.ward_id,
        p.patient_no,p.full_name,p.date_of_birth,p.gender,w.name ward_name,rm.room_number,b.bed_number,
        (SELECT coalesce(json_agg(v),'[]') FROM (SELECT * FROM vital_signs WHERE admission_id=a.id ORDER BY recorded_at DESC LIMIT 8) v) vitals,
        (SELECT coalesce(json_agg(s ORDER BY s.created_at),'[]') FROM safety_alerts s WHERE s.admission_id=a.id AND s.status<>'resolved') alerts,
        (SELECT count(*)::int FROM nursing_tasks t WHERE t.admission_id=a.id AND t.status IN ('pending','in_progress') AND t.due_datetime<now()) overdue_tasks,
        (SELECT count(*)::int FROM medication_schedules ms JOIN medication_orders mo ON mo.id=ms.order_id WHERE mo.admission_id=a.id AND mo.status='active' AND ms.scheduled_datetime<now()-interval '30 minutes' AND NOT EXISTS (SELECT 1 FROM medication_administrations ma WHERE ma.schedule_id=ms.id)) overdue_meds
      FROM admissions a JOIN patients p ON p.id=a.patient_id LEFT JOIN wards w ON w.id=a.ward_id
      LEFT JOIN rooms rm ON rm.id=a.room_id LEFT JOIN beds b ON b.id=a.bed_id
      WHERE a.status='admitted' AND ${ACCESS} AND ($3::uuid IS NULL OR a.id=$3) LIMIT 200`, [...await scope(req), admissionId]);
    return r.rows;
  }

  app.get('/api/safety/board', wrap(async (req, res) => {
    res.json({ generatedAt: new Date(), escalationMinutes: escalationTimes(), patients: rankWard(await wardPatients(req)) });
  }));

  app.get('/api/safety/admissions/:id/handover-draft', wrap(async (req, res) => {
    const id = uuid.parse(req.params.id);
    await assertAdmissionAccess(req, id);
    const patient = (await wardPatients(req, id))[0];
    if (!patient) return res.status(404).json({ error: 'Active admission not found' });
    const q = (sql) => pool.query(sql, [id]).then(r => r.rows);
    const [allergies, medications, carePlans, tasks, due, fluids, note] = await Promise.all([
      q("SELECT al.allergen,al.reaction FROM allergies al JOIN admissions a ON a.patient_id=al.patient_id WHERE a.id=$1 AND al.status='active' ORDER BY al.allergen"),
      q("SELECT drug_name,route,frequency FROM medication_orders WHERE admission_id=$1 AND status='active' ORDER BY drug_name"),
      q("SELECT problem FROM care_plans WHERE admission_id=$1 AND status='active'"),
      q("SELECT title,(due_datetime<now()) IS TRUE overdue FROM nursing_tasks WHERE admission_id=$1 AND status IN ('pending','in_progress') ORDER BY due_datetime NULLS LAST LIMIT 10"),
      q("SELECT mo.drug_name,ms.scheduled_datetime<now() overdue FROM medication_schedules ms JOIN medication_orders mo ON mo.id=ms.order_id WHERE mo.admission_id=$1 AND mo.status='active' AND ms.scheduled_datetime<now()+interval '12 hours' AND NOT EXISTS (SELECT 1 FROM medication_administrations ma WHERE ma.schedule_id=ms.id) ORDER BY ms.scheduled_datetime LIMIT 10"),
      q("SELECT count(*)::int entries,coalesce(sum(amount_ml) FILTER (WHERE type='intake'),0)::int intake,coalesce(sum(amount_ml) FILTER (WHERE type='output'),0)::int output FROM intake_output_records WHERE admission_id=$1 AND recorded_at>now()-interval '24 hours'"),
      q('SELECT observation FROM nursing_notes WHERE admission_id=$1 ORDER BY created_at DESC LIMIT 1')
    ]);
    await audit(req, 'draft_handover', 'admissions', id);
    res.json(draftSbar(patient, { allergies, medications, carePlans, tasks, due, fluids: fluids[0], note: note[0]?.observation }));
  }));

  async function alertFor(req) {
    const r = await pool.query('SELECT * FROM safety_alerts WHERE id=$1', [uuid.parse(req.params.id)]);
    if (!r.rowCount) throw Object.assign(new Error('Alert not found'), { status: 404 });
    await assertAdmissionAccess(req, r.rows[0].admission_id);
    return r.rows[0];
  }
  app.post('/api/safety/alerts/:id/acknowledge', allow(...CARE, 'clinical_reviewer'), wrap(async (req, res) => {
    const a = await alertFor(req);
    const r = await pool.query("UPDATE safety_alerts SET status='acknowledged',acknowledged_at=now(),acknowledged_by=$1 WHERE id=$2 AND status='open' RETURNING id", [req.user.sub, a.id]);
    if (!r.rowCount) return res.status(409).json({ error: 'Someone has already answered this alert' });
    await audit(req, 'acknowledge', 'safety_alerts', a.id);
    res.json({ ok: true });
  }));
  app.post('/api/safety/alerts/:id/resolve', allow(...CARE, 'clinical_reviewer'), wrap(async (req, res) => {
    const d = z.object({ outcome: z.string().trim().min(3, 'Describe what was done').max(500) }).parse(req.body);
    const a = await alertFor(req);
    const r = await pool.query("UPDATE safety_alerts SET status='resolved',resolved_at=now(),resolved_by=$1,outcome=$2 WHERE id=$3 AND status='acknowledged' RETURNING id", [req.user.sub, d.outcome, a.id]);
    if (!r.rowCount) return res.status(409).json({ error: 'Acknowledge the alert first, or it is already closed' });
    await audit(req, 'resolve', 'safety_alerts', a.id, { outcome: d.outcome });
    res.json({ ok: true });
  }));

  app.post('/api/safety/admissions/:id/family-link', allow(...CARE), wrap(async (req, res) => {
    const id = uuid.parse(req.params.id);
    await assertAdmissionAccess(req, id);
    if (!(await pool.query("SELECT 1 FROM admissions WHERE id=$1 AND status='admitted'", [id])).rowCount) return res.status(404).json({ error: 'Active admission not found' });
    const token = crypto.randomBytes(24).toString('base64url');
    await pool.query('UPDATE family_links SET revoked_at=now() WHERE admission_id=$1 AND revoked_at IS NULL', [id]);
    await pool.query('INSERT INTO family_links(admission_id,token_hash,created_by) VALUES($1,$2,$3)', [id, sha(token), req.user.sub]);
    await audit(req, 'create_family_link', 'admissions', id);
    res.status(201).json({ token });
  }));

  app.patch('/api/safety/admissions/:id/spo2-scale', allow('nurse_admin', 'charge_nurse'), wrap(async (req, res) => {
    const d = z.object({ scale: z.union([z.literal(1), z.literal(2)]), clinicianNote: z.string().trim().min(5, 'Record which clinician directed this and why').max(300) }).parse(req.body);
    const id = uuid.parse(req.params.id);
    await assertAdmissionAccess(req, id);
    await pool.query('UPDATE admissions SET spo2_scale=$1,spo2_scale_note=$2,updated_at=now() WHERE id=$3', [d.scale, d.clinicianNote, id]);
    await audit(req, 'set_spo2_scale', 'admissions', id, d);
    res.json({ ok: true });
  }));

  app.post('/api/safety/assignments', allow('nurse_admin', 'charge_nurse'), wrap(async (req, res) => {
    const d = z.object({ nurses: z.array(z.string().trim().min(1).max(80)).min(1).max(30), wardId: uuid.optional() }).parse(req.body);
    const patients = rankWard(await wardPatients(req)).filter(p => !d.wardId || p.ward_id === d.wardId);
    res.json({ plan: suggestAssignments(patients, d.nurses.map(name => ({ name }))) });
  }));

  app.get('/api/safety/impact', wrap(async (req, res) => {
    const times = escalationTimes();
    const r = await pool.query(`SELECT count(*)::int raised,
        count(*) FILTER (WHERE s.source='family')::int family,
        count(*) FILTER (WHERE s.source='score')::int score,
        count(s.acknowledged_at)::int answered,
        round((percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM s.acknowledged_at-s.created_at)/60))::numeric,1)::float median_minutes,
        count(*) FILTER (WHERE coalesce(s.acknowledged_at,CASE WHEN s.status='open' THEN now() ELSE s.created_at END)-s.created_at >= make_interval(mins=>$3::int))::int escalated
      FROM safety_alerts s JOIN admissions a ON a.id=s.admission_id WHERE s.created_at>now()-interval '7 days' AND ${ACCESS}`, [...await scope(req), Math.round(times.charge)]);
    res.json(r.rows[0]);
  }));
}
