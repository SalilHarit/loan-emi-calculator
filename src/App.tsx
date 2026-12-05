import { Calculator, ChevronDown, LockKeyhole } from 'lucide-react'
import { EmiCalculator } from './components/EmiCalculator/EmiCalculator'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#calculator">Skip to calculator</a>
      <main className="page">
        <header className="intro">
          <span className="tool-mark" aria-hidden="true"><Calculator size={23} strokeWidth={1.65} /></span>
          <div>
            <h1>Loan EMI Calculator</h1>
            <p>Compare monthly payments and the total cost of borrowing.</p>
          </div>
        </header>
        <div id="calculator" tabIndex={-1}><EmiCalculator /></div>
        <footer className="estimate-notes">
          <div>
            <p>Estimates assume a fixed annual rate and monthly payments. Fees and other charges are excluded.</p>
            <details>
              <summary>
                How the estimate works <ChevronDown aria-hidden="true" size={16} />
              </summary>
              <p>Each monthly payment covers interest on the outstanding balance and repays part of the amount borrowed. At 0% interest, the amount borrowed is divided equally across the payment term.</p>
            </details>
          </div>
          <p className="privacy-note">
            <LockKeyhole aria-hidden="true" size={17} />
            <span>Calculations run in your browser. The calculator never sends or saves your loan details.</span>
          </p>
        </footer>
      </main>
    </>
  )
}
