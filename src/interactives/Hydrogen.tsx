import { useEffect, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

const COLOURS = [
  { name: 'Grey hydrogen', dot: '#94a3b8', from: 'Natural gas', co2: 'High CO₂', note: 'Most hydrogen made today.' },
  { name: 'Blue hydrogen', dot: '#3b82f6', from: 'Natural gas + carbon capture', co2: 'Lower CO₂', note: 'Captures some of the CO₂.' },
  { name: 'Green hydrogen', dot: '#22c55e', from: 'Water + renewable electricity', co2: 'Near zero', note: 'The clean one. Splits water using solar or wind power.' },
]

const USES = [
  { emoji: '🌾', name: 'Fertiliser', text: 'Making ammonia for farm fertiliser.' },
  { emoji: '🏗️', name: 'Steel', text: 'Replacing coal when making steel.' },
  { emoji: '🚛', name: 'Heavy transport', text: 'Fuel-cell trucks, buses, ships.' },
  { emoji: '🏭', name: 'Refineries', text: 'Cleaning up oil refining.' },
]

export default function Hydrogen({ level }: InteractiveProps) {
  const [sun, setSun] = useState(80)
  const [h2, setH2] = useState(0)

  useEffect(() => {
    if (sun < 10) return
    const id = setInterval(() => setH2((h) => h + sun / 400), 200)
    return () => clearInterval(id)
  }, [sun])

  const bubbles = Math.round(sun / 15)

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <svg viewBox="0 0 560 250" className="w-full" role="img" aria-label="A solar panel powers an electrolyser that splits water into hydrogen and oxygen">
          <circle cx="60" cy="45" r={18 + sun / 10} fill="#fbbf24" opacity={0.25 + sun / 140} />
          <circle cx="60" cy="45" r="18" fill="#fbbf24" />
          <g transform="translate(30 120) skewX(-15)">
            <rect width="110" height="50" fill="#1d4f8c" stroke="#9cc9f0" strokeWidth="2" />
            {[1, 2, 3].map((k) => <line key={k} x1={k * 27.5} y1="0" x2={k * 27.5} y2="50" stroke="#9cc9f0" />)}
          </g>
          {/* wires */}
          <path d="M150 140 L230 140 L230 70 L300 70" stroke="#ef4444" strokeWidth="4" fill="none" className={sun > 9 ? 'flow-line' : ''} />
          <path d="M150 160 L250 160 L250 90 L420 90 L420 70" stroke="#1c2a24" strokeWidth="4" fill="none" />
          {/* tank */}
          <rect x="270" y="80" width="190" height="140" rx="8" fill="#dff1ff" stroke="#1d5f9c" strokeWidth="3" />
          <rect x="273" y="120" width="184" height="97" fill="#93c5fd" opacity="0.7" />
          {/* electrodes */}
          <rect x="295" y="70" width="10" height="130" fill="#ef4444" />
          <rect x="415" y="70" width="10" height="130" fill="#1c2a24" />
          <text x="300" y="235" textAnchor="middle" fontSize="11" fontWeight="800">O₂ side</text>
          <text x="420" y="235" textAnchor="middle" fontSize="11" fontWeight="800">H₂ side</text>
          {/* bubbles: twice as many H2 as O2 */}
          {Array.from({ length: bubbles }).map((_, k) => (
            <g key={k}>
              <circle cx={318 + (k % 3) * 6} r="4" fill="#fff" stroke="#ef4444">
                <animate attributeName="cy" values="200;120" dur={`${1.6 + (k % 4) * 0.3}s`} begin={`${k * 0.4}s`} repeatCount="indefinite" />
              </circle>
              {[0, 1].map((j) => (
                <circle key={j} cx={392 + j * 8 + (k % 2) * 4} r="4" fill="#fff" stroke="#16a34a">
                  <animate attributeName="cy" values="200;120" dur={`${1.2 + (k % 3) * 0.3}s`} begin={`${k * 0.3 + j * 0.15}s`} repeatCount="indefinite" />
                </circle>
              ))}
            </g>
          ))}
          <text x="365" y="105" textAnchor="middle" fontSize="13" fontWeight="800">Water (H₂O)</text>
          {/* storage */}
          <rect x="490" y="70" width="50" height="150" rx="25" fill="#f0fdf4" stroke="#16a34a" strokeWidth="3" />
          <rect x="493" y={217 - Math.min(144, (h2 % 100) * 1.44)} width="44" height={Math.min(144, (h2 % 100) * 1.44)} rx="20" fill="#86efac" />
          <text x="515" y="60" textAnchor="middle" fontSize="11" fontWeight="800">H₂ tank</text>
        </svg>
        <label className="mt-2 block">
          <span className="font-bold">☀️ Sunshine on the panel: {sun}%</span>
          <input type="range" min={0} max={100} value={sun} onChange={(e) => setSun(Number(e.target.value))} className="w-full accent-sun-500" />
        </label>
        <p className="mt-2 text-lg">
          Hydrogen made: <strong>{h2.toFixed(1)} units</strong>
          {level !== 'junior' && <span className="text-sm text-muted"> · Notice: two hydrogen bubbles for every oxygen bubble (2H₂O → 2H₂ + O₂)</span>}
        </p>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">What is it for?</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          {USES.map((u) => (
            <div key={u.name} className="rounded-xl bg-black/[0.03] p-3">
              <div className="text-3xl">{u.emoji}</div>
              <div className="font-bold">{u.name}</div>
              <div className="text-sm">{u.text}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm">
          {level === 'junior'
            ? 'Hydrogen is very light and can be stored, then used to power big machines without smoke.'
            : 'Green hydrogen helps industries that are hard to run on electricity alone. India launched its National Green Hydrogen Mission in 2023 to make it at scale.'}
        </p>
      </div>

      {level !== 'junior' && (
        <div className="card p-5">
          <h2 className="text-xl font-bold">The hydrogen "colours"</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {COLOURS.map((c) => (
              <div key={c.name} className="rounded-xl border-2 p-3" style={{ borderColor: c.dot }}>
                <div className="font-bold">{c.name}</div>
                <div className="text-sm">From: {c.from}</div>
                <div className="text-sm font-bold">{c.co2}</div>
                <div className="text-sm text-muted">{c.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
