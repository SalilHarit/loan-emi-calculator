# Loan EMI Calculator

Estimate the monthly instalment, total interest, and total repayment for a fixed-rate loan in Indian rupees.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

## Verify and build

```sh
npm test
npm run lint
npm run build
```

The static production build is written to `dist/`. Run `npm run preview` for a local preview of that build.

## Calculation and assumptions

- The reducing-balance calculation assumes monthly payments, a fixed nominal annual interest rate, and no fees or charges.
- The supported ranges are ₹10,000–₹50,00,000, 0%–30% annual interest, and 1–360 whole monthly instalments. Tenure can be entered in years or months.
- At zero interest, each payment is the principal divided by the term. The calculator retains precision internally and rounds displayed amounts to two decimals.
- For ₹5,00,000 at 8.5% over 60 months the estimated EMI is ₹10,258.27, total interest is ₹1,15,495.94, and total repayment is ₹6,15,495.94.

`src/domain` contains the calculation and input validation. The reusable React component and its CSS module live in `src/components/EmiCalculator`. Tests exercise the domain functions and the calculator's live input, validation, and reset behavior.

See the [engineering notes](docs/engineering.md) for design decisions, architecture diagrams, and the requirements-to-tests map.
