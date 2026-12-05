# Engineering notes

## Product decisions

Help a borrower compare monthly payments with total borrowing costs. The estimate assumes fixed-rate monthly payments and excludes fees. Each loan uses three inputs. The single estimate is the default, and the two-loan comparison opens on demand.

| Decision | Rationale | Check |
| --- | --- | --- |
| Grouped rupee amounts and one tenure field | Users can paste amounts from a quote. Years and months represent the same term when the unit changes. The amount field gives direct control across the full range. | EMI-01, EMI-04 |
| Live results with a field-specific correction | Users can correct a field without losing their other inputs. An invalid field removes the previous estimate. | EMI-02 |
| One summary for monthly EMI and total repayment | A lower monthly payment can increase total interest. The payment count and breakdown explain the trade-off. | EMI-01, EMI-03 |
| Navy result panels, blue principal, amber interest | Navy separates results from inputs. The blue and amber breakdown has text labels and rupee values. Red indicates invalid fields. | Contrast and visual checks |
| Interest share and a term comparison | The share shows how much of the repayment goes to interest. The comparison shows the monthly cost of paying off the same loan one year sooner. | EMI-06, EMI-07 |
| Optional two-loan comparison | Keep one loan as the default. Compare two independent offers on demand. Identify the smaller payment and interest separately so neither is presented as a universal winner. | EMI-08 |
| Stack the inputs above the estimate on a narrow screen | The reading and keyboard order follow the task. | Check focus and horizontal overflow at 320 CSS pixels |

Selected text contrast ratios are **13.43:1** for page text, **10.37:1** for secondary text on the results panel, and **7.18:1** for error text on white. [W3C contrast criterion](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

## Requirements and evidence

The hiring brief asks for three fields, validation, monthly EMI and total interest. Limits, live calculation, reset, and the repayment breakdown are product choices. EARS gives each requirement a condition and observable response where applicable. [EARS patterns](https://alistairmavin.com/ears/)

| ID | EARS requirement | Verification |
| --- | --- | --- |
| EMI-01 | When a valid loan input changes, the calculator shall display the updated monthly EMI, total interest and total repayment in INR. | [Calculation tests](../src/domain/emi.test.ts), [component tests](../src/components/EmiCalculator/EmiCalculator.test.tsx) |
| EMI-02 | If an input is missing, malformed or outside its supported range, then the calculator shall identify the invalid field and withhold the estimate until the inputs are valid. | [Validation tests](../src/domain/validation.test.ts), [component tests](../src/components/EmiCalculator/EmiCalculator.test.tsx) |
| EMI-03 | While the annual rate is zero and all inputs are valid, the calculator shall show zero total interest and a monthly payment equal to the principal divided by the number of payments. | [Zero-rate calculation test](../src/domain/emi.test.ts) |
| EMI-04 | When the user changes the tenure unit for a valid loan, the calculator shall preserve the number of monthly payments. | [Component tests](../src/components/EmiCalculator/EmiCalculator.test.tsx) |
| EMI-05 | When the user selects Reset calculator, the calculator shall restore ₹5,00,000, 8.5% annual interest and five years on every press. | [Reset component test](../src/components/EmiCalculator/EmiCalculator.test.tsx) |
| EMI-06 | While the calculator displays a valid estimate, it shall display total interest as a percentage of total repayment. | [Comparison component test](../src/components/EmiCalculator/EmiCalculator.test.tsx) |
| EMI-07 | While the annual interest rate is positive and the entered tenure is at least 13 months, the calculator shall compare the entered term with a term 12 months shorter and display the signed changes in monthly EMI and total interest. | [Comparison component test](../src/components/EmiCalculator/EmiCalculator.test.tsx) |
| EMI-08 | While two valid loans are entered in comparison mode, the calculator shall display their EMI, total interest and total repayment side by side and identify the lower monthly EMI and lower total interest. | [Two-loan component test](../src/components/EmiCalculator/EmiCalculator.test.tsx) |

**Defined terms.** Principal is the borrowed amount in INR. Annual rate is a nominal percentage. Tenure is the whole number of monthly payments after unit conversion. Total repayment equals principal plus interest. Amounts retain calculation precision until display.

**Rimay-inspired review of EMI-01.** A manual breakdown makes the condition, actor and output explicit. Formal grammar validation would require the Rimay tooling. [Veizaga et al., Rimay grammar, section 4](https://link.springer.com/article/10.1007/s10664-021-09956-6)

| Trigger | Condition | Responsible actor | Action | Outputs |
| --- | --- | --- | --- | --- |
| Borrower edits a loan input | All three inputs are valid | Loan EMI calculator | Display | Monthly EMI, total interest, total repayment |

## Architecture

React owns the editable fields. Validation translates input strings into a typed loan or field errors. The pure calculation consumes the loan and returns numbers. React derives the estimate from current inputs and formats it for display. The shorter-term comparison holds amount and rate constant and computes differences before rounding for display. The offer comparison applies the same calculator to two validated inputs independently. Its rupee differences reconcile with the values shown in the table.

```mermaid
flowchart LR
    fields["React loan fields"] -->|"Raw values and tenure unit"| validate["validateLoan"]
    validate -->|"Field errors"| feedback["Field guidance and unavailable estimate"]
    validate -->|"Valid Loan"| calculate["calculateEmi"]
    calculate -->|"Payment, interest and repayment"| summary["INR estimate or two-loan comparison"]
```

```mermaid
stateDiagram-v2
    [*] --> Estimate : Load defaults
    Estimate --> Estimate : Edit keeps inputs valid
    Estimate --> Correction : Edit makes an input invalid
    Correction --> Correction : Edit leaves an invalid input
    Correction --> Estimate : Correct all inputs
    Correction --> Estimate : Reset
    Estimate --> Estimate : Reset
```

## Measure decision impact

Run a short moderated usability check. Compare the live calculator with a baseline that shows the same estimates and interest share with the term comparison hidden. Give each participant both versions with different but comparable loan examples. Rotate the order of the versions and examples.

Ask the participant to compare the entered term with a term one year shorter at the same amount and rate. Ask which term has the lower monthly EMI and which has the lower total interest. Begin timing after reading the task. Stop timing after both answers. Record correctness for each answer and elapsed seconds without collecting loan details from participants.

Report the fraction of participants who got both answers correct and the median time among correct responses for each version. Include the sample size and common errors. The automated tests verify displayed figures and comparison eligibility. Participant results are pending.

## Reliability and repeatability

- The [domain tests](../src/domain/emi.test.ts) verify that the same loan produces the same estimate without mutating the input. They check finite results at supported limits, reconcile totals, and independently walk the reference loan's monthly balance to zero.
- The [component tests](../src/components/EmiCalculator/EmiCalculator.test.tsx) repeat **Reset calculator** and **Copy Loan A**. The second press produces the same fields and estimates as the first. Editing a copied offer leaves the source offer intact.

## Acceptance and release

This Gherkin example documents an observable outcome. The linked Vitest component tests exercise the interaction. [Gherkin reference](https://cucumber.io/docs/gherkin/reference/)

```gherkin
Scenario: Recover an interrupted estimate
  Given the calculator displays ₹10,258.27 per month for the default loan
  When the borrower clears the annual interest rate
  Then the calculator displays a rate correction and withholds the estimate
  When the borrower selects Reset calculator
  Then the calculator displays ₹10,258.27 per month
```

The review steps apply selected ASD-STE100 rules for procedural writing. Each step gives one short command. [ASD-STE100 Issue 9, section 5](https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf#page=87)

1. Install the locked dependencies with `npm ci`.
2. Run `npm run lint`.
3. Run `npm test`.
4. Build the calculator with `npm run build`.
5. Open the production preview with `npm run preview`.
6. Tab through the calculator controls.
7. Check the layout at 320 CSS pixels.
8. Check the default results against the README example.

The [CI workflow](../.github/workflows/ci.yml) runs the dependency, lint, test and build checks. Update the requirement and its linked test together when behavior changes.

## Interaction details

The layout uses a serif title and a single dark estimate panel with tabular figures. The comparison includes a keyboard-accessible link to the result table. The control labels remain readable without icons.

Motion's mini build gives the single-loan and comparison views a 220 ms transition after the user switches modes. CSS eases changes to the principal/interest bar over 340 ms. Reduced-motion preferences disable both transitions. The estimate, totals and comparison update on input with no animation delay. [Motion mini](https://motion.dev/docs/animate)

Lucide React supplies individual icons for comparison, reset, navigation and disclosure. The icons accompany written labels and stay out of the accessibility tree. [Lucide React](https://lucide.dev/guide/react/)

## Small improvements to test next

| Candidate | Decision it helps | Evidence to look for |
| --- | --- | --- |
| Cost per ₹100 borrowed | Compare interest relative to principal when offer amounts differ. Label it as interest over the full term. | Users identify the lower interest per ₹100 without interpreting the figure as an annual rate. |
| Optional monthly budget | See how much room each EMI leaves within a payment limit the borrower sets. Keep it blank by default. | Users identify which offer fits their stated limit and can explain the remaining amount. |

Measure whether the results jump reduces time to find the comparison on a phone. Keep processing fees out of the core calculator until there is a clear requirement for how and when each fee is charged.
