import test from 'node:test';
import assert from 'node:assert/strict';
import { possibleAllergyMatches, normalizeDrugTerm } from '../server/src/allergy-screen.js';

test('normalizes case, spacing and punctuation in drug/allergen terms', () => {
  assert.equal(normalizeDrugTerm('Co-Amoxiclav'), 'coamoxiclav');
});

test('returns conservative possible matches for same or contained text names', () => {
  const allergies = [
    { allergen: 'Penicillin', severity: 'severe' },
    { allergen: 'Latex', severity: 'moderate' },
    { allergen: 'Peanuts', severity: 'mild' }
  ];
  assert.deepEqual(possibleAllergyMatches('penicillin', allergies).map(x => x.allergen), ['Penicillin']);
  assert.deepEqual(possibleAllergyMatches('Penicillin V tablets', allergies).map(x => x.allergen), ['Penicillin']);
  assert.deepEqual(possibleAllergyMatches('Paracetamol', allergies), []);
});

test('does not claim a negative result is clinical clearance', () => {
  // Cross-reactivity and ingredient equivalence are intentionally outside this matcher.
  assert.deepEqual(possibleAllergyMatches('amoxicillin', [{ allergen: 'penicillin' }]), []);
});
