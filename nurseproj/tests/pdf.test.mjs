import test from 'node:test';
import assert from 'node:assert/strict';
import { makeTextPdf } from '../server/src/pdf.js';

test('discharge PDF is a valid PDF container with readable report sections', () => {
  const pdf = makeTextPdf('NurseCare Pro - Discharge Summary', [
    'Patient: Sample Patient',
    'DISCHARGE CHECKLIST',
    'MEDICATION RECONCILIATION',
    'This is a system-generated report.'
  ]);
  const text = pdf.toString('binary');
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.ok(text.includes('xref'));
  assert.ok(text.includes('Patient: Sample Patient'));
  assert.ok(text.endsWith('%%EOF'));
});

test('PDF generator paginates long discharge reports', () => {
  const pdf = makeTextPdf('Discharge Summary', Array.from({length: 120}, (_, i) => `Clinical item ${i + 1}`));
  const text = pdf.toString('binary');
  assert.ok((text.match(/\/Type \/Page /g) || []).length >= 2);
});
