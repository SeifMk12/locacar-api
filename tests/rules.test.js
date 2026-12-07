import { describe, it, expect } from 'vitest';
import { rangesOverlap, computeBillableDays } from '../src/utils/date-range.js';

const d = (day) => new Date(`2026-12-${String(day).padStart(2, '0')}T00:00:00Z`);

describe('Chevauchement des réservations (existante : 10 → 15 déc.)', () => {
  it.each([
    [12, 14, true],   // inclus dans la période
    [14, 18, true],   // chevauche la fin
    [15, 18, false],  // début le jour de fin : accepté
    [16, 20, false],  // après : accepté
  ])('du %i au %i → conflit: %s', (start, end, expected) => {
    expect(rangesOverlap(d(start), d(end), d(10), d(15))).toBe(expected);
  });
});

describe('Calcul des jours facturés', () => {
  it('10 → 15 décembre = 5 jours', () => {
    expect(computeBillableDays(d(10), d(15))).toBe(5);
  });
  it('une durée inférieure à 24 h compte pour 1 jour', () => {
    expect(computeBillableDays(new Date('2026-12-10T08:00:00Z'), new Date('2026-12-10T18:00:00Z'))).toBe(1);
  });
});