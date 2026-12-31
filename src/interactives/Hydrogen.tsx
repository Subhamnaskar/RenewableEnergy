import { useEffect, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { Dots, useStillIfAsked } from './motion'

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
  const on = sun >= 10
  const pace = 5 - sun / 33
  const empty = 164 * (1 - Math.min(100, h2) / 100)
  const svg = useStillIfAsked()

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <svg ref={svg} viewBox="789 472 727 225" className="block w-full rounded-xl" role="img" aria-label="A solar panel powers an electrolyser that splits water into hydrogen and oxygen">
          <defs>
            <radialGradient id="h2-sun"><stop offset="0.4" stopColor="#ffd84a" stopOpacity="0.8" /><stop offset="1" stopColor="#ffc02e" stopOpacity="0" /></radialGradient>
            <clipPath id="h2-tank"><rect x="1430" y="518" width="58" height="164" rx="29" /></clipPath>
          </defs>
          <image href="/ui/hydrogen.webp" x="789" y="472" width="727" height="225" />
          <g opacity={sun / 100}>
            <circle cx="874" cy="525" r="66" fill="url(#h2-sun)">
              <animate attributeName="r" values="58;76;58" dur="3s" repeatCount="indefinite" />
            </circle>
            {on && [[850, 566, 838, 640], [880, 568, 880, 640], [905, 560, 930, 630]].map(([a, b, c, d]) => (
              <Dots key={a} path={`M${a} ${b} L${c} ${d}`} n={3} dur={1.8} r={4} fill="#fff" stroke="#ff9d00" />
            ))}
          </g>

          {/* wires: the red one feeds the oxygen rod, the black one comes back from the hydrogen rod */}
          <g fill="none" strokeWidth="6" strokeLinejoin="round">
            <path d="M980 597 H1064 V492 H1327 V520" stroke="#1f2937" />
            <path d="M969 630 H1095 V508 H1161 V520" stroke="#e11d1d" />
          </g>
          {on && (
            <g key={sun}>
              <Dots path="M969 630 H1095 V508 H1161 V520" n={7} dur={pace} r={3.5} fill="#ffe27a" />
              <Dots path="M1327 520 V492 H1064 V597 H980" n={9} dur={pace * 1.4} r={3.5} fill="#ffe27a" />
            </g>
          )}

          {/* bubbles: twice as many H2 as O2 */}
          {Array.from({ length: bubbles }).map((_, k) => (
            <g key={k} fill="#fff" fillOpacity="0.85" strokeWidth="2">
              {[{ x: 1184 + (k % 3) * 13, c: '#e11d1d', t: 2.4 + (k % 4) * 0.3, b: k * 0.55 }, { x: 1266 + (k % 4) * 12, c: '#0f9d58', t: 1.9 + (k % 3) * 0.3, b: k * 0.45 }, { x: 1272 + ((k + 2) % 4) * 11, c: '#0f9d58', t: 2.1 + (k % 3) * 0.3, b: k * 0.45 + 0.25 }].map((q, j) => (
                <circle key={j} cx={q.x} r={5 + ((k + j) % 2)} stroke={q.c}>
                  <animate attributeName="cy" values="656;582" dur={`${q.t}s`} begin={`${-q.b}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0;1;1;0" dur={`${q.t}s`} begin={`${-q.b}s`} repeatCount="indefinite" />
                </circle>
              ))}
            </g>
          ))}

          {/* hydrogen pipe and the tank filling up */}
          <path d="M1350 566 V554 H1430" fill="none" stroke="#0b6b36" strokeWidth="8" strokeLinejoin="round" />
          <path d="M1350 566 V554 H1430" fill="none" stroke="#4fd67f" strokeWidth="4" strokeLinejoin="round" />
          {on && <Dots path="M1350 566 V554 H1430" n={4} dur={1.8} r={3.5} fill="#fff" stroke="#0f9d58" />}
          <rect x="1428" y="518" width="62" height={empty} fill="#eafaf0" opacity="0.88" clipPath="url(#h2-tank)" />

          <rect x="1133" y="673" width="228" height="22" rx="7" fill="#dfeefa" />
          <g fontWeight="800" fill="#141414" textAnchor="middle" fontSize="17">
            <text x="1246" y="558">Water (H₂O)</text>
            <text x="1168" y="690">O₂ side</text>
            <text x="1326" y="690">H₂ side</text>
            <text x="1459" y="505">H₂ tank</text>
          </g>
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
