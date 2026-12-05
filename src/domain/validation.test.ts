import { expect, it } from 'vitest'
import { validateLoan } from './validation'

const fields = { principal: '500000', annualRate: '8.5', tenure: '5', unit: 'years' } as const

it('converts years to whole months', () => {
  expect(validateLoan({ ...fields, tenure: '1.5' }).loan?.months).toBe(18)
})

it('accepts explicit months and a zero rate', () => {
  expect(validateLoan({ ...fields, annualRate: '0', tenure: '13', unit: 'months' }).loan)
    .toEqual({ principal: 500_000, annualRate: 0, months: 13 })
})

it.each(['', 'five', '0', '1e5', '5000001'])('rejects principal input %j', (principal) => {
  expect(validateLoan({ ...fields, principal }).errors?.principal).toBeTruthy()
})

it.each(['0', '1.01', '31'])('rejects unsupported year value %j', (tenure) => {
  expect(validateLoan({ ...fields, tenure }).errors?.tenure).toBeTruthy()
})

it('rejects a fractional number of months and negative interest', () => {
  expect(validateLoan({ ...fields, annualRate: '-1', tenure: '12.5', unit: 'months' }).errors)
    .toEqual(expect.objectContaining({ annualRate: expect.any(String), tenure: expect.any(String) }))
})

it.each(['500000', '5,00,000', '500,000', '₹ 5,00,000'])('normalizes rupee amount %j', (principal) => {
  expect(validateLoan({ ...fields, principal }).loan?.principal).toBe(500_000)
})

it('rejects malformed digit grouping', () => {
  expect(validateLoan({ ...fields, principal: '50,00' }).errors?.principal).toBeTruthy()
})
