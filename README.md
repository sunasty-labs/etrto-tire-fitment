# etrto-tire-fitment

Zero-dependency TypeScript calculations for ETRTO, ISO 4000-1, and TRA metric and flotation tire outer diameter, sidewall height, speedometer delta, wheel backspacing/offset clearance, and approved rim-width ranges.

Interactive visualizers and fitment comparison matrices powered by this model are available at [TireGap.com](https://tiregap.com/) and via the [free embeddable tire size & offset calculator widget](https://tiregap.com/embed/).

## Features

- Zero runtime dependencies, strict TypeScript types, ESM native
- **ISO Metric & TRA Flotation Parser**: parses codes such as `265/70R17`, `LT285/75R18`, and `35x12.50R17`
- **Diameter & Sidewall Geometry**: computes millimeter and inch outer diameter, sidewall height, circumference, and revolutions per mile/km
- **Speedometer Calibration Delta**: computes true GPS speed at 30, 50, 60, 65, 70, and 80 mph plus classification against the 3.0% OEM tolerance rule
- **Wheel Offset (ET) & Backspacing Clearance**: computes inner strut/UCA clearance shift, outer fender poke delta, and wheel backspacing (`(wheelWidth + 1.0) / 2 + ET / 25.4`)
- **ETRTO / TRA Approved Rim Widths**: looks up minimum, ideal (measuring rim), and maximum J-contour rim widths across 35 through 80 series and flotation tires

## Installation

```bash
npm install etrto-tire-fitment
```

## Core Formulas

### Metric & Flotation Geometry

```text
sidewallMm = widthMm * (aspectRatio / 100)
outerDiameterMm = rimDiameterIn * 25.4 + 2 * sidewallMm
circumferenceIn = PI * (outerDiameterMm / 25.4)
revsPerMile = 63360 / circumferenceIn
```

Known TRA flotation nominals (`33x12.50R17`, `35x12.50R17`, `37x12.50R17`, and 18"/20" equivalents) use TRA standard mounted overall diameters (`825.5 mm`, `876.3 mm`, `927.1 mm`).

### Wheel Backspacing & Clearance

```text
backspacingIn = (wheelWidthIn + 1.0) / 2 + offsetMm / 25.4
innerClearanceDiffMm = (et1 - et2) - (w2 - w1) / 2
outerPokeDiffMm = (w2 - w1) / 2 + (et1 - et2)
```

## Usage

### Tire Size & Offset Comparison

```ts
import { calculateFitmentMetrics, parseTireCode } from 'etrto-tire-fitment';

const stock = parseTireCode('265/70R17')!;
const upgrade = parseTireCode('35x12.50R17')!;

const metrics = calculateFitmentMetrics({
  ...stock,
  wheelW1: 7.5,
  et1: 30,
  w2: upgrade.w,
  ar2: upgrade.ar,
  rim2: upgrade.rim,
  wheelW2: 8.5,
  et2: 0
});

console.log({
  code1: metrics.code1,
  code2: metrics.code2,
  pctDia: Number(metrics.pctDia.toFixed(2)),
  speedAt70Mph: Number(metrics.speedAt70Mph.toFixed(1)),
  outerPokeDiffMm: Number(metrics.outerPokeDiffMm.toFixed(1)),
  etrtoMaxRim2: metrics.etrtoMaxRim2
});
```

### Approved Rim Width Lookup

```ts
import { getEtrtoRimRange } from 'etrto-tire-fitment';

const range = getEtrtoRimRange(285, 70);
console.log(range); // { min: 7.5, ideal: 8.5, max: 9.5 }
```

## API

- `calculateFitmentMetrics(input: FitmentInput): FitmentMetrics`
- `parseTireCode(raw: string): ParsedTireSpec | null`
- `formatTireCode(w: number, ar: number, rim: number): string`
- `getEtrtoRimRange(widthMm: number, aspectRatio: number): RimRange`
- `classifyFitmentVerdict(pctDia: number): { fitmentStatus, verdictLabel }`

## Related Tools

- Live Tire Size & Wheel Offset Clearance Calculator: [https://tiregap.com/](https://tiregap.com/)
- Free Iframe Embed Calculator for Tire & Wheel Shops: [https://tiregap.com/embed/](https://tiregap.com/embed/)

## License

MIT License. Maintained by Ulysan (`contact@tiregap.com`).
