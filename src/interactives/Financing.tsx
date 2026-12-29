import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

type Model = 'cash' | 'loan' | 'ppa' | 'resco'

const MODELS: Record<Model, { name: string; emoji: string; pays: string; owns: string; suits: string; junior: string }> = {
  cash: { name: 'Self-owned (cash)', emoji: '💵', pays: 'Customer', owns: 'Customer', suits: 'Homes with savings', junior: 'You buy it with your own money. It\'s all yours!' },
  loan: { name: 'Loan', emoji: '🏦', pays: 'Bank, repaid by customer', owns: 'Customer', suits: 'Homes and small businesses', junior: 'A bank lends you the money, and you pay it back bit by bit from your savings.' },
  ppa: { name: 'PPA', emoji: '📝', pays: 'Developer', owns: 'Developer, for the contract term', suits: 'Large commercial users', junior: 'A company builds it on your roof and sells you the power cheaply.' },
  resco: { name: 'RESCO / OPEX', emoji: '🔧', pays: 'Developer', owns: 'Developer; customer pays per unit or a fee', suits: 'Businesses avoiding up-front cost', junior: 'A company owns and looks after it. You just pay for what you use.' },
}

const CASES: { who: string; emoji: string; best: Model[]; why: string }[] = [
  { who: 'Grandma has savings and wants the biggest saving over 25 years.', emoji: '👵', best: ['cash'], why: 'Paying cash avoids interest, so she keeps all the savings.' },
  { who: 'A family has no savings but a steady salary.', emoji: '👨‍👩‍👧', best: ['loan'], why: 'A loan spreads the cost; savings on the bill help pay the EMI.' },
  { who: 'A big factory wants solar but no up-front cost and no maintenance work.', emoji: '🏭', best: ['ppa', 'resco'], why: 'A developer pays, owns and maintains it; the factory buys cheaper power.' },
  { who: 'A shop owner wants to own the system but has only a little cash.', emoji: '🏪', best: ['loan'], why: 'A loan lets them own it while paying gradually.' },
]

export default function Financing({ level }: InteractiveProps) {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<Model | null>(null)
  const c = CASES[i]

  return (
    <div className="space-y-4">
      <div className="card overflow-x-auto p-5">
        <h2 className="text-xl font-bold">Four ways to pay for solar</h2>
        {level === 'junior' ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {(Object.keys(MODELS) as Model[]).map((m) => (
              <div key={m} className="rounded-xl bg-black/[0.03] p-3"><div className="text-3xl">{MODELS[m].emoji}</div><div className="font-bold">{MODELS[m].name}</div><div className="text-sm">{MODELS[m].junior}</div></div>
            ))}
          </div>
        ) : (
          <table className="mt-3 w-full min-w-[560px] text-left text-sm">
            <thead className="text-muted"><tr><th className="p-2">Model</th><th className="p-2">Who pays up front</th><th className="p-2">Who owns the system</th><th className="p-2">Suits</th></tr></thead>
            <tbody>
              {(Object.keys(MODELS) as Model[]).map((m) => (
                <tr key={m} className="border-t border-black/5">
                  <td className="p-2 font-bold">{MODELS[m].emoji} {MODELS[m].name}</td>
                  <td className="p-2">{MODELS[m].pays}</td>
                  <td className="p-2">{MODELS[m].owns}</td>
                  <td className="p-2">{MODELS[m].suits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">🎯 Which model fits?</h2>
        {i >= CASES.length ? (
          <div className="pop mt-2 text-center">
            <div className="text-5xl">🎉</div>
            <p className="font-bold">All customers advised!</p>
            <button className="btn-ghost mt-2" onClick={() => { setI(0); setPicked(null) }}>Start again</button>
          </div>
        ) : (
          <>
            <p className="mt-2 text-lg"><span className="text-2xl">{c.emoji}</span> {c.who}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(MODELS) as Model[]).map((m) => (
                <button
                  key={m}
                  disabled={!!picked}
                  onClick={() => setPicked(m)}
                  className={`btn border-2 ${picked && c.best.includes(m) ? 'border-leaf-500 bg-leaf-50' : picked === m ? 'border-sun-500 bg-sun-100' : 'border-black/10 bg-white'}`}
                >
                  {MODELS[m].emoji} {MODELS[m].name}
                </button>
              ))}
            </div>
            {picked && (
              <div className={`pop mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 ${c.best.includes(picked) ? 'bg-leaf-100' : 'bg-sun-100'}`}>
                <span><strong>{c.best.includes(picked) ? '👍 Good advice!' : 'Hmm, not the best fit.'}</strong> {c.why}</span>
                <button className="btn-primary" onClick={() => { setI(i + 1); setPicked(null) }}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
