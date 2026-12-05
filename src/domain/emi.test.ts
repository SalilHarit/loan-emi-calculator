import { describe, expect, it } from 'vitest'
import { calculateEmi } from './emi'

describe('calculateEmi', () => {
  it('calculates the fixed-rate reference loan without rounding intermediate amounts', () => {
    const result = calculateEmi({ principal: 500_000, annualRate: 8.5, months: 60 })
    expect(result.monthlyPayment).toBeCloseTo(10_258.2656635256, 8)
    expect(result.totalInterest).toBeCloseTo(115_495.94, 2)
    expect(result.totalRepayment).toBeCloseTo(615_495.94, 2)
  })

  it('divides principal into equal instalments at zero interest', () => {
    expect(calculateEmi({ principal: 120_000, annualRate: 0, months: 12 })).toEqual({
      monthlyPayment: 10_000,
      totalInterest: 0,
      totalRepayment: 120_000,
    })
  })

  it('remains finite as the rate approaches zero', () => {
    const result = calculateEmi({ principal: 500_000, annualRate: 1e-12, months: 60 })
    expect(result.monthlyPayment).toBeCloseTo(500_000 / 60, 8)
    expect(result.totalInterest).toBeGreaterThanOrEqual(0)
  })

  it.each([
    { principal: 0 },
    { principal: 5_000_001 },
    { principal: Infinity },
    { annualRate: -1 },
    { annualRate: NaN },
    { months: 0 },
    { months: 12.5 },
  ])('rejects unsupported values %o', (invalid) => {
    expect(() => calculateEmi({ principal: 500_000, annualRate: 8.5, months: 60, ...invalid })).toThrow(RangeError)
  })
})

describe('repayment reliability', () => {
  it('returns the same estimate on repeated calls without mutating the input', () => {
    const loan = Object.freeze({ principal: 500_000, annualRate: 8.5, months: 60 })
    const firstEstimate = calculateEmi(loan)

    expect(calculateEmi(loan)).toEqual(firstEstimate)
    calculateEmi({ ...loan, months: 48 })
    expect(calculateEmi(loan)).toEqual(firstEstimate)
  })

  it.each([
    { principal: 10_000, annualRate: 0, months: 1 },
    { principal: 10_000, annualRate: 30, months: 360 },
    { principal: 5_000_000, annualRate: 0, months: 360 },
    { principal: 5_000_000, annualRate: 30, months: 1 },
    { principal: 5_000_000, annualRate: 30, months: 360 },
    { principal: 5_000_000, annualRate: 1e-12, months: 360 },
  ])('returns finite payments and reconciled totals for %o', (loan) => {
    const { monthlyPayment, totalInterest, totalRepayment } = calculateEmi(loan)

    expect(Number.isFinite(monthlyPayment)).toBe(true)
    expect(Number.isFinite(totalInterest)).toBe(true)
    expect(Number.isFinite(totalRepayment)).toBe(true)
    expect(monthlyPayment).toBeGreaterThan(0)
    expect(totalInterest).toBeGreaterThanOrEqual(0)
    expect(totalRepayment).toBeCloseTo(monthlyPayment * loan.months, 6)
    expect(totalRepayment).toBeCloseTo(loan.principal + totalInterest, 6)
  })

  it('repays the reference principal in full under a monthly balance calculation', () => {
    const loan = { principal: 500_000, annualRate: 8.5, months: 60 }
    const estimate = calculateEmi(loan)
    let balance = loan.principal
    let accruedInterest = 0

    for (let month = 0; month < loan.months; month += 1) {
      const interest = balance * loan.annualRate / 1200
      accruedInterest += interest
      balance += interest - estimate.monthlyPayment
    }

    expect(balance).toBeCloseTo(0, 6)
    expect(accruedInterest).toBeCloseTo(estimate.totalInterest, 6)
  })

  it('reduces the monthly payment and increases total interest for a longer term', () => {
    const loan = { principal: 500_000, annualRate: 8.5, months: 48 }
    const shorter = calculateEmi(loan)
    const longer = calculateEmi({ ...loan, months: 60 })

    expect(longer.monthlyPayment).toBeLessThan(shorter.monthlyPayment)
    expect(longer.totalInterest).toBeGreaterThan(shorter.totalInterest)
  })
})
