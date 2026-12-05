import { RotateCcw } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useId } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { parseDecimal } from '../../domain/validation'
import type { LoanErrors, LoanFields, TenureUnit } from '../../domain/validation'
import styles from './EmiCalculator.module.css'

interface Props {
  title: string
  fields: LoanFields
  errors?: LoanErrors
  setFields: Dispatch<SetStateAction<LoanFields>>
  onReset?: () => void
  resetLabel?: string
  actionIcon?: LucideIcon
}

export function LoanInputs({ title, fields, errors, setFields, onReset, resetLabel = 'Reset calculator', actionIcon: ActionIcon = RotateCcw }: Props) {
  const id = useId()

  function setField(field: 'principal' | 'annualRate' | 'tenure', value: string) {
    setFields((previous) => ({ ...previous, [field]: value }))
  }

  function setUnit(unit: TenureUnit) {
    setFields((previous) => {
      const tenure = parseDecimal(previous.tenure)
      const converted = unit === 'months' ? tenure * 12 : tenure / 12
      return { ...previous, unit, tenure: Number.isFinite(converted) ? String(converted) : previous.tenure }
    })
  }

  return (
    <section className={styles.inputs} aria-labelledby={id + '-inputs'}>
      <h2 id={id + '-inputs'}>{title}</h2>
      <div className={styles.field}>
        <label htmlFor={id + '-principal'}>Loan amount</label>
        <div className={styles.control}>
          <span aria-hidden="true">₹</span>
          <input id={id + '-principal'} name="principal" inputMode="decimal" autoComplete="off" value={fields.principal}
            aria-invalid={Boolean(errors?.principal)} aria-describedby={id + '-principal-help'}
            onChange={(event) => setField('principal', event.target.value)} />
        </div>
        <p className={errors?.principal ? styles.error : styles.help} id={id + '-principal-help'}>
          {errors?.principal ?? '₹10,000 to ₹50,00,000'}
        </p>
      </div>
      <div className={styles.field}>
        <label htmlFor={id + '-rate'}>Annual interest rate</label>
        <div className={styles.control}>
          <input id={id + '-rate'} name="annualRate" inputMode="decimal" autoComplete="off" value={fields.annualRate}
            aria-invalid={Boolean(errors?.annualRate)} aria-describedby={id + '-rate-help'}
            onChange={(event) => setField('annualRate', event.target.value)} />
          <span aria-hidden="true">%</span>
        </div>
        <p className={errors?.annualRate ? styles.error : styles.help} id={id + '-rate-help'}>
          {errors?.annualRate ?? '0% to 30% per year'}
        </p>
      </div>
      <div className={styles.field}>
        <label htmlFor={id + '-tenure'}>Loan tenure</label>
        <div className={styles.control}>
          <input id={id + '-tenure'} name="tenure" inputMode="decimal" autoComplete="off" value={fields.tenure}
            aria-invalid={Boolean(errors?.tenure)} aria-describedby={id + '-tenure-help'}
            onChange={(event) => setField('tenure', event.target.value)} />
          <select name="tenureUnit" aria-label="Tenure unit" value={fields.unit}
            onChange={(event) => setUnit(event.target.value as TenureUnit)}>
            <option value="years">Years</option>
            <option value="months">Months</option>
          </select>
        </div>
        <p className={errors?.tenure ? styles.error : styles.help} id={id + '-tenure-help'}>
          {errors?.tenure ?? '1 to 360 whole months'}
        </p>
      </div>
      {onReset && (
        <button className={styles.reset} type="button" onClick={onReset}>
          <ActionIcon aria-hidden="true" size={16} /> {resetLabel}
        </button>
      )}
    </section>
  )
}
