import { useEffect, useRef, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

// Positions are pixels in public/ui/solar-cell.webp (1672 x 941). The picture itself has no rays or
// arrows and an unlit bulb; the lit parts are separate pictures that fade with the sunlight.
const WIRE = 'M820 548 V290 Q820 265 845 265 H1475 Q1500 265 1500 290 V693 Q1500 718 1475 718 H1005'
const WIRE_BACK = 'M1005 718 H1475 Q1500 718 1500 693 V290 Q1500 265 1475 265 H845 Q820 265 820 290 V548'
const RAYS = ['M304 280 L383 535', 'M342 272 L463 535', 'M372 257 L551 535', 'M390 242 L638 535', 'M400 220 L730 535']
const ARROWS = 9
const ELECTRONS = 12
const PANEL_WATTS = 400

export default function SolarCell({ level }: InteractiveProps) {
  const [sun, setSun] = useState(80)
  const [cloud, setCloud] = useState(false)
  const light = cloud ? sun * 0.25 : sun
  const on = light / 100
  const dur = 14 - light / 12
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) svg.current?.pauseAnimations()
  }, [])

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden p-0">
        <svg ref={svg} viewBox="0 0 1672 941" className="block w-full" role="img" aria-label={`Sunlight falls on a solar cell made of n-type and p-type silicon. ${light > 0 ? 'Electric current flows round the wire and lights a bulb.' : 'There is no sunlight, so no current flows and the bulb is off.'}`}>
          <defs>
            <radialGradient id="cell-sun">
              <stop offset="0.45" stopColor="#ffb52e" stopOpacity="0.75" />
              <stop offset="1" stopColor="#ff9d1e" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cell-cloud" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#a9bdd8" />
            </linearGradient>
            <filter id="cell-glow" x="-100%" y="-100%" width="300%" height="300%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#ffb300" />
            </filter>
            {/* the wire on both sides of the bulb holder */}
            <clipPath id="cell-wire">
              <rect x="780" y="220" width="434" height="330" />
              <rect x="1320" y="220" width="230" height="540" />
              <rect x="1006" y="660" width="330" height="100" />
            </clipPath>
          </defs>
          <image href="/ui/solar-cell.webp" width="1672" height="941" />
          <rect width="1672" height="941" fill="#010818" opacity={(1 - on) * 0.45} />

          {/* sun */}
          <circle cx="305" cy="181" r="150" fill="url(#cell-sun)" opacity={0.15 + on * 0.6}>
            <animate attributeName="r" values="135;175;135" dur="3.5s" repeatCount="indefinite" />
          </circle>
          {light > 0 && (
            <>
              <image href="/ui/solar-cell-rays.webp" x="255" y="180" width="550" height="370" opacity={on} />
              <g opacity={0.3 + on * 0.7}>
                {RAYS.map((path, k) =>
                  [0, 1, 2].map((n) => (
                    <g key={`${k}-${n}`} filter="url(#cell-glow)">
                      <circle r="7" fill="#fffbe0" />
                      <animateMotion path={path} dur="1.8s" begin={`${-n * 0.6 - k * 0.13}s`} repeatCount="indefinite" />
                    </g>
                  )),
                )}
              </g>
            </>
          )}
          {cloud && (
            <g className="pop">
              <g fill="url(#cell-cloud)">
                <path d="M250 300 a48 48 0 0 1 8 -95 a72 72 0 0 1 134 -26 a58 58 0 0 1 88 44 a40 40 0 0 1 -6 77 Z" />
                <animateTransform attributeName="transform" type="translate" values="-14 0;14 0;-14 0" dur="7s" repeatCount="indefinite" />
              </g>
            </g>
          )}

          {/* bulb */}
          <image href="/ui/solar-cell-bulb.webp" x="1040" y="14" width="460" height="331" opacity={on} />

          {/* current */}
          {light > 0 && (
            <g clipPath="url(#cell-wire)" opacity={0.35 + on * 0.65}>
              {Array.from({ length: ARROWS }, (_, k) => (
                <g key={`${k}-${dur}`} filter="url(#cell-glow)">
                  <path d="M20 0 L-15 -14 L-7 0 L-15 14 Z" fill="#ffe01f" />
                  <animateMotion path={WIRE} rotate="auto" dur={`${dur}s`} begin={`${(-k * dur) / ARROWS}s`} repeatCount="indefinite" />
                </g>
              ))}
              {level === 'senior' &&
                Array.from({ length: ELECTRONS }, (_, k) => (
                  <circle key={`e${k}-${dur}`} r="9" fill="#2f8fe0" stroke="#fff" strokeWidth="3">
                    <animateMotion path={WIRE_BACK} dur={`${dur * 1.5}s`} begin={`${(-k * dur * 1.5) / ELECTRONS}s`} repeatCount="indefinite" />
                  </circle>
                ))}
            </g>
          )}
          <path d="M1502 471 H1520" stroke="#7fd4ff" strokeWidth="3" />
          <circle cx="1501" cy="471" r="8" fill="#eaf8ff" stroke="#5cc4ff" strokeWidth="3" />
        </svg>
        {/* the words in the picture are too small to read on a phone */}
        <p className="p-3 text-sm font-bold sm:hidden">
          ☀️ Sunlight → 🟦 Solar cell{level !== 'junior' && ' (n-type and p-type silicon)'} → ⚡ Electric current → 💡 Load (light bulb)
        </p>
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
            [level === 'senior' ? '🔵' : '⚡', 'Electrons start to move'],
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
            In the picture, yellow arrows show the current and blue dots show the electrons. Electrons carry negative charge, so we draw the current in the opposite direction to the way they move.{' '}
            A typical silicon cell converts about 20% of the light energy that hits it into electricity. The current is DC (it flows one way), so homes need an inverter to change it to AC. You'll meet that in the next lesson.
          </p>
        )}
      </div>
    </div>
  )
}
