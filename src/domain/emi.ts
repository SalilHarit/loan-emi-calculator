export const limits = {
  principal: { min: 10_000, max: 5_000_000 },
  annualRate: { min: 0, max: 30 },
  months: { min: 1, max: 360 },
} as const

export interface Loan {
  principal: number
  annualRate: number
  months: number
}

export function calculateEmi({ principal, annualRate, months }: Loan) {
  if (!Number.isFinite(principal) || principal < limits.principal.min || principal > limits.principal.max) {
    throw new RangeError('Principal is outside the supported range.')
  }
  if (!Number.isFinite(annualRate) || annualRate < limits.annualRate.min || annualRate > limits.annualRate.max) {
    throw new RangeError('Annual interest rate is outside the supported range.')
  }
  if (!Number.isInteger(months) || months < limits.months.min || months > limits.months.max) {
    throw new RangeError('Tenure must be a supported whole number of months.')
  }

  const monthlyRate = annualRate / 1200
  if (monthlyRate === 0) {
    return { monthlyPayment: principal / months, totalInterest: 0, totalRepayment: principal }
  }

  // Using expm1 avoids subtracting nearly equal numbers at small interest rates.
  const monthlyPayment = principal * (monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate)))
  const totalInterest = Math.max(0, monthlyPayment * months - principal)
  return { monthlyPayment, totalInterest, totalRepayment: principal + totalInterest }
}
