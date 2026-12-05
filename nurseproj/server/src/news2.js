// National Early Warning Score 2 (NEWS2), (c) Royal College of Physicians 2017.
// For adults aged 16 or over. Not for use in children or pregnancy. It supports,
// and never replaces, clinical judgement.

const num = v => (v === null || v === undefined || v === '' || Number.isNaN(Number(v)) ? null : Number(v));
const band = (value, bands) => bands.find(([max]) => value <= max)[1];

const score = {
  respiratoryRate: v => band(Math.round(v), [[8, 3], [11, 1], [20, 0], [24, 2], [Infinity, 3]]),
  systolicBp: v => band(Math.round(v), [[90, 3], [100, 2], [110, 1], [219, 0], [Infinity, 3]]),
  heartRate: v => band(Math.round(v), [[40, 3], [50, 1], [90, 0], [110, 1], [130, 2], [Infinity, 3]]),
  temperature: v => band(Math.round(v * 10) / 10, [[35.0, 3], [36.0, 1], [38.0, 0], [39.0, 1], [Infinity, 2]]),
  spo2Scale1: v => band(Math.round(v), [[91, 3], [93, 2], [95, 1], [Infinity, 0]]),
  spo2Scale2: (v, onOxygen) => {
    const s = Math.round(v);
    if (s <= 83) return 3;
    if (s <= 85) return 2;
    if (s <= 87) return 1;
    if (s <= 92 || !onOxygen) return 0;
    if (s <= 94) return 1;
    if (s <= 96) return 2;
    return 3;
  }
};

export const LABELS = {
  respiratoryRate: 'Respiratory rate', spo2: 'Oxygen saturation', onOxygen: 'Air or oxygen',
  systolicBp: 'Systolic blood pressure', heartRate: 'Pulse', consciousness: 'Consciousness', temperature: 'Temperature'
};

// How soon observations are due again. Where NEWS2 gives a range (4-6 hours) the
// shorter time is used; "continuous monitoring" is treated as a 30 minute check.
const RISK = {
  low0: { risk: 'low', intervalMinutes: 720, response: 'Continue routine observations (at least every 12 hours).' },
  low: { risk: 'low', intervalMinutes: 240, response: 'Registered nurse to assess. Observations at least every 4 to 6 hours.' },
  single3: { risk: 'low-medium', intervalMinutes: 60, response: 'One measurement scores 3: urgent ward-based review by a doctor. Observations at least hourly.' },
  medium: { risk: 'medium', intervalMinutes: 60, response: 'Urgent review by a clinician skilled in acute illness. Observations at least hourly.' },
  high: { risk: 'high', intervalMinutes: 30, response: 'Emergency assessment by a critical care capable team. Continuous monitoring.' }
};

export function news2(vitals, { spo2Scale = 1, ageYears = null } = {}) {
  if (ageYears !== null && ageYears < 16) {
    return { applicable: false, complete: false, total: null, risk: 'not-applicable', parts: {}, missing: [], intervalMinutes: null,
      response: 'NEWS2 is not used under 16 years. Use the hospital paediatric chart.' };
  }
  const v = vitals || {};
  const onOxygen = typeof v.on_oxygen === 'boolean' ? v.on_oxygen : null;
  const raw = { respiratoryRate: num(v.respiratory_rate), spo2: num(v.spo2), systolicBp: num(v.systolic_bp), heartRate: num(v.heart_rate), temperature: num(v.temperature) };
  const parts = {};
  if (raw.respiratoryRate !== null) parts.respiratoryRate = score.respiratoryRate(raw.respiratoryRate);
  if (raw.spo2 !== null) {
    if (Number(spo2Scale) !== 2) parts.spo2 = score.spo2Scale1(raw.spo2);
    else if (onOxygen !== null || raw.spo2 <= 92) parts.spo2 = score.spo2Scale2(raw.spo2, onOxygen);
  }
  if (onOxygen !== null) parts.onOxygen = onOxygen ? 2 : 0;
  if (raw.systolicBp !== null) parts.systolicBp = score.systolicBp(raw.systolicBp);
  if (raw.heartRate !== null) parts.heartRate = score.heartRate(raw.heartRate);
  if (v.consciousness) parts.consciousness = v.consciousness === 'alert' ? 0 : 3;
  if (raw.temperature !== null) parts.temperature = score.temperature(raw.temperature);

  const missing = Object.keys(LABELS).filter(k => parts[k] === undefined);
  const values = Object.values(parts);
  const total = values.reduce((a, b) => a + b, 0);
  const complete = missing.length === 0;
  let level = total >= 7 ? RISK.high : total >= 5 ? RISK.medium : values.includes(3) ? RISK.single3 : total >= 1 ? RISK.low : RISK.low0;
  // A partial set can prove that a patient is at risk, but can never prove that they are safe.
  if (!complete && level.risk === 'low') {
    level = { risk: 'incomplete', intervalMinutes: 60, response: 'Observation set is incomplete: record the missing measurements now.' };
  }
  return { applicable: true, complete, total, parts, missing, ...level };
}
