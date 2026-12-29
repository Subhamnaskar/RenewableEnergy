import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { sunHeight } from '../lib/solarDay'

const KWH_PER_HOUR = 3.3 // home charger
const HOURS = 4

/** Illustrative time-of-day tariff in ₹ per unit. */
function tariff(h: number) {
  if (h >= 9 && h < 17) return 5
  if (h >= 17 && h < 23) return 9
  return 7
}

export default function EVCharging({ level }: InteractiveProps) {
  const [start, setStart] = useState(19)
  const [v2g, setV2g] = useState(false)

  const hours = Array.from({ length: HOURS }, (_, k) => (start + k) % 24)
  const cost = hours.reduce((s, h) => s + tariff(h) * KWH_PER_HOUR, 0)
  const solarShare = hours.reduce((s, h) => s + sunHeight(h), 0) / HOURS
  const v2gEarn = v2g ? 2 * 5 * 9 : 0 // 2 h × 5 kW back to the grid at peak price

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-xl font-bold">🚗 When should the car charge?</h2>
        <p className="text-sm text-muted">The car needs 4 hours on a home charger. Move the start time.</p>
        <div className="mt-4 grid grid-cols-12 gap-0.5 sm:grid-cols-24">
          {Array.from({ length: 24 }, (_, h) => {
            const on = hours.includes(h)
            const t = tariff(h)
            return (
              <button
                key={h}
                onClick={() => setStart(h)}
                title={`${h}:00, ₹${t}/unit`}
                className={`flex h-16 flex-col items-center justify-end rounded-md text-[10px] font-bold ${on ? 'ring-2 ring-leaf-600' : ''}`}
                style={{ background: t === 5 ? 'rgba(251,191,36,0.22)' : t === 9 ? 'rgba(248,113,113,0.22)' : 'rgba(148,163,184,0.16)' }}
              >
                {sunHeight(h) > 0.2 && <span>☀️</span>}
                {on && <span>🔌</span>}
                <span>{h}</span>
              </button>
            )
          })}
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-xs font-bold">
          <span className="chip bg-sun-100">Daytime ₹5/unit</span>
          <span className="chip bg-red-100">Evening peak ₹9/unit</span>
          <span className="chip bg-black/10">Night ₹7/unit</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-black/[0.03] p-3"><div className="text-sm font-bold text-muted">Charging</div><div className="font-display text-xl font-extrabold">{hours[0]}:00 – {(start + HOURS) % 24}:00</div></div>
          <div className="rounded-xl bg-sun-100 p-3"><div className="text-sm font-bold text-muted">Cost</div><div className="font-display text-xl font-extrabold">₹{Math.round(cost)}</div></div>
          <div className="rounded-xl bg-leaf-50 p-3"><div className="text-sm font-bold text-muted">Sunshine while charging</div><div className="font-display text-xl font-extrabold">{Math.round(solarShare * 100)}%</div></div>
        </div>
        <p className="mt-3 font-bold">
          {solarShare > 0.6 ? '🌞 Great! Charging at midday uses cheap solar power and helps flatten the duck curve.' : tariff(start) === 9 ? '😬 Charging at the evening peak is the most expensive and adds to the busiest time for the grid.' : 'Try charging in the middle of the day!'}
        </p>
      </div>

      {level !== 'junior' && (
        <div className="card p-5">
          <h2 className="text-xl font-bold">🔁 Vehicle-to-grid (V2G)</h2>
          <label className="mt-2 flex items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-leaf-600" checked={v2g} onChange={(e) => setV2g(e.target.checked)} />
            <span>Let the parked car send power back to the grid for 2 evening hours</span>
          </label>
          {v2g && (
            <p className="pop mt-3 rounded-xl bg-leaf-100 p-3">
              The car gives back about 10 units when power is scarce. At the peak price that could earn about <strong>₹{v2gEarn}</strong>, and it helps the grid avoid firing up an extra power plant.
              {level === 'senior' && ' (Illustrative: V2G needs a bidirectional charger and supportive tariffs, which are still being piloted.)'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
