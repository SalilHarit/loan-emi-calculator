import { calculateEmi } from '../../domain/emi'
import type { Loan } from '../../domain/emi'
import styles from './EmiCalculator.module.css'

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
const rate = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 4 })
const metrics = ['Loan amount', 'Annual rate', 'Monthly payments', 'Monthly EMI', 'Total interest', 'Total repayment']

function lowerCost(a: number, b: number) {
  const differenceInPaise = Math.round(b * 100) - Math.round(a * 100)
  if (differenceInPaise === 0) return 'Same for both loans'
  const label = differenceInPaise > 0 ? 'Loan A' : 'Loan B'
  return `${label} is ${money.format(Math.abs(differenceInPaise) / 100)} lower`
}

function formatOffer(loan: Loan, estimate: ReturnType<typeof calculateEmi>) {
  return [
    money.format(loan.principal),
    `${rate.format(loan.annualRate)}%`,
    String(loan.months),
    money.format(estimate.monthlyPayment),
    money.format(estimate.totalInterest),
    money.format(estimate.totalRepayment),
  ]
}

export function LoanComparison({ headingId, loanA, loanB }: { headingId: string; loanA?: Loan; loanB?: Loan }) {
  const a = loanA && calculateEmi(loanA)
  const b = loanB && calculateEmi(loanB)
  const figuresA = loanA && a ? formatOffer(loanA, a) : undefined
  const figuresB = loanB && b ? formatOffer(loanB, b) : undefined

  return (
    <section className={styles.offerResults} aria-labelledby={headingId}>
      <h2 id={headingId} tabIndex={-1}>Side-by-side comparison</h2>
      <div className={styles.decision} aria-live="polite" aria-atomic="true">
        {a && b ? (
          <dl>
            <div><dt>Lower monthly EMI</dt><dd>{lowerCost(a.monthlyPayment, b.monthlyPayment)}</dd></div>
            <div><dt>Lower total interest</dt><dd>{lowerCost(a.totalInterest, b.totalInterest)}</dd></div>
          </dl>
        ) : <p>Enter valid details for both loans to compare their costs.</p>}
      </div>
      <table className={styles.offerTable} aria-label="Loan A and Loan B repayment estimates">
        <thead>
          <tr><th scope="col">Estimate</th><th scope="col">Loan A</th><th scope="col">Loan B</th></tr>
        </thead>
        <tbody>
          {metrics.map((metric, index) => (
            <tr key={metric} className={metric === 'Monthly EMI' ? styles.primaryRow : undefined}>
              <th scope="row">{metric}</th>
              <td>{figuresA?.[index] ?? '—'}</td>
              <td>{figuresB?.[index] ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {loanA && loanB && loanA.principal !== loanB.principal && (
        <p className={styles.offerNote}>The loan amounts differ. Total repayment includes the amount borrowed.</p>
      )}
    </section>
  )
}
