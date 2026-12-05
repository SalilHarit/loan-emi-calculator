import { limits } from './emi'
import type { Loan } from './emi'

export type TenureUnit = 'years' | 'months'

export interface LoanFields {
  principal: string
  annualRate: string
  tenure: string
  unit: TenureUnit
}

export type LoanErrors = Partial<Record<'principal' | 'annualRate' | 'tenure', string>>

export function parseDecimal(input: string) {
  const value = input.trim()
  return /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) ? Number(value) : NaN
}

function parsePrincipal(input: string) {
  const amount = input.trim().replace(/^₹\s*/, '')
  if (!amount.includes(',')) return parseDecimal(amount)

  const grouped = /^\d{1,3}(?:,\d{3})+(?:\.\d+)?$|^\d{1,2}(?:,\d{2})+,\d{3}(?:\.\d+)?$/
  return grouped.test(amount) ? Number(amount.replaceAll(',', '')) : NaN
}

export function validateLoan(fields: LoanFields): { loan: Loan; errors?: never } | { errors: LoanErrors; loan?: never } {
  const principal = parsePrincipal(fields.principal)
  const annualRate = parseDecimal(fields.annualRate)
  const exactMonths = parseDecimal(fields.tenure) * (fields.unit === 'years' ? 12 : 1)
  const months = Math.round(exactMonths)
  const errors: LoanErrors = {}

  if (!(principal >= limits.principal.min && principal <= limits.principal.max)) {
    errors.principal = 'Enter an amount from ₹10,000 to ₹50,00,000.'
  }
  if (!(annualRate >= limits.annualRate.min && annualRate <= limits.annualRate.max)) {
    errors.annualRate = 'Enter an annual rate from 0% to 30%.'
  }
  if (!(months >= limits.months.min && months <= limits.months.max) || Math.abs(exactMonths - months) > 1e-9) {
    errors.tenure = fields.unit === 'years'
      ? 'Enter up to 30 years in whole-month increments, or switch to months.'
      : 'Enter a whole number from 1 to 360 months.'
  }

  return Object.keys(errors).length ? { errors } : { loan: { principal, annualRate, months } }
}
