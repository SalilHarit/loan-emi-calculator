# Loan EMI Calculator

Estimate the monthly instalment, total interest, and total repayment for a fixed-rate loan in Indian rupees. Compare two offers to see which costs less each month and which costs less in interest.

## Run locally

Install Git and Node.js 24 with npm and run these commands from a terminal.

```sh
git clone https://github.com/SalilHarit/loan-emi-calculator.git
cd loan-emi-calculator
npm ci
npm run dev
```

Open the local URL printed in the terminal, normally `http://localhost:5173`. Press Ctrl+C to stop the server.

## Quick reviewer check

1. Open the calculator with its default loan of ₹5,00,000 at 8.5% over 60 months. The monthly EMI should be **₹10,258.27**, total interest **₹1,15,495.94**, and total repayment **₹6,15,495.94**.
2. Select **Compare two loans**. Change Loan B to four years. Loan A should have the lower monthly EMI, and Loan B should have the lower total interest.
3. Select **Copy Loan A** twice. Both offers should show the same figures after each copy.
4. Return to the single estimate, clear the annual rate, and select **Reset calculator** twice. The initial estimate should return and stay the same after the second reset.

## Configuration

| Setting | Where to configure it |
| --- | --- |
| Local development port | Run `npm run dev -- --port 5174` to choose another port. |
| Calculator input limits | Edit the shared `limits` object in [src/domain/emi.ts](src/domain/emi.ts). Update the field guidance and boundary tests when the limits change. |
| Starting example | Edit `defaultFields` in [EmiCalculator.tsx](src/components/EmiCalculator/EmiCalculator.tsx). |
| Production build | Run `npm run build` to generate `dist/`. Run `npm run preview` to inspect that build locally at the printed URL. |

Configuration is built into the app, and calculations run entirely in the browser. The supported inputs are ₹10,000–₹50,00,000, 0%–30% annual interest, and 1–360 whole monthly instalments. Estimates assume fixed interest and exclude fees and charges.

## Tests and build

```sh
npm test
npm run lint
npm run build
```

The suite covers reference calculations, supported boundaries, near-zero interest, balance reconciliation, invalid input recovery, and repeatable reset and copy actions. Use `npm run test:watch` while editing. The [CI workflow](.github/workflows/ci.yml) runs the same checks.

Calculation and validation live in `src/domain`. The reusable React component lives in `src/components/EmiCalculator`. See the [engineering notes](docs/engineering.md) for design decisions, architecture diagrams, and the requirements-to-tests map.
