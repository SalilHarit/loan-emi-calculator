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
