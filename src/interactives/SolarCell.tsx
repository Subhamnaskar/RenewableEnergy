import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

const LOOP = 'M280 228 H460 V80 H250 V200'
const PANEL_WATTS = 400

export default function SolarCell({ level }: InteractiveProps) {
  const [sun, setSun] = useState(80)
  const [cloud, setCloud] = useState(false)
  const light = cloud ? sun * 0.25 : sun
  const electrons = Math.round(light / 12)
  const dur = light > 0 ? Math.max(1.2, 6 - light / 22) : 0

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden p-0">
        <svg viewBox="0 0 520 280" className="w-full" style={{ background: `color-mix(in srgb, #dff1ff ${Math.min(100, light * 1.4)}%, #3b4a5c)` }} role="img" aria-label="Sunlight hits a solar panel and lights a bulb">
          {/* sun */}
          <circle cx="90" cy="60" r={24 + light / 8} fill="#fbbf24" opacity={0.3 + light / 140} />
          <circle cx="90" cy="60" r="24" fill="#fbbf24" />
          {/* light rays */}
          {light > 0 &&
            [0, 1, 2, 3].map((k) => (
              <line
                key={k}
                x1={100 + k * 10}
                y1={80}
                x2={80 + k * 55}
                y2={200}
                stroke="#fbbf24"
                strokeWidth={2 + light / 30}
                opacity={light / 100}
                className="flow-line"
              />
            ))}
          {/* cloud */}
          {cloud && (
            <g className="pop" fill="#f1f5f9" stroke="#cbd5e1">
              <ellipse cx="130" cy="110" rx="60" ry="22" />
              <ellipse cx="100" cy="98" rx="30" ry="20" />
              <ellipse cx="150" cy="94" rx="34" ry="24" />
            </g>
          )}
          {/* wires */}
          <path d={LOOP} stroke="#475569" strokeWidth="5" fill="none" strokeLinejoin="round" />
          {/* electrons */}
          {light > 0 &&
            Array.from({ length: electrons }).map((_, k) => (
              <circle key={`${k}-${dur}`} r="5" fill="#2f8fe0" stroke="#fff" strokeWidth="1.5">
                <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={LOOP} begin={`${(-k * dur) / electrons}s`} />
              </circle>
            ))}
          {/* bulb */}
          <circle cx="390" cy="58" r={18 + light / 5} fill="#fde047" opacity={light / 160} />
          <circle cx="390" cy="58" r="18" fill={light > 5 ? '#fde047' : '#e5e7eb'} stroke="#a16207" strokeWidth="2" />
          <rect x="382" y="74" width="16" height="10" fill="#94a3b8" />
          {/* panel */}
          <g>
            <rect x="30" y="200" width="250" height="44" rx="4" fill="#1d4f8c" stroke="#9cc9f0" strokeWidth="2" />
            {[1, 2, 3, 4].map((k) => (
              <line key={k} x1={30 + k * 50} y1="200" x2={30 + k * 50} y2="244" stroke="#9cc9f0" />
            ))}
            <line x1="30" y1="222" x2="280" y2="222" stroke="#9cc9f0" />
            {level !== 'junior' && (
              <>
                <text x="40" y="215" fontSize="10" fill="#fff" fontWeight="700">n-type silicon</text>
                <text x="40" y="238" fontSize="10" fill="#fff" fontWeight="700">p-type silicon</text>
              </>
            )}
          </g>
          <text x="155" y="266" textAnchor="middle" fontSize="13" fontWeight="800" fill={light > 40 ? '#1c2a24' : '#fff'}>
            Solar cell
          </text>
        </svg>
      </div>

      <div className="card grid gap-4 p-5 sm:grid-cols-[1fr_auto]">
        <div>
          <label className="block">
            <span className="font-bold">☀️ How bright is the sun? {sun}%</span>
            <input type="range" min={0} max={100} value={sun} onChange={(e) => setSun(Number(e.target.value))} className="w-full accent-sun-500" />
          </label>
          <button className={`mt-2 ${cloud ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setCloud(!cloud)}>
            ☁️ {cloud ? 'Remove the cloud' : 'Add a cloud'}
          </button>
        </div>
        <div className="rounded-xl bg-leaf-50 p-4 text-center">
          <div className="text-sm font-bold text-muted">Panel output</div>
          <div className="font-display text-3xl font-extrabold text-leaf-700">{Math.round((PANEL_WATTS * light) / 100)} W</div>
          <div className="text-xs text-muted">from a {PANEL_WATTS} W panel</div>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">From sunlight to a lit bulb</h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-4">
          {[
            ['☀️', 'Sunlight hits the solar panel'],
            ['🔵', 'Electrons start to move'],
            ['〰️', 'Current flows through the wires'],
            ['💡', 'The bulb lights up'],
          ].map(([e, t], k) => (
            <li key={t} className="rounded-xl bg-black/[0.03] p-3">
              <div className="text-2xl">{e}</div>
              <div className="text-xs font-bold text-muted">Step {k + 1}</div>
              <div className="font-bold">{t}</div>
            </li>
          ))}
        </ol>
        {level === 'senior' && (
          <p className="mt-3 text-sm text-muted">
            A typical silicon cell converts about 20% of the light energy that hits it into electricity. The current is DC (it flows one way), so homes need an inverter to change it to AC. You'll meet that in the next lesson.
          </p>
        )}
      </div>
    </div>
  )
}
