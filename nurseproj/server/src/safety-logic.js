// Pure rules used by the ward safety board. No database access here, so each rule is unit tested.
import { news2, LABELS } from './news2.js';

export const FAMILY_REASONS = {
  breathing: 'Breathing looks difficult',
  consciousness: 'Confused, very sleepy or not waking',
  pain: 'New or worse pain',
  bleeding: 'Bleeding',
  fever: 'Very hot, shivering or sweating',
  other: 'Something is not right'
};

export function ageFrom(dateOfBirth, now = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateOfBirth || '');
  if (!m) return null;
  const [y, mo, d] = m.slice(1).map(Number);
  const before = now.getUTCMonth() + 1 < mo || (now.getUTCMonth() + 1 === mo && now.getUTCDate() < d);
  return now.getUTCFullYear() - y - (before ? 1 : 0);
}

export const minutesSince = (when, now = new Date()) => Math.max(0, Math.floor((now - new Date(when)) / 60000));
export function ago(minutes) {
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
  return `${Math.floor(minutes / 1440)} d ${Math.floor((minutes % 1440) / 60)} h`;
}

export function escalationTimes(env = process.env) {
  const charge = Number(env.ESCALATE_CHARGE_MINUTES) > 0 ? Number(env.ESCALATE_CHARGE_MINUTES) : 5;
  const doctor = Number(env.ESCALATE_DOCTOR_MINUTES) > charge ? Number(env.ESCALATE_DOCTOR_MINUTES) : charge * 2;
  return { charge, doctor };
}
// Who should be answering now. Calculated from timestamps, so it is correct even
// when no server process was running in between (serverless hosting).
export function escalation(alert, now = new Date(), times = escalationTimes()) {
  const waited = minutesSince(alert.created_at, alert.acknowledged_at ? new Date(alert.acknowledged_at) : now);
  const level = waited >= times.doctor ? 3 : waited >= times.charge ? 2 : 1;
  const owner = ['Bedside nurse', 'Charge nurse', 'Doctor on call'][level - 1];
  const nextInMinutes = alert.acknowledged_at || level === 3 ? null : (level === 1 ? times.charge : times.doctor) - waited;
  return { level, owner, waitedMinutes: waited, nextInMinutes };
}

const WEIGHT = { high: 6, medium: 4, 'low-medium': 3, incomplete: 2, low: 1, 'not-applicable': 2 };

export function assessPatient(p, now = new Date()) {
  const ageYears = ageFrom(p.date_of_birth, now);
  const vitals = p.vitals || []; // newest first
  const options = { spo2Scale: p.spo2_scale || 1, ageYears };
  const latest = vitals[0] || null;
  const current = news2(latest, options);
  const history = vitals.map(v => ({ at: v.recorded_at, total: news2(v, options).total })).reverse();
  const previous = vitals[1] ? news2(vitals[1], options).total : null;
  const sinceObs = latest ? minutesSince(latest.recorded_at, now) : null;
  const obsOverdue = current.applicable && (!latest || sinceObs > current.intervalMinutes);
  const alerts = (p.alerts || []).map(a => ({ ...a, escalation: escalation(a, now) }));
  const waiting = alerts.filter(a => a.status === 'open');
  const flags = [];
  if (!latest) flags.push('No observations recorded');
  else if (obsOverdue) flags.push(`Observations overdue (last ${ago(sinceObs)} ago)`);
  if (latest && current.applicable && current.missing.length) flags.push(`Missing: ${current.missing.map(k => LABELS[k].toLowerCase()).join(', ')}`);
  if (p.overdue_tasks) flags.push(`${p.overdue_tasks} overdue task${p.overdue_tasks > 1 ? 's' : ''}`);
  if (p.overdue_meds) flags.push(`${p.overdue_meds} medication${p.overdue_meds > 1 ? 's' : ''} past due`);
  const rank = (waiting.length ? 100 + Math.max(...waiting.map(a => a.escalation.level)) * 10 : 0)
    + ({ high: 60, medium: 50, 'low-medium': 40, incomplete: 30, 'not-applicable': 15, low: 10 })[current.risk]
    + (current.total || 0) + (obsOverdue ? 5 : 0);
  const workload = WEIGHT[current.risk] + (alerts.length ? 2 : 0) + Math.min(3, (p.overdue_tasks || 0) * 0.5 + (p.overdue_meds || 0) * 0.5);
  const trend = previous === null || current.total === null ? null : current.total - previous;
  return { ...p, vitals: undefined, latest, ageYears, news2: current, history, trend, sinceObsMinutes: sinceObs, obsOverdue, alerts, flags, rank, workload };
}

export const rankWard = (patients, now = new Date()) => patients.map(p => assessPatient(p, now)).sort((a, b) => b.rank - a.rank);

// Balance workload, not head count: heaviest patient first, to the least loaded nurse.
export function suggestAssignments(assessed, nurses) {
  const plan = nurses.map(n => ({ ...n, load: 0, patients: [] }));
  if (!plan.length) return plan;
  for (const p of [...assessed].sort((a, b) => b.workload - a.workload)) {
    const target = plan.reduce((a, b) => (b.load < a.load || (b.load === a.load && b.patients.length < a.patients.length) ? b : a));
    target.load += p.workload;
    target.patients.push({ admissionId: p.admission_id, patient: p.full_name, bed: p.bed_number, risk: p.news2.risk, workload: p.workload });
  }
  return plan;
}

const list = (rows, fn, none) => (rows?.length ? rows.map(fn).join('; ') : none);
const VITAL_TEXT = [
  ['respiratory_rate', v => `RR ${Number(v)}/min`], ['spo2', v => `SpO2 ${Number(v)}%`],
  ['on_oxygen', v => (v ? 'on oxygen' : 'on room air')],
  ['systolic_bp', (v, r) => `BP ${Number(v)}/${r.diastolic_bp == null ? '?' : Number(r.diastolic_bp)}`],
  ['heart_rate', v => `pulse ${Number(v)}/min`],
  ['consciousness', v => (v === 'alert' ? 'alert' : v.replace('_', ' '))],
  ['temperature', v => `temp ${Number(v)} C`], ['pain_score', v => `pain ${Number(v)}/10`], ['blood_glucose', v => `glucose ${Number(v)}`]
];
export const vitalsText = r => VITAL_TEXT.filter(([k]) => r[k] !== null && r[k] !== undefined).map(([k, f]) => f(r[k], r)).join(', ');

// Builds a draft from recorded data only. It never invents findings; the nurse must review and edit it.
export function draftSbar(patient, record, now = new Date()) {
  const a = assessPatient(patient, now);
  const n = a.news2;
  const who = [a.full_name, `(${a.patient_no})`, a.ageYears !== null ? `${a.ageYears} years` : 'age not recorded', a.gender || null].filter(Boolean).join(', ').replace(', (', ' (');
  const where = a.bed_number ? `${a.ward_name}, room ${a.room_number}, bed ${a.bed_number}` : a.ward_name;
  const scoreText = !n.applicable ? 'NEWS2 not applicable (under 16)' : !a.latest ? 'no observations recorded'
    : `NEWS2 ${n.total}${n.complete ? '' : ' (incomplete set)'}, ${n.risk} risk, observed ${ago(a.sinceObsMinutes)} before this draft`;
  const concerns = a.alerts.map(x => `${x.source === 'family' ? 'Family concern' : 'Early warning alert'}: ${x.note} (${x.status}, raised ${ago(minutesSince(x.created_at, now))} ago)`);
  const situation = [`${who}. ${where}.`, `Admitted for: ${a.diagnosis || 'diagnosis not recorded'}.`, `${scoreText}.`, ...concerns].join('\n');
  const background = [
    `Clinical history: ${a.clinical_history || 'not recorded'}.`,
    `Allergies: ${list(record.allergies, x => `${x.allergen}${x.reaction ? ` (${x.reaction})` : ''}`, 'none recorded - confirm with patient')}.`,
    `Active medications: ${list(record.medications, x => [x.drug_name, x.route, x.frequency].filter(Boolean).join(' '), 'none recorded')}.`,
    `Care plans: ${list(record.carePlans, x => x.problem, 'none recorded')}.`
  ].join('\n');
  const direction = a.trend === null ? '' : a.trend > 0 ? ` Score has risen by ${a.trend} since the previous set.` : a.trend < 0 ? ` Score has fallen by ${-a.trend} since the previous set.` : ' Score unchanged since the previous set.';
  const assessment = [
    a.latest ? `Latest observations: ${vitalsText(a.latest) || 'none'}.${direction}` : 'No observations recorded.',
    record.fluids?.entries ? `Fluids, last 24 h: intake ${record.fluids.intake} mL, output ${record.fluids.output} mL.` : 'Fluids, last 24 h: nothing recorded.',
    record.note ? `Latest nursing note: ${record.note}` : 'No nursing note recorded.'
  ].join('\n');
  const todo = [];
  for (const x of a.alerts) todo.push(x.status === 'open' ? `Answer the unacknowledged ${x.source === 'family' ? 'family concern' : 'alert'} now.` : `Follow up the ${x.source === 'family' ? 'family concern' : 'alert'} and record the outcome.`);
  if (a.alerts.some(x => x.source === 'family')) todo.push('Assess the patient in person: a low score does not rule out deterioration.');
  if (a.obsOverdue) todo.push('Observations are overdue: record a full set now.');
  if (n.applicable) todo.push(n.response);
  for (const t of record.tasks || []) todo.push(`Task ${t.overdue ? 'OVERDUE' : 'pending'}: ${t.title}.`);
  for (const m of record.due || []) todo.push(`Medication ${m.overdue ? 'PAST DUE' : 'due within 12 h'}: ${m.drug_name}.`);
  const gaps = [...a.flags];
  if (!record.allergies?.length) gaps.push('Allergy status not recorded');
  if (!a.diagnosis) gaps.push('Diagnosis not recorded');
  if (!a.ageYears && a.ageYears !== 0) gaps.push('Date of birth not recorded');
  return { situation, background, assessment, recommendation: todo.map(t => `- ${t}`).join('\n') || 'No outstanding actions recorded.', gaps, news2: n };
}
