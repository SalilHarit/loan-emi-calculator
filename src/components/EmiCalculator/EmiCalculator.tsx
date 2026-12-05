import { ArrowDown, ArrowLeft, ArrowLeftRight, Copy } from 'lucide-react'
import { animate } from 'motion/mini'
import { useEffect, useId, useRef, useState } from 'react'
import { calculateEmi, limits } from '../../domain/emi'
import type { Loan } from '../../domain/emi'
import { validateLoan } from '../../domain/validation'
import type { LoanFields } from '../../domain/validation'
import { LoanInputs } from './LoanInputs'
import { LoanComparison } from './LoanComparison'
import styles from './EmiCalculator.module.css'

const defaultFields: LoanFields = { principal: '5,00,000', annualRate: '8.5', tenure: '5', unit: 'years' }
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
const currencyChange = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  signDisplay: 'exceptZero',
})
const percentage = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 1 })
const comparisonMonths = 12
const easeOut = [0.2, 0.7, 0.25, 1] as const

export function EmiCalculator() {
  const comparisonHeading = useId()
  const panel = useRef<HTMLDivElement>(null)
  const [fields, setFields] = useState(defaultFields)
  const [comparing, setComparing] = useState(false)
  const [otherFields, setOtherFields] = useState<LoanFields>(defaultFields)
  const [hasComparison, setHasComparison] = useState(false)
  const { loan, errors } = validateLoan(fields)
  const { loan: otherLoan, errors: otherErrors } = validateLoan(otherFields)

  useEffect(() => {
    const element = panel.current
    if (!hasComparison || !element?.animate) return

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (preference.matches) return

    const entrance = animate(element, {
      opacity: [0.65, 1],
      transform: ['translateY(6px)', 'translateY(0px)'],
    }, { duration: 0.22, ease: easeOut })
    const finishOnReducedMotion = () => { if (preference.matches) entrance.complete() }
    preference.addEventListener('change', finishOnReducedMotion)
    return () => {
      preference.removeEventListener('change', finishOnReducedMotion)
      entrance.cancel()
    }
  }, [comparing, hasComparison])

  function toggleComparison() {
    if (!comparing && !hasComparison) {
      setOtherFields(fields)
      setHasComparison(true)
    }
    setComparing(!comparing)
  }

  return (
    <>
      <div className={styles.toolbar}>
        {comparing && (
          <a className={styles.jump} href={'#' + comparisonHeading}>
            <ArrowDown aria-hidden="true" size={16} /> View results
          </a>
        )}
        <button className={styles.modeButton} type="button" aria-expanded={comparing}
          onClick={toggleComparison}>
          {comparing ? <ArrowLeft aria-hidden="true" size={17} /> : <ArrowLeftRight aria-hidden="true" size={17} />}
          {comparing ? 'Back to single estimate' : 'Compare two loans'}
        </button>
      </div>
      <div ref={panel}>
        {comparing ? (
          <>
            <div className={styles.offerInputs}>
              <LoanInputs title="Loan A details" fields={fields} errors={errors} setFields={setFields}
                onReset={() => setFields(defaultFields)} resetLabel="Reset Loan A" />
              <LoanInputs title="Loan B details" fields={otherFields} errors={otherErrors} setFields={setOtherFields}
                onReset={() => setOtherFields(fields)} resetLabel="Copy Loan A" actionIcon={Copy} />
            </div>
            <LoanComparison headingId={comparisonHeading} loanA={loan} loanB={otherLoan} />
          </>
        ) : (
          <div className={styles.calculator}>
            <LoanInputs title="Loan details" fields={fields} errors={errors} setFields={setFields}
              onReset={() => setFields(defaultFields)} />
            <LoanEstimate loan={loan} />
          </div>
        )}
      </div>
    </>
  )
}

function LoanEstimate({ loan }: { loan?: Loan }) {
  const id = useId()
  const result = loan ? calculateEmi(loan) : undefined
  const shorterMonths = (loan?.months ?? 0) - comparisonMonths
  const shorterLoan = loan && loan.annualRate > 0 && shorterMonths >= limits.months.min
    ? calculateEmi({ ...loan, months: shorterMonths })
    : undefined

  return (
    <section className={styles.results} aria-labelledby={id + '-results'}>
      <h2 id={id + '-results'}>Estimated monthly EMI</h2>
      <p className={styles.payment} role="status" aria-atomic="true">
        {result ? currency.format(result.monthlyPayment) : 'Estimate unavailable'}
      </p>
      {result && loan ? (
        <>
          <p className={styles.schedule}>{loan.months} monthly {loan.months === 1 ? 'payment' : 'payments'}</p>
          <dl className={styles.total}><div><dt>Total repayment</dt><dd>{currency.format(result.totalRepayment)}</dd></div></dl>
          <div className={styles.breakdown}>
            <div className={styles.bar} aria-hidden="true">
              <div className={styles.principalBar} style={{
                transform: `scaleX(${loan.principal / result.totalRepayment})`,
              }} />
            </div>
            <dl className={styles.parts}>
              <div><dt className={styles.principal}>Principal</dt><dd>{currency.format(loan.principal)}</dd></div>
              <div><dt className={styles.interest}>Total interest</dt><dd>{currency.format(result.totalInterest)}</dd></div>
            </dl>
            <p className={styles.interestShare}>
              Interest is {percentage.format(result.totalInterest / result.totalRepayment)} of total repayment.
            </p>
          </div>
          {shorterLoan ? (
            <section className={styles.comparison} aria-labelledby={id + '-comparison'}>
              <h3 id={id + '-comparison'}>12 months shorter</h3>
              <p>{shorterMonths} monthly {shorterMonths === 1 ? 'payment' : 'payments'} at the same amount and rate</p>
              <dl>
                <div><dt>Monthly EMI change</dt><dd>{currencyChange.format(shorterLoan.monthlyPayment - result.monthlyPayment)}</dd></div>
                <div><dt>Total interest change</dt><dd>{currencyChange.format(shorterLoan.totalInterest - result.totalInterest)}</dd></div>
              </dl>
            </section>
          ) : loan.annualRate > 0 && (
            <p className={styles.resultHint}>
              With the same loan amount and rate, a longer term lowers your monthly payment and increases total interest.
            </p>
          )}
        </>
      ) : <p className={styles.resultHint}>Enter valid loan details to see your estimate.</p>}
    </section>
  )
}
