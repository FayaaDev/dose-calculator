# Dose Calculator

Arabic RTL web app for estimating malaria medication stock adequacy. The app can calculate how many patients an existing stock can cover, or how much stock is needed for a target number of patients.

## Overview

The calculator supports two workflows:

- **بالمخزون**: enter current stock quantities for selected medications and estimate patient coverage.
- **بالمرضى**: enter the target patient count and estimate required units and packs.

Results include per-patient usage, effective stock after buffer/wastage/safety adjustments, patient coverage, required packs, excess units, summary totals, print support, and native share/clipboard sharing.

## Medication Dataset

Medication definitions live in `lib/medications.ts` and include:

- Coartem 20mg (Artemether + Lumefantrine)
- Artemether 80mg
- Artemether 20mg
- Primaquine 15mg
- Primaquine 7.5mg
- Mefloquine 250mg
- Quinine Sulphate 300mg
- Artesunate 60mg Injection
- Quinine Injection 300mg
- Chloroquine Syrup 50mg/5ml

Each medication defines its dosage, frequency, duration, pack size, category, formula key, and adult/pediatric dose values.

## Calculation Assumptions

Core formulas are implemented in `lib/calculations.ts`.

Coverage mode:

```text
effectiveSupply = stock / (1 + buffer%) / (1 + wastage%) / safetyFactor
patientsCovered = floor(effectiveSupply / unitsPerPatient)
```

Supply mode:

```text
baseSupply = targetPatients * unitsPerPatient
totalSupplyNeeded = ceil(baseSupply * (1 + buffer%) * (1 + wastage%) * safetyFactor)
packsNeeded = ceil(totalSupplyNeeded / packSize)
actualTotalUnits = packsNeeded * packSize
```

The UI defaults to:

- Buffer: `15%`
- Wastage: `5%`
- Safety factor: `1.0`
- Method: `standard`

The advanced calculation method can be set to `conservative`, `standard`, or `optimistic`.

## Tech Stack

- Next.js `16.2.6`
- React `19.2.4`
- TypeScript `5`
- Wrangler `4.90.0`
- Static export via `output: "export"`
- Cloudflare Workers Assets deployment through `wrangler.jsonc`

## Project Structure

```text
app/
  globals.css        Global RTL styling and responsive layout
  layout.tsx         Arabic metadata and RTL document shell
  page.tsx           App entry point
components/
  DoseCalculator.tsx Main interactive calculator UI
lib/
  calculations.ts    Coverage and supply formulas
  medications.ts     Medication catalog and units
next.config.ts       Static export configuration
wrangler.jsonc       Cloudflare deployment configuration
```

## Local Development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build the static export:

```bash
npm run build
```

Preview through Wrangler after building:

```bash
npm run preview
```

## Deployment

The app is configured for Cloudflare Workers Assets in `wrangler.jsonc`:

- Worker name: `dose-calculator`
- Assets directory: `./out`
- Custom domain: `dose.fayaa92.sa`
- Observability enabled

Deploy with:

```bash
npm run deploy
```

## Notes

This application is a planning aid for medication stock estimation. Dose assumptions and medication metadata should be reviewed by qualified clinical or pharmacy staff before operational use.
