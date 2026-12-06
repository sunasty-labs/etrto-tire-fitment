import type { FitmentInput, FitmentMetrics, FitmentStatus, ParsedTireSpec, RimRange } from './types.js';

interface FlotationNominal {
  code: string;
  diameterMm: number;
  rimRange: RimRange;
}

const FLOTATION_RIM_RANGE: RimRange = { min: 8.5, ideal: 10.0, max: 11.0 };

const FLOTATION_TABLE: Record<string, FlotationNominal> = {
  '318:64:17': { code: '33x12.50R17', diameterMm: 825.5, rimRange: FLOTATION_RIM_RANGE },
  '318:69:17': { code: '35x12.50R17', diameterMm: 876.3, rimRange: FLOTATION_RIM_RANGE },
  '318:77:17': { code: '37x12.50R17', diameterMm: 927.1, rimRange: FLOTATION_RIM_RANGE },
  '318:60:18': { code: '33x12.50R18', diameterMm: 825.5, rimRange: FLOTATION_RIM_RANGE },
  '318:68:18': { code: '35x12.50R18', diameterMm: 876.3, rimRange: FLOTATION_RIM_RANGE },
  '318:76:18': { code: '37x12.50R18', diameterMm: 927.1, rimRange: FLOTATION_RIM_RANGE },
  '318:52:20': { code: '33x12.50R20', diameterMm: 825.5, rimRange: FLOTATION_RIM_RANGE },
  '318:60:20': { code: '35x12.50R20', diameterMm: 876.3, rimRange: FLOTATION_RIM_RANGE },
  '318:68:20': { code: '37x12.50R20', diameterMm: 927.1, rimRange: FLOTATION_RIM_RANGE }
};

const FLOTATION_RIM_ASPECTS = new Set([52, 60, 64, 68, 69, 76, 77]);

/**
 * ETRTO Standards Manual and TRA Yearbook approved rim width table
 * keyed by `${aspectBand}:${widthMm}`.
 */
const ETRTO_RIM_TABLE: Record<string, RimRange> = {
  '35:225': { min: 7.5, ideal: 8.0, max: 9.0 },
  '35:235': { min: 8.0, ideal: 8.5, max: 9.5 },
  '35:245': { min: 8.0, ideal: 8.5, max: 9.5 },
  '35:255': { min: 8.5, ideal: 9.0, max: 10.0 },
  '35:265': { min: 9.0, ideal: 9.5, max: 10.5 },
  '35:275': { min: 9.0, ideal: 9.5, max: 11.0 },
  '35:285': { min: 9.5, ideal: 10.0, max: 11.0 },
  '35:295': { min: 10.0, ideal: 10.5, max: 11.5 },
  '35:305': { min: 10.0, ideal: 11.0, max: 12.0 },
  '40:215': { min: 7.0, ideal: 7.5, max: 8.5 },
  '40:225': { min: 7.5, ideal: 8.0, max: 9.0 },
  '40:235': { min: 8.0, ideal: 8.5, max: 9.5 },
  '40:245': { min: 8.0, ideal: 8.5, max: 9.5 },
  '40:255': { min: 8.5, ideal: 9.0, max: 10.0 },
  '40:265': { min: 9.0, ideal: 9.5, max: 10.5 },
  '40:275': { min: 9.0, ideal: 9.5, max: 11.0 },
  '40:285': { min: 9.5, ideal: 10.0, max: 11.0 },
  '40:295': { min: 10.0, ideal: 10.5, max: 11.5 },
  '40:305': { min: 10.0, ideal: 11.0, max: 12.0 },
  '45:215': { min: 7.0, ideal: 7.0, max: 8.0 },
  '45:225': { min: 7.0, ideal: 7.5, max: 8.5 },
  '45:235': { min: 7.5, ideal: 8.0, max: 9.0 },
  '45:245': { min: 7.5, ideal: 8.0, max: 9.0 },
  '45:255': { min: 8.0, ideal: 8.5, max: 9.5 },
  '45:265': { min: 8.5, ideal: 9.0, max: 10.0 },
  '45:275': { min: 8.5, ideal: 9.0, max: 10.5 },
  '45:285': { min: 9.0, ideal: 9.5, max: 10.5 },
  '55:215': { min: 6.0, ideal: 7.0, max: 7.5 },
  '55:225': { min: 6.0, ideal: 7.0, max: 8.0 },
  '55:235': { min: 6.5, ideal: 7.5, max: 8.5 },
  '55:245': { min: 7.0, ideal: 7.5, max: 8.5 },
  '55:255': { min: 7.0, ideal: 8.0, max: 9.0 },
  '55:265': { min: 7.5, ideal: 8.5, max: 9.5 },
  '55:275': { min: 7.5, ideal: 8.5, max: 9.5 },
  '55:285': { min: 8.0, ideal: 9.0, max: 10.0 },
  '55:295': { min: 8.5, ideal: 9.5, max: 10.5 },
  '55:305': { min: 8.5, ideal: 9.5, max: 11.0 },
  '60:215': { min: 6.0, ideal: 6.5, max: 7.5 },
  '60:225': { min: 6.0, ideal: 6.5, max: 8.0 },
  '60:235': { min: 6.5, ideal: 7.0, max: 8.5 },
  '60:245': { min: 7.0, ideal: 7.0, max: 8.5 },
  '60:255': { min: 7.0, ideal: 7.5, max: 9.0 },
  '60:265': { min: 7.5, ideal: 8.0, max: 9.5 },
  '60:275': { min: 7.5, ideal: 8.0, max: 9.5 },
  '60:285': { min: 8.0, ideal: 8.5, max: 10.0 },
  '60:295': { min: 8.0, ideal: 8.5, max: 10.0 },
  '65:195': { min: 5.5, ideal: 6.0, max: 7.0 },
  '65:215': { min: 6.0, ideal: 6.5, max: 7.5 },
  '65:225': { min: 6.0, ideal: 6.5, max: 8.0 },
  '65:235': { min: 6.5, ideal: 7.0, max: 8.5 },
  '65:245': { min: 7.0, ideal: 7.0, max: 8.5 },
  '65:255': { min: 7.0, ideal: 7.5, max: 9.0 },
  '65:265': { min: 7.5, ideal: 8.0, max: 9.5 },
  '65:275': { min: 7.5, ideal: 8.0, max: 9.5 },
  '65:285': { min: 8.0, ideal: 8.5, max: 10.0 },
  '65:295': { min: 8.0, ideal: 8.5, max: 10.5 },
  '70:215': { min: 5.5, ideal: 6.5, max: 7.0 },
  '70:225': { min: 6.0, ideal: 6.5, max: 7.5 },
  '70:235': { min: 6.0, ideal: 7.0, max: 8.0 },
  '70:245': { min: 6.5, ideal: 7.0, max: 8.0 },
  '70:255': { min: 6.5, ideal: 7.5, max: 8.5 },
  '70:265': { min: 7.0, ideal: 8.0, max: 9.0 },
  '70:275': { min: 7.0, ideal: 8.0, max: 9.0 },
  '70:285': { min: 7.5, ideal: 8.5, max: 9.5 },
  '75:285': { min: 7.5, ideal: 8.0, max: 9.5 },
  '70:295': { min: 7.5, ideal: 8.5, max: 10.0 },
  '70:305': { min: 8.0, ideal: 9.0, max: 10.0 },
  '70:315': { min: 8.0, ideal: 9.5, max: 10.5 },
  '70:325': { min: 8.5, ideal: 9.5, max: 11.0 },
  '80:235': { min: 6.0, ideal: 6.5, max: 7.5 },
  '80:245': { min: 6.0, ideal: 7.0, max: 8.0 },
  '80:255': { min: 6.5, ideal: 7.5, max: 8.5 },
  '80:265': { min: 6.5, ideal: 7.5, max: 8.5 },
  '80:285': { min: 7.0, ideal: 8.0, max: 9.0 }
};

const ASPECT_BAND_TIERS: ReadonlyArray<readonly [number, number]> = [
  [78, 80],
  [68, 70],
  [63, 65],
  [58, 60],
  [50, 55],
  [43, 45],
  [38, 40]
];

const KNOWN_FLOTATION_SPECS: Record<string, ParsedTireSpec> = {
  '33:12.5:17': { w: 318, ar: 64, rim: 17 },
  '35:12.5:17': { w: 318, ar: 69, rim: 17 },
  '37:12.5:17': { w: 318, ar: 77, rim: 17 },
  '33:12.5:18': { w: 318, ar: 60, rim: 18 },
  '35:12.5:18': { w: 318, ar: 68, rim: 18 },
  '37:12.5:18': { w: 318, ar: 76, rim: 18 },
  '33:12.5:20': { w: 318, ar: 52, rim: 20 },
  '35:12.5:20': { w: 318, ar: 60, rim: 20 },
  '37:12.5:20': { w: 318, ar: 68, rim: 20 }
};

function pickThreshold<T>(
  value: number,
  tiers: ReadonlyArray<readonly [number, T]>,
  fallback: T
): T {
  for (const [floor, result] of tiers) {
    if (value >= floor) return result;
  }
  return fallback;
}

function safePositive(val: number, fallback: number): number {
  return Number.isFinite(val) && val > 0 ? val : fallback;
}

function safeFinite(val: number, fallback: number): number {
  return Number.isFinite(val) ? val : fallback;
}

function resolveAspectBand(aspectRatio: number): number {
  return pickThreshold(aspectRatio, ASPECT_BAND_TIERS, 35);
}

function fallbackRimRange(widthMm: number, aspectRatio: number): RimRange {
  const factor = aspectRatio >= 68 ? 0.75 : aspectRatio >= 50 ? 0.79 : 0.86;
  const ideal = Math.round(((widthMm / 25.4) * factor) * 2) / 2;
  const min = Math.max(5.0, ideal - (aspectRatio <= 42 ? 0.5 : 1.0));
  const max = ideal + (aspectRatio <= 42 ? 1.5 : 1.0);
  return { min, ideal, max };
}

/** ETRTO / TRA approved rim width lookup (inches) for ISO Metric and Flotation tires. */
export function getEtrtoRimRange(widthMm: number, aspectRatio: number): RimRange {
  const w = safePositive(widthMm, 265);
  const ar = safePositive(aspectRatio, 70);
  if (w === 318 && FLOTATION_RIM_ASPECTS.has(ar)) {
    return { ...FLOTATION_RIM_RANGE };
  }
  if (ar === 75 && ETRTO_RIM_TABLE[`75:${w}`]) {
    return { ...ETRTO_RIM_TABLE[`75:${w}`] };
  }
  const band = resolveAspectBand(ar);
  const hit = ETRTO_RIM_TABLE[`${band}:${w}`];
  return hit ? { ...hit } : fallbackRimRange(w, ar);
}

/** Classifies diameter change against the 3.0% OEM speedometer & ABS compatibility zone. */
export function classifyFitmentVerdict(pctDia: number): {
  fitmentStatus: FitmentStatus;
  verdictLabel: string;
} {
  const absPct = Math.abs(safeFinite(pctDia, 0));
  if (absPct <= 3.0) {
    return { fitmentStatus: 'safe', verdictLabel: 'Within 3% Safe Zone' };
  }
  if (absPct <= 5.5) {
    return { fitmentStatus: 'warning', verdictLabel: 'Leveling / Offset Check' };
  }
  return { fitmentStatus: 'danger', verdictLabel: 'Lift & Trim Required' };
}

/** Formats canonical metric ("265/70R17") or TRA flotation ("35x12.50R17") tire code. */
export function formatTireCode(w: number, ar: number, rim: number): string {
  const flot = FLOTATION_TABLE[`${w}:${ar}:${rim}`];
  return flot ? flot.code : `${w}/${ar}R${rim}`;
}

function inBounds(val: number, min: number, max: number): boolean {
  return val >= min && val <= max;
}

function parseFlotationMatch(upper: string): ParsedTireSpec | null {
  const m = upper.match(/^(\d{2}(?:\.\d)?)X(\d{1,2}(?:\.\d{1,2})?)R?(\d{2})$/);
  if (!m) return null;
  const diaIn = parseFloat(m[1]);
  const widthIn = parseFloat(m[2]);
  const rim = parseInt(m[3], 10);
  const exact = KNOWN_FLOTATION_SPECS[`${diaIn}:${widthIn.toFixed(1)}:${rim}`];
  if (exact) return { ...exact };
  if (!inBounds(diaIn, 27, 42) || !inBounds(widthIn, 8, 15.5) || !inBounds(rim, 14, 26)) {
    return null;
  }
  const w = Math.round(widthIn * 25.4);
  const ar = Math.round((((diaIn - rim) / 2) / widthIn) * 100);
  return { w, ar, rim };
}

/** Parses an ISO Metric ("265/70R17", "LT285/75R18") or Flotation ("35x12.50R17") tire string. */
export function parseTireCode(raw: string): ParsedTireSpec | null {
  const cleaned = raw.trim().toUpperCase().replace(/^(?:P|LT|ST|HL)/, '').replace(/\s+/g, '');
  const flot = parseFlotationMatch(cleaned);
  if (flot) return flot;
  const iso = cleaned.match(/^(\d{3})[/\-](\d{2})(?:Z?R|B|D|\-)(\d{2})$/);
  if (!iso) return null;
  const w = parseInt(iso[1], 10);
  const ar = parseInt(iso[2], 10);
  const rim = parseInt(iso[3], 10);
  return inBounds(w, 145, 395) && inBounds(ar, 20, 90) && inBounds(rim, 13, 26) ? { w, ar, rim } : null;
}

function computeSingleTireGeometry(w: number, ar: number, rim: number): { swMm: number; dMm: number } {
  const flot = FLOTATION_TABLE[`${w}:${ar}:${rim}`];
  if (flot) {
    const dMm = flot.diameterMm;
    const swMm = (dMm - rim * 25.4) / 2;
    return { swMm, dMm };
  }
  const swMm = w * (ar / 100);
  const dMm = rim * 25.4 + 2 * swMm;
  return { swMm, dMm };
}

/** Complete ETRTO / ISO 4000-1 / TRA dimensional, speedometer, and wheel offset calculator. */
export function calculateFitmentMetrics(input: FitmentInput): FitmentMetrics {
  const w1 = safePositive(input.w1, 265);
  const ar1 = safePositive(input.ar1, 70);
  const rim1 = safePositive(input.rim1, 17);
  const wheelW1 = safePositive(input.wheelW1, 7.5);
  const et1 = safeFinite(input.et1, 0);
  const w2 = safePositive(input.w2, 285);
  const ar2 = safePositive(input.ar2, 70);
  const rim2 = safePositive(input.rim2, 17);
  const wheelW2 = safePositive(input.wheelW2, 8.5);
  const et2 = safeFinite(input.et2, 0);

  const g1 = computeSingleTireGeometry(w1, ar1, rim1);
  const g2 = computeSingleTireGeometry(w2, ar2, rim2);

  const sw1In = g1.swMm / 25.4;
  const sw2In = g2.swMm / 25.4;
  const d1In = g1.dMm / 25.4;
  const d2In = g2.dMm / 25.4;
  const w1In = w1 / 25.4;
  const w2In = w2 / 25.4;

  const dDiffMm = g2.dMm - g1.dMm;
  const dDiffIn = d2In - d1In;
  const pctDia = ((g2.dMm - g1.dMm) / g1.dMm) * 100;

  const rideHeightGainMm = dDiffMm / 2;
  const rideHeightGainIn = dDiffIn / 2;

  const wDiffMm = w2 - w1;
  const wDiffIn = w2In - w1In;
  const pctWidth = ((w2 - w1) / w1) * 100;

  const swDiffMm = g2.swMm - g1.swMm;
  const swDiffIn = sw2In - sw1In;

  const circ1Mm = Math.PI * g1.dMm;
  const circ2Mm = Math.PI * g2.dMm;
  const circ1In = Math.PI * d1In;
  const circ2In = Math.PI * d2In;

  const revsPerMile1 = 63360 / circ1In;
  const revsPerMile2 = 63360 / circ2In;
  const revsPerKm1 = 1000000 / circ1Mm;
  const revsPerKm2 = 1000000 / circ2Mm;

  const diaRatio = g2.dMm / g1.dMm;
  const speedAt30Mph = 30 * diaRatio;
  const speedAt50Mph = 50 * diaRatio;
  const speedAt60Mph = 60 * diaRatio;
  const speedAt65Mph = 65 * diaRatio;
  const speedAt70Mph = 70 * diaRatio;
  const speedAt80Mph = 80 * diaRatio;

  const bs1In = (wheelW1 + 1.0) / 2 + et1 / 25.4;
  const bs2In = (wheelW2 + 1.0) / 2 + et2 / 25.4;
  const bs1Mm = bs1In * 25.4;
  const bs2Mm = bs2In * 25.4;

  const halfTireWidthDiffMm = (w2 - w1) / 2;
  const offsetShiftOutwardMm = et1 - et2;
  const innerClearanceDiffMm = offsetShiftOutwardMm - halfTireWidthDiffMm;
  const outerPokeDiffMm = halfTireWidthDiffMm + offsetShiftOutwardMm;
  const innerClearanceDiffIn = innerClearanceDiffMm / 25.4;
  const outerPokeDiffIn = outerPokeDiffMm / 25.4;

  const etrto1 = getEtrtoRimRange(w1, ar1);
  const etrto2 = getEtrtoRimRange(w2, ar2);
  const { fitmentStatus, verdictLabel } = classifyFitmentVerdict(pctDia);

  return {
    code1: formatTireCode(w1, ar1, rim1),
    code2: formatTireCode(w2, ar2, rim2),
    d1Mm: g1.dMm,
    d1In,
    d2Mm: g2.dMm,
    d2In,
    dDiffMm,
    dDiffIn,
    pctDia,
    rideHeightGainMm,
    rideHeightGainIn,
    w1In,
    w2In,
    wDiffMm,
    wDiffIn,
    pctWidth,
    sw1Mm: g1.swMm,
    sw1In,
    sw2Mm: g2.swMm,
    sw2In,
    swDiffMm,
    swDiffIn,
    circ1Mm,
    circ1In,
    circ2Mm,
    circ2In,
    revsPerMile1,
    revsPerMile2,
    revsPerKm1,
    revsPerKm2,
    speedAt30Mph,
    speedAt50Mph,
    speedAt60Mph,
    speedAt65Mph,
    speedAt70Mph,
    speedAt80Mph,
    bs1In,
    bs1Mm,
    bs2In,
    bs2Mm,
    innerClearanceDiffMm,
    innerClearanceDiffIn,
    outerPokeDiffMm,
    outerPokeDiffIn,
    etrtoMinRim1: etrto1.min,
    etrtoIdealRim1: etrto1.ideal,
    etrtoMaxRim1: etrto1.max,
    etrtoMinRim2: etrto2.min,
    etrtoIdealRim2: etrto2.ideal,
    etrtoMaxRim2: etrto2.max,
    fitmentStatus,
    verdictLabel
  };
}
