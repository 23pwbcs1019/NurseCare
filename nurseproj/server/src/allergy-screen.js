// Preliminary conservative string matching only. This is not a clinical knowledge base.
export const normalizeDrugTerm = value => String(value || '')
  .toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]/g, '');

export function possibleAllergyMatches(drugName, allergies = []) {
  const drug = normalizeDrugTerm(drugName);
  if (drug.length < 4) return [];
  return allergies.filter(allergy => {
    const allergen = normalizeDrugTerm(allergy.allergen);
    return allergen.length >= 4 && (drug === allergen || drug.includes(allergen) || allergen.includes(drug));
  });
}
