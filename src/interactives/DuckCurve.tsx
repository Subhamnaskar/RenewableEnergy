import { useState } from 'react'
import { Area, ComposedChart, CartesianGrid, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { InteractiveProps } from '../pages/LessonPage'
import { sunHeight } from '../lib/solarDay'

const PEAK_DEMAND = 100

function curve(share: number) {
  // share = solar energy as a fraction of daily demand; scale midday solar accordingly
  const demand = Array.from({ length: 25 }, (_, h) => 55 + 15 * Math.exp(-((h - 10) ** 2) / 8) + 40 * Math.exp(-((h - 20) ** 2) / 4))
  const solarShape = Array.from({ length: 25 }, (_, h) => sunHeight(h) ** 1.3)
  const totalDemand = demand.reduce((a, b) => a + b, 0)
  const totalShape = solarShape.reduce((a, b) => a + b, 0)
  const k = (share * totalDemand) / totalShape
  return demand.map((d, h) => {
    const solar = solarShape[h] * k
    return { h: `${h}:00`, demand: Math.round(d), solar: Math.round(solar), net: Math.round(Math.max(0, d - solar)) }
  })
}

export default function DuckCurve({ level }: InteractiveProps) {
  const [share, setShare] = useState(0.2)
  const data = curve(share)
  const middayMin = Math.min(...data.slice(10, 16).map((d) => d.net))
  const eveningMax = Math.max(...data.slice(17, 23).map((d) => d.net))
  const ramp = eveningMax - middayMin

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <label className="block">
          <span className="font-bold">☀️ Solar share of the day's electricity: {Math.round(share * 100)}%</span>
          <input type="range" min={0} max={0.5} step={0.05} value={share} onChange={(e) => setShare(Number(e.target.value))} className="w-full accent-sun-500" />
        </label>
        <div className="mt-3 h-80">
          <ResponsiveContainer>
            <ComposedChart data={data} margin={{ right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" />
              <XAxis interval="equidistantPreserveStart" minTickGap={14} dataKey="h" />
              <YAxis domain={[0, PEAK_DEMAND + 10]} unit=" GW" width={78} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="solar" name="Solar" stroke="#f59e0b" fill="#f59e0b44" />
              <Line type="monotone" dataKey="demand" name="Total demand" stroke="#94a3b8" strokeWidth={2} strokeDasharray="6 4" dot={false} />
              <Line type="monotone" dataKey="net" name="Net demand (left for other plants) 🦆" stroke="#2f8fe0" strokeWidth={4} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card p-4"><div className="text-sm font-bold text-muted">Midday low</div><div className="font-display text-2xl font-extrabold">{middayMin} GW</div></div>
        <div className="card p-4"><div className="text-sm font-bold text-muted">Evening peak</div><div className="font-display text-2xl font-extrabold">{eveningMax} GW</div></div>
        <div className={`card p-4 ${ramp > 50 ? 'bg-red-50' : ''}`}><div className="text-sm font-bold text-muted">Evening ramp ("duck's neck")</div><div className="font-display text-2xl font-extrabold">{ramp} GW</div></div>
      </div>
      <div className="card p-5">
        <h2 className="text-xl font-bold">🦆 Why a duck?</h2>
        <p className="mt-1">
          {level === 'junior'
            ? 'Slide the sun up! The blue line dips at lunchtime when the sun shines, then shoots up in the evening. It looks like a duck: a fat belly and a tall neck.'
            : 'At midday, solar pushes net demand down (the belly). In the evening, when solar fades and demand rises, other sources must ramp up quickly (the neck). More solar makes the neck steeper.'}
        </p>
        {level !== 'junior' && (
          <p className="mt-2 text-sm text-muted">How to tame the duck: store midday solar in batteries or pumped hydro, shift flexible use (water pumps, EV charging) to midday, and share power between regions.</p>
        )}
      </div>
    </div>
  )
}
