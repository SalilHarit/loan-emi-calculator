// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import { EmiCalculator } from './EmiCalculator'

afterEach(cleanup)

it('updates the estimate, validates missing input, and resets all fields', async () => {
  const user = userEvent.setup()
  render(<EmiCalculator />)
  const status = screen.getByRole('status')
  const rate = screen.getByRole('textbox', { name: 'Annual interest rate' })
  const tenure = screen.getByRole('textbox', { name: 'Loan tenure' })
  const unit = screen.getByRole('combobox', { name: 'Tenure unit' })

  expect(status).toHaveTextContent('₹10,258.27')
  expect(screen.getByText('₹6,15,495.94')).toBeInTheDocument()

  await user.clear(rate)
  expect(rate).toBeInvalid()
  expect(rate).toHaveAccessibleDescription('Enter an annual rate from 0% to 30%.')
  expect(status).toHaveTextContent('Estimate unavailable')

  await user.type(rate, '0')
  expect(status).toHaveTextContent('₹8,333.33')

  await user.selectOptions(unit, 'months')
  expect(tenure).toHaveValue('60')
  expect(status).toHaveTextContent('₹8,333.33')

  await user.click(screen.getByRole('button', { name: 'Reset calculator' }))
  expect(rate).toHaveValue('8.5')
  expect(tenure).toHaveValue('5')
  expect(unit).toHaveValue('years')
  expect(status).toHaveTextContent('₹10,258.27')
})

it('supports pasted quotes and updates the payment count when the term changes', async () => {
  const user = userEvent.setup()
  render(<EmiCalculator />)
  const amount = screen.getByRole('textbox', { name: 'Loan amount' })
  const tenure = screen.getByRole('textbox', { name: 'Loan tenure' })
  await user.clear(amount)
  await user.paste('₹1,20,000')
  expect(amount).toBeValid()
  expect(screen.getByText('₹1,20,000.00')).toBeInTheDocument()

  await user.clear(tenure)
  await user.type(tenure, '1.5')
  expect(screen.getByText('18 monthly payments')).toBeInTheDocument()
  await user.selectOptions(screen.getByRole('combobox', { name: 'Tenure unit' }), 'months')
  expect(tenure).toHaveValue('18')
  expect(screen.getByText('18 monthly payments')).toBeInTheDocument()
})

it('shows the interest share and the signed difference for a loan 12 months shorter', async () => {
  const user = userEvent.setup()
  render(<EmiCalculator />)
  const comparisonName = { name: '12 months shorter' }
  const comparison = within(screen.getByRole('region', comparisonName))
  expect(screen.getByText('Interest is 18.8% of total repayment.')).toBeInTheDocument()
  expect(comparison.getByText('48 monthly payments at the same amount and rate')).toBeInTheDocument()
  expect(comparison.getByText('+₹2,065.89')).toBeInTheDocument()
  expect(comparison.getByText('-₹23,936.66')).toBeInTheDocument()

  const tenure = screen.getByRole('textbox', { name: 'Loan tenure' })
  await user.selectOptions(screen.getByRole('combobox', { name: 'Tenure unit' }), 'months')
  expect(comparison.getByText('+₹2,065.89')).toBeInTheDocument()
  await user.clear(tenure)
  expect(screen.queryByText(/of total repayment/)).not.toBeInTheDocument()
  expect(screen.queryByRole('region', comparisonName)).not.toBeInTheDocument()

  await user.type(tenure, '12')
  expect(screen.queryByRole('region', comparisonName)).not.toBeInTheDocument()
  await user.clear(tenure)
  await user.type(tenure, '13')
  expect(screen.getByText('1 monthly payment at the same amount and rate')).toBeInTheDocument()

  const rate = screen.getByRole('textbox', { name: 'Annual interest rate' })
  await user.clear(rate)
  await user.type(rate, '0')
  expect(screen.getByText('Interest is 0% of total repayment.')).toBeInTheDocument()
  expect(screen.queryByRole('region', comparisonName)).not.toBeInTheDocument()
})

it('compares independent loans, explains the trade-off, and keeps the entered offers', async () => {
  const user = userEvent.setup()
  render(<EmiCalculator />)
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Compare two loans' }))

  const loanA = within(screen.getByRole('region', { name: 'Loan A details' }))
  const loanB = within(screen.getByRole('region', { name: 'Loan B details' }))
  const results = within(screen.getByRole('region', { name: 'Side-by-side comparison' }))
  expect(results.getAllByText('Same for both loans')).toHaveLength(2)
  expect(screen.getByRole('link', { name: 'View results' })).toHaveAttribute(
    'href',
    '#' + results.getByRole('heading', { name: 'Side-by-side comparison' }).id,
  )

  const termB = loanB.getByRole('textbox', { name: 'Loan tenure' })
  await user.clear(termB)
  expect(results.getByText('Enter valid details for both loans to compare their costs.')).toBeInTheDocument()
  expect(results.getByRole('row', { name: /Monthly EMI ₹10,258.27/ })).toBeInTheDocument()
  await user.type(termB, '4')
  expect(loanA.getByRole('textbox', { name: 'Loan tenure' })).toHaveValue('5')
  expect(results.getByText('Loan A is ₹2,065.88 lower')).toBeInTheDocument()
  expect(results.getByText('Loan B is ₹23,936.66 lower')).toBeInTheDocument()
  expect(results.getByRole('row', { name: /Total repayment ₹6,15,495.94 ₹5,91,559.28/ })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Back to single estimate' }))
  expect(screen.getByRole('status')).toHaveTextContent('₹10,258.27')
  await user.click(screen.getByRole('button', { name: 'Compare two loans' }))
  const reopened = within(screen.getByRole('region', { name: 'Loan B details' }))
  expect(reopened.getByRole('textbox', { name: 'Loan tenure' })).toHaveValue('4')

  const amountB = reopened.getByRole('textbox', { name: 'Loan amount' })
  await user.clear(amountB)
  await user.type(amountB, '400000')
  expect(screen.getByText('The loan amounts differ. Total repayment includes the amount borrowed.')).toBeInTheDocument()
})

it('switches directly to the comparison with reduced motion enabled', async () => {
  const user = userEvent.setup()
  const matchMedia = vi.fn(() => ({ matches: true }))
  const animate = vi.fn()
  const previous = Object.getOwnPropertyDescriptor(Element.prototype, 'animate')
  vi.stubGlobal('matchMedia', matchMedia)
  Object.defineProperty(Element.prototype, 'animate', { configurable: true, value: animate })

  try {
    render(<EmiCalculator />)
    await user.click(screen.getByRole('button', { name: 'Compare two loans' }))
    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
    expect(animate).not.toHaveBeenCalled()
    expect(screen.getByRole('table')).toBeVisible()
  } finally {
    if (previous) Object.defineProperty(Element.prototype, 'animate', previous)
    else Reflect.deleteProperty(Element.prototype, 'animate')
    vi.unstubAllGlobals()
  }
})

it('keeps the default fields and estimate when reset is applied twice', async () => {
  const user = userEvent.setup()
  render(<EmiCalculator />)
  const amount = screen.getByRole('textbox', { name: 'Loan amount' })
  const rate = screen.getByRole('textbox', { name: 'Annual interest rate' })
  const tenure = screen.getByRole('textbox', { name: 'Loan tenure' })
  const unit = screen.getByRole('combobox', { name: 'Tenure unit' })
  const reset = screen.getByRole('button', { name: 'Reset calculator' })

  await user.clear(amount)
  await user.type(amount, '100000')
  await user.clear(rate)
  await user.selectOptions(unit, 'months')
  await user.clear(tenure)
  await user.type(tenure, '24')
  expect(screen.getByRole('status')).toHaveTextContent('Estimate unavailable')

  for (let press = 0; press < 2; press += 1) {
    await user.click(reset)
    expect(amount).toHaveValue('5,00,000')
    expect(rate).toHaveValue('8.5')
    expect(tenure).toHaveValue('5')
    expect(unit).toHaveValue('years')
    expect(screen.getByRole('status')).toHaveTextContent('₹10,258.27')
    expect(screen.getByText('₹6,15,495.94')).toBeInTheDocument()
  }
})

it('keeps the copied loan unchanged when Copy Loan A is applied twice', async () => {
  const user = userEvent.setup()
  render(<EmiCalculator />)
  await user.click(screen.getByRole('button', { name: 'Compare two loans' }))
  const loanA = within(screen.getByRole('region', { name: 'Loan A details' }))
  const loanB = within(screen.getByRole('region', { name: 'Loan B details' }))
  const rateA = loanA.getByRole('textbox', { name: 'Annual interest rate' })
  const rateB = loanB.getByRole('textbox', { name: 'Annual interest rate' })
  const table = screen.getByRole('table')

  await user.clear(rateA)
  await user.type(rateA, '0')
  expect(rateB).toHaveValue('8.5')

  for (let press = 0; press < 2; press += 1) {
    await user.click(loanB.getByRole('button', { name: 'Copy Loan A' }))
    expect(rateB).toHaveValue('0')
    expect(within(table).getByRole('row', { name: /Monthly EMI ₹8,333.33 ₹8,333.33/ })).toBeInTheDocument()
  }

  await user.clear(rateB)
  await user.type(rateB, '5')
  expect(rateA).toHaveValue('0')
})
