import test from 'node:test';
import assert from 'node:assert/strict';
import { news2 } from '../server/src/news2.js';
import { escalation, rankWard, suggestAssignments, draftSbar, ageFrom } from '../server/src/safety-logic.js';

const normal = { respiratory_rate: 16, spo2: 98, on_oxygen: false, systolic_bp: 120, heart_rate: 70, consciousness: 'alert', temperature: 37 };
const part = (key, field, value, extra = {}, opts) => news2({ ...normal, ...extra, [field]: value }, opts).parts[key];
const table = (key, field, rows) => rows.forEach(([v, s]) => assert.equal(part(key, field, v), s, `${field}=${v}`));

test('NEWS2 band edges', () => {
  table('respiratoryRate', 'respiratory_rate', [[8, 3], [9, 1], [11, 1], [12, 0], [20, 0], [21, 2], [24, 2], [25, 3]]);
  table('spo2', 'spo2', [[91, 3], [92, 2], [93, 2], [94, 1], [95, 1], [96, 0]]);
  table('systolicBp', 'systolic_bp', [[90, 3], [91, 2], [100, 2], [101, 1], [110, 1], [111, 0], [219, 0], [220, 3]]);
  table('heartRate', 'heart_rate', [[40, 3], [41, 1], [50, 1], [51, 0], [90, 0], [91, 1], [110, 1], [111, 2], [130, 2], [131, 3]]);
  table('temperature', 'temperature', [[35.0, 3], [35.1, 1], [36.0, 1], [36.1, 0], [38.0, 0], [38.1, 1], [39.0, 1], [39.1, 2]]);
  for (const c of ['new_confusion', 'voice', 'pain', 'unresponsive']) assert.equal(part('consciousness', 'consciousness', c), 3);
  assert.equal(part('onOxygen', 'on_oxygen', true), 2);
});
test('NEWS2 oxygen saturation scale 2', () => {
  const s = (spo2, o2) => news2({ ...normal, spo2, on_oxygen: o2 }, { spo2Scale: 2 }).parts.spo2;
  for (const [v, o2, expected] of [[83, true, 3], [84, true, 2], [85, true, 2], [86, true, 1], [87, true, 1], [88, true, 0], [92, true, 0], [93, false, 0], [97, false, 0], [93, true, 1], [94, true, 1], [95, true, 2], [96, true, 2], [97, true, 3]]) assert.equal(s(v, o2), expected, `${v} ${o2}`);
});
test('NEWS2 risk levels', () => {
  assert.equal(news2(normal).risk, 'low');
  assert.equal(news2({ ...normal, respiratory_rate: 25 }).risk, 'low-medium');
  assert.equal(news2({ ...normal, respiratory_rate: 22, heart_rate: 115, temperature: 38.5 }).risk, 'medium');
  assert.equal(news2({ ...normal, respiratory_rate: 25, heart_rate: 131, temperature: 38.5 }).risk, 'high');
});
test('missing measurements never look safe', () => {
  const r = news2({ heart_rate: '72' });
  assert.equal(r.risk, 'incomplete');
  assert.equal(r.complete, false);
  assert.equal(news2({}).risk, 'incomplete');
  assert.equal(news2({ respiratory_rate: 30, systolic_bp: 80, consciousness: 'pain' }).risk, 'high');
  assert.equal(news2(normal, { ageYears: 10 }).applicable, false);
});
test('escalation moves up with waiting time and stops on acknowledgement', () => {
  const now = new Date('2026-01-01T10:00:00Z');
  const at = m => new Date(now - m * 60000);
  const times = { charge: 5, doctor: 10 };
  assert.equal(escalation({ created_at: at(1) }, now, times).level, 1);
  assert.equal(escalation({ created_at: at(5) }, now, times).level, 2);
  assert.equal(escalation({ created_at: at(11) }, now, times).level, 3);
  assert.equal(escalation({ created_at: at(60), acknowledged_at: at(58) }, now, times).level, 1);
});
test('ward ranking, workload sharing and handover draft', () => {
  const base = { date_of_birth: '1960-01-01', ward_name: 'W', alerts: [], overdue_tasks: 0, overdue_meds: 0 };
  const sick = { ...base, admission_id: 'a', full_name: 'Sick', vitals: [{ ...normal, respiratory_rate: 28, heart_rate: 135, spo2: 90, recorded_at: new Date() }] };
  const well = { ...base, admission_id: 'b', full_name: 'Well', vitals: [{ ...normal, recorded_at: new Date() }] };
  const family = { ...well, admission_id: 'c', full_name: 'Worried', alerts: [{ source: 'family', status: 'open', note: 'Breathing looks difficult', created_at: new Date() }] };
  const ranked = rankWard([well, sick, family]);
  assert.deepEqual(ranked.map(p => p.full_name), ['Worried', 'Sick', 'Well']);
  const plan = suggestAssignments(ranked, [{ name: 'A' }, { name: 'B' }]);
  assert.equal(plan.reduce((n, x) => n + x.patients.length, 0), 3);
  const draft = draftSbar(family, { allergies: [], medications: [], carePlans: [], tasks: [], due: [] });
  assert.match(draft.situation, /Family concern: Breathing/);
  assert.match(draft.background, /none recorded - confirm with patient/);
  assert.ok(draft.gaps.includes('Allergy status not recorded'));
  assert.equal(ageFrom('2000-06-15', new Date('2026-06-14T00:00:00Z')), 25);
});
