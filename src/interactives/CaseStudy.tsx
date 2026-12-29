import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { inr } from '../lib/finance'

/** A 100 kW factory rooftop, financed three ways. Illustrative numbers. */
const OPTIONS = [
  { id: 'cash', name: 'Pay cash', emoji: '💵', upfront: 4500000, yearly: 1460000, payback: 3.1, risk: 'Factory carries all performance risk', cash: 'Big outflow in year 1, then strong savings' },
  { id: 'loan', name: 'Bank loan (80%)', emoji: '🏦', upfront: 900000, yearly: 640000, payback: 1.4, risk: 'Factory carries performance risk plus debt', cash: 'Small down payment; savings cover the EMI' },
  { id: 'resco', name: 'RESCO / PPA', emoji: '🔧', upfront: 0, yearly: 730000, payback: 0, risk: 'Developer carries performance risk', cash: 'No outflow; saves from day one, but smaller savings' },
] as const

type Crit = 'payback' | 'risk' | 'cash'
const CRITERIA: { id: Crit; label: string; best: string; why: string }[] = [
  { id: 'payback', label: 'Fastest payback on money spent', best: 'loan', why: 'With a loan the factory only puts in a little cash, so its own money comes back fastest. (RESCO has no payback because nothing is spent.)' },
  { id: 'risk', label: 'Lowest risk for the factory', best: 'resco', why: 'The developer owns and maintains the system, so if output is low, it is their problem.' },
  { id: 'cash', label: 'Best cash flow in year 1', best: 'resco', why: 'No up-front cost and savings start immediately.' },
]

export default function CaseStudy({ level }: InteractiveProps) {
  const [answers, setAnswers] = useState<Partial<Record<Crit, string>>>({})
  const allDone = CRITERIA.every((c) => answers[c.id])

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-xl font-bold">🏭 Sharma Textiles wants a 100 kW rooftop</h2>
        <p className="mt-1">It costs about {inr(4500000)} and saves about 1.46 lakh units of grid power a year at ₹10 per unit. Three ways to finance it:</p>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {OPTIONS.map((o) => (
            <div key={o.id} className="rounded-xl bg-black/[0.03] p-3">
              <div className="text-3xl">{o.emoji}</div>
              <div className="font-bold">{o.name}</div>
              <ul className="mt-1 space-y-0.5 text-sm">
                <li>Up front: <strong>{inr(o.upfront)}</strong></li>
                <li>Net saving / year: <strong>{inr(o.yearly)}</strong></li>
                {level !== 'junior' && <li>Payback: <strong>{o.payback ? `${o.payback} yrs` : 'none needed'}</strong></li>}
                <li className="text-muted">{o.risk}</li>
                <li className="text-muted">{o.cash}</li>
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">Rank them: which option wins on…</h2>
        <div className="mt-3 space-y-4">
          {CRITERIA.map((c) => {
            const a = answers[c.id]
            return (
              <div key={c.id}>
                <div className="font-bold">{c.label}</div>
                <div className="mt-1 flex flex-wrap gap-2">
                  {OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      disabled={!!a}
                      onClick={() => setAnswers((s) => ({ ...s, [c.id]: o.id }))}
                      className={`btn border-2 py-1.5 ${a && o.id === c.best ? 'border-leaf-500 bg-leaf-50' : a === o.id ? 'border-sun-500 bg-sun-100' : 'border-black/10 bg-white'}`}
                    >
                      {o.emoji} {o.name}
                    </button>
                  ))}
                </div>
                {a && <p className="pop mt-1 text-sm">{a === c.best ? '✅ ' : '💡 '}{c.why}</p>}
              </div>
            )
          })}
        </div>
        {allDone && (
          <p className="pop mt-4 rounded-xl bg-sky-100 p-3">
            <strong>There's no single right answer.</strong> A factory with spare cash might pay outright for the biggest lifetime saving; one that wants zero hassle might pick RESCO. Good advice depends on what the customer cares about most.
          </p>
        )}
      </div>
      <p className="text-xs text-muted">Illustrative numbers for teaching. Loan figures assume 80% financing; the yearly saving shown is after EMI.</p>
    </div>
  )
}
