import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { inr, suryaGharSubsidy } from '../lib/finance'

const SCHEMES = [
  { emoji: '🏠', name: 'PM Surya Ghar: Muft Bijli Yojana', for: 'Homes', what: 'Subsidy for home rooftop solar, plus easy-to-get loans. Launched in 2024.' },
  { emoji: '🌾', name: 'PM-KUSUM', for: 'Farmers', what: 'Support for solar irrigation pumps and small solar plants on farmland.' },
  { emoji: '📜', name: 'Net metering rules', for: 'Everyone with rooftop solar', what: 'Set by each state regulator: how exported units are credited on your bill.' },
  { emoji: '🧾', name: 'Tax benefits', for: 'Businesses', what: 'Businesses can claim depreciation on solar equipment, lowering their tax.' },
]

export default function Subsidies({ level }: InteractiveProps) {
  const [kw, setKw] = useState(3)
  const [cost, setCost] = useState(60000)
  const subsidy = suryaGharSubsidy(kw)
  const total = kw * cost

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {SCHEMES.map((s) => (
          <div key={s.name} className="card p-4">
            <div className="text-3xl">{s.emoji}</div>
            <div className="font-display text-lg font-bold">{s.name}</div>
            <div className="chip mt-1 bg-leaf-100 text-leaf-700">For: {s.for}</div>
            <p className="mt-2 text-sm">{s.what}</p>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">🧮 Subsidy calculator (PM Surya Ghar, homes)</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <label>
            <span className="text-sm font-bold">System size: {kw} kW</span>
            <input type="range" min={1} max={10} step={0.5} value={kw} onChange={(e) => setKw(Number(e.target.value))} className="w-full accent-leaf-600" />
          </label>
          <label>
            <span className="text-sm font-bold">Installer price: {inr(cost)} per kW</span>
            <input type="range" min={40000} max={90000} step={1000} value={cost} onChange={(e) => setCost(Number(e.target.value))} className="w-full accent-sun-500" />
          </label>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-black/[0.03] p-3"><div className="text-sm font-bold text-muted">Full price</div><div className="font-display text-xl font-extrabold">{inr(total)}</div></div>
          <div className="rounded-xl bg-leaf-100 p-3"><div className="text-sm font-bold text-muted">Subsidy</div><div className="font-display text-xl font-extrabold text-leaf-700">− {inr(subsidy)}</div></div>
          <div className="rounded-xl bg-sun-100 p-3"><div className="text-sm font-bold text-muted">Family pays</div><div className="font-display text-xl font-extrabold">{inr(total - subsidy)}</div></div>
        </div>
        {level !== 'junior' && (
          <p className="mt-3 text-sm">
            Rule used: ₹30,000 per kW for the first 2 kW, ₹18,000 for the 3rd kW, capped at ₹78,000 in total.
            {kw > 3 && ' Above 3 kW, the subsidy stays at the cap.'}
          </p>
        )}
        <p className="mt-2 text-xs text-muted">Scheme details change. Always check the official PM Surya Ghar portal and your state DISCOM before relying on these numbers.</p>
      </div>
    </div>
  )
}
