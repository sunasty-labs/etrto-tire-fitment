import { describe, expect, it } from 'vitest';
import {
  calculateFitmentMetrics,
  classifyFitmentVerdict,
  formatTireCode,
  getEtrtoRimRange,
  parseTireCode
} from '../src/index.js';

describe('parseTireCode & formatTireCode', () => {
  it('parses ISO metric and TRA flotation tire codes and rejects invalid inputs', () => {
    expect(parseTireCode('265/70R17')).toEqual({ w: 265, ar: 70, rim: 17 });
    expect(parseTireCode('LT285/75R18')).toEqual({ w: 285, ar: 75, rim: 18 });
    expect(parseTireCode('35x12.50R17')).toEqual({ w: 318, ar: 69, rim: 17 });
    expect(parseTireCode('31x10.50R15')).toEqual({ w: 267, ar: 76, rim: 15 });
    expect(parseTireCode('50x12.50R17')).toBeNull();
    expect(parseTireCode('999/70R17')).toBeNull();
    expect(parseTireCode('not-a-tire')).toBeNull();

    expect(formatTireCode(318, 69, 17)).toBe('35x12.50R17');
    expect(formatTireCode(265, 70, 17)).toBe('265/70R17');
  });
});

describe('getEtrtoRimRange & classifyFitmentVerdict', () => {
  it('resolves table, flotation, 75-series, and fallback rim ranges', () => {
    expect(getEtrtoRimRange(318, 69)).toEqual({ min: 8.5, ideal: 10.0, max: 11.0 });
    expect(getEtrtoRimRange(285, 75)).toEqual({ min: 7.5, ideal: 8.0, max: 9.5 });
    expect(getEtrtoRimRange(265, 70)).toEqual({ min: 7.0, ideal: 8.0, max: 9.0 });
    expect(getEtrtoRimRange(245, 40)).toEqual({ min: 8.0, ideal: 8.5, max: 9.5 });
    expect(getEtrtoRimRange(335, 30)).toEqual({ min: 11.0, ideal: 11.5, max: 13.0 });
    expect(getEtrtoRimRange(205, 50)).toEqual({ min: 5.5, ideal: 6.5, max: 7.5 });
    expect(getEtrtoRimRange(205, 75)).toEqual({ min: 5.0, ideal: 6.0, max: 7.0 });
  });

  it('classifies safe, warning, and danger diameter deltas', () => {
    expect(classifyFitmentVerdict(2.1)).toEqual({
      fitmentStatus: 'safe',
      verdictLabel: 'Within 3% Safe Zone'
    });
    expect(classifyFitmentVerdict(-4.2)).toEqual({
      fitmentStatus: 'warning',
      verdictLabel: 'Leveling / Offset Check'
    });
    expect(classifyFitmentVerdict(9.4)).toEqual({
      fitmentStatus: 'danger',
      verdictLabel: 'Lift & Trim Required'
    });
  });
});

describe('calculateFitmentMetrics', () => {
  it('computes accurate metric-to-flotation comparison geometry and offset clearance', () => {
    const m = calculateFitmentMetrics({
      w1: 265,
      ar1: 70,
      rim1: 17,
      wheelW1: 7.5,
      et1: 30,
      w2: 318,
      ar2: 69,
      rim2: 17,
      wheelW2: 8.5,
      et2: 0
    });

    expect(m.code1).toBe('265/70R17');
    expect(m.code2).toBe('35x12.50R17');
    expect(m.d1In).toBeCloseTo(31.61, 2);
    expect(m.d2In).toBeCloseTo(34.5, 2);
    expect(m.pctDia).toBeCloseTo(9.16, 2);
    expect(m.speedAt70Mph).toBeCloseTo(76.41, 2);
    expect(m.innerClearanceDiffMm).toBeCloseTo(3.5, 2);
    expect(m.outerPokeDiffMm).toBeCloseTo(56.5, 2);
    expect(m.fitmentStatus).toBe('danger');
  });

  it('falls back gracefully on invalid zero/NaN numeric inputs', () => {
    const m = calculateFitmentMetrics({
      w1: 0,
      ar1: -10,
      rim1: Number.NaN,
      wheelW1: 0,
      et1: Number.NaN,
      w2: 0,
      ar2: 0,
      rim2: 0,
      wheelW2: 0,
      et2: Number.POSITIVE_INFINITY
    });

    expect(m.code1).toBe('265/70R17');
    expect(m.code2).toBe('285/70R17');
    expect(m.fitmentStatus).toBe('warning');
  });
});
