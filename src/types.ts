export interface FitmentInput {
  w1: number;
  ar1: number;
  rim1: number;
  wheelW1: number;
  et1: number;
  w2: number;
  ar2: number;
  rim2: number;
  wheelW2: number;
  et2: number;
}

export interface RimRange {
  min: number;
  ideal: number;
  max: number;
}

export interface ParsedTireSpec {
  w: number;
  ar: number;
  rim: number;
}

export type FitmentStatus = 'safe' | 'warning' | 'danger';

export interface FitmentMetrics {
  code1: string;
  code2: string;
  d1Mm: number;
  d1In: number;
  d2Mm: number;
  d2In: number;
  dDiffMm: number;
  dDiffIn: number;
  pctDia: number;
  rideHeightGainMm: number;
  rideHeightGainIn: number;
  w1In: number;
  w2In: number;
  wDiffMm: number;
  wDiffIn: number;
  pctWidth: number;
  sw1Mm: number;
  sw1In: number;
  sw2Mm: number;
  sw2In: number;
  swDiffMm: number;
  swDiffIn: number;
  circ1Mm: number;
  circ1In: number;
  circ2Mm: number;
  circ2In: number;
  revsPerMile1: number;
  revsPerMile2: number;
  revsPerKm1: number;
  revsPerKm2: number;
  speedAt30Mph: number;
  speedAt50Mph: number;
  speedAt60Mph: number;
  speedAt65Mph: number;
  speedAt70Mph: number;
  speedAt80Mph: number;
  bs1In: number;
  bs1Mm: number;
  bs2In: number;
  bs2Mm: number;
  innerClearanceDiffMm: number;
  innerClearanceDiffIn: number;
  outerPokeDiffMm: number;
  outerPokeDiffIn: number;
  etrtoMinRim1: number;
  etrtoIdealRim1: number;
  etrtoMaxRim1: number;
  etrtoMinRim2: number;
  etrtoIdealRim2: number;
  etrtoMaxRim2: number;
  fitmentStatus: FitmentStatus;
  verdictLabel: string;
}
