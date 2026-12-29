import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { inr } from '../lib/finance'

const START = 100
const CAP = 70

const ACTIONS = [
  { id: 'solar', emoji: '☀️', name: 'Put solar on the factory roof', cut: 15, cost: 900000, note: 'Pays back through lower bills' },
  { id: 'motors', emoji: '⚙️', name: 'Swap old motors for efficient ones', cut: 10, cost: 400000, note: 'Saves electricity every day' },
  { id: 'boiler', emoji: '🔥', name: 'Switch the boiler from coal to biomass', cut: 12, cost: 700000, note: 'Needs a steady supply of farm waste' },
  { id: 'recs', emoji: '📜', name: 'Buy renewable energy certificates (RECs)', cut: 8, cost: 250000, note: 'Proof of renewable power bought elsewhere' },
]

export default function CarbonMarket({ level }: InteractiveProps) {
  const [chosen, setChosen] = useState<Set<string>>(new Set())
  const [credits, setCredits] = useState(0)
  const price = 2000 // ₹ per tonne, illustrative

  const toggle = (id: string) => setChosen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const picked = ACTIONS.filter((a) => chosen.has(a.id))
  const cut = picked.reduce((s, a) => s + a.cut, 0)
  const emissions = START - cut
  const cost = picked.reduce((s, a) => s + a.cost, 0) + credits * price
  const covered = emissions - credits <= CAP
  const hasRealCuts = cut >= 20

  return (
    <div className="space-y-4">
      <div className="card bg-sky-100 p-5">
        <h2 className="text-xl font-bold">🏭 You run a factory</h2>
        <p className="mt-1">
          {level === 'junior'
            ? `Your factory puts out ${START} tonnes of CO₂ a year. The rule says you may only put out ${CAP}. Choose ways to cut it!`
            : `Your factory emits ${START} t CO₂ a year. A new cap allows ${CAP} t. Cut emissions, or buy carbon credits from others who cut more than they had to. Credits cost ${inr(price)} per tonne.`}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {ACTIONS.map((a) => (
          <button key={a.id} onClick={() => toggle(a.id)} className={`card p-4 text-left transition ${chosen.has(a.id) ? 'ring-4 ring-leaf-500' : 'hover:-translate-y-0.5'}`}>
            <div className="flex items-center gap-2"><span className="text-3xl">{a.emoji}</span><span className="font-bold">{a.name}</span></div>
            <div className="mt-2 flex flex-wrap gap-2 text-sm font-bold">
              <span className="chip bg-leaf-100 py-1 text-leaf-700">−{a.cut} t CO₂</span>
              <span className="chip bg-black/5 py-1">{inr(a.cost)}</span>
            </div>
            <div className="mt-1 text-sm text-muted">{a.note}</div>
          </button>
        ))}
      </div>

      {level !== 'junior' && (
        <div className="card p-5">
          <label className="block">
            <span className="font-bold">🪙 Carbon credits bought: {credits} t</span>
            <input type="range" min={0} max={40} value={credits} onChange={(e) => setCredits(Number(e.target.value))} className="w-full accent-sky-500" />
          </label>
        </div>
      )}

      <div className="card p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-black/[0.03] p-3"><div className="text-sm font-bold text-muted">Emissions now</div><div className="font-display text-2xl font-extrabold">{emissions} t</div></div>
          <div className="rounded-xl bg-black/[0.03] p-3"><div className="text-sm font-bold text-muted">Total spend</div><div className="font-display text-2xl font-extrabold">{inr(cost)}</div></div>
          <div className={`rounded-xl p-3 ${covered ? 'bg-leaf-100' : 'bg-red-50'}`}><div className="text-sm font-bold text-muted">Within the cap?</div><div className="font-display text-2xl font-extrabold">{covered ? '✅ Yes' : '❌ Not yet'}</div></div>
        </div>
        <div className="mt-3 h-4 overflow-hidden rounded-full bg-black/10">
          <div className="h-full rounded-full bg-gradient-to-r from-leaf-500 to-sun-400 transition-all" style={{ width: `${Math.max(0, emissions - credits)}%` }} />
        </div>
        <div className="mt-1 text-right text-xs font-bold text-muted">cap at {CAP} t</div>
        {covered && (
          <p className="pop mt-3 rounded-xl bg-leaf-50 p-3">
            {hasRealCuts
              ? '🌟 Great ESG report! You met the cap mostly by really cutting emissions.'
              : '🤔 You met the cap, but mostly by buying credits or certificates. Investors reading your ESG report may ask what you are doing to cut your own emissions.'}
          </p>
        )}
      </div>

      {level !== 'junior' && (
        <div className="card p-5">
          <h2 className="text-xl font-bold">Key terms</h2>
          <ul className="mt-2 space-y-1">
            <li>📜 <strong>REC:</strong> tradable proof that 1 MWh of renewable power was generated.</li>
            <li>🪙 <strong>Carbon market:</strong> emission cuts are priced and traded. India is building a national carbon market.</li>
            <li>📊 <strong>ESG reporting:</strong> listed companies disclose their environmental, social and governance performance.</li>
          </ul>
        </div>
      )}
    </div>
  )
}
