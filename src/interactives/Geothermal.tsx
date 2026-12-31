import { useEffect, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { Steam, useStillIfAsked } from './motion'

const MAX_DEPTH = 4
/** About 25–30 °C per km in normal rock; much more near volcanic areas. */
function tempAt(depthKm: number, hotSpot: boolean) {
  return Math.round(25 + depthKm * (hotSpot ? 75 : 28))
}

export default function Geothermal({ level }: InteractiveProps) {
  const [hotSpot, setHotSpot] = useState(true)
  const [depth, setDepth] = useState(0)
  const [drilling, setDrilling] = useState(false)

  useEffect(() => {
    if (!drilling) return
    const id = setInterval(() => {
      setDepth((d) => {
        if (d >= MAX_DEPTH) {
          setDrilling(false)
          return d
        }
        return Math.round((d + 0.1) * 10) / 10
      })
    }, 120)
    return () => clearInterval(id)
  }, [drilling])

  const temp = tempAt(depth, hotSpot)
  const running = temp >= 150
  const px = (km: number) => 241 + km * 38
  const svg = useStillIfAsked()
  const end = px(depth)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className={hotSpot ? 'btn-primary' : 'btn-ghost'} onClick={() => { setHotSpot(true); setDepth(0) }}>🌋 Near hot springs</button>
        <button className={!hotSpot ? 'btn-primary' : 'btn-ghost'} onClick={() => { setHotSpot(false); setDepth(0) }}>🏙️ Ordinary place</button>
      </div>

      <div className="card overflow-hidden p-0">
        <svg ref={svg} viewBox="22 133 726 273" className="block w-full" role="img" aria-label="Cross-section of the ground with wells drilled down to hot rock and a power plant on top">
          <defs>
            <linearGradient id="cool-rock" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8a3a06" stopOpacity="0" />
              <stop offset="0.3" stopColor="#8a3a06" />
              <stop offset="1" stopColor="#6b2a08" />
            </linearGradient>
            <radialGradient id="hot-rock"><stop offset="0" stopColor="#fff27a" stopOpacity="0.9" /><stop offset="1" stopColor="#ffb300" stopOpacity="0" /></radialGradient>
          </defs>
          <image href="/ui/geothermal.webp" x="22" y="133" width="726" height="273" />
          {/* the hot rock breathes; an ordinary place has none */}
          <ellipse cx="560" cy="406" rx="230" ry="52" fill="url(#hot-rock)">
            <animate attributeName="opacity" values="0.25;0.9;0.25" dur="3.2s" repeatCount="indefinite" />
          </ellipse>
          <rect x="22" y="300" width="726" height="106" fill="url(#cool-rock)" style={{ opacity: hotSpot ? 0 : 1, transition: 'opacity 0.6s' }} />

          {/* wells: cold water goes down the blue one, hot water comes up the red one */}
          <g strokeLinecap="round" fill="none">
            <path d={`M385 235 V${end}`} stroke="#0b3f77" strokeWidth="12" />
            <path d={`M432 235 V${end}`} stroke="#7f1010" strokeWidth="12" />
            <path d={`M385 235 V${end}`} stroke="#38bdf8" strokeWidth="7" />
            <path d={`M432 235 V${end}`} stroke={running ? '#ff5a3c' : '#c98a7a'} strokeWidth="7" />
            {running && (
              <>
                <path d={`M385 ${end} Q408 ${end + 18} 432 ${end}`} stroke="#ffe066" strokeWidth="5" className="flow-line" />
                <path d={`M385 237 V${end}`} stroke="#e8f8ff" strokeWidth="3" className="flow-line" />
                <path d={`M432 ${end} V237`} stroke="#fff1c9" strokeWidth="3" className="flow-line" />
              </>
            )}
          </g>
          {drilling && [385, 432].map((x) => (
            <g key={x} transform={`translate(${x} ${end + 4})`}>
              <g>
                <animateTransform attributeName="transform" type="translate" values="0 0;0 3;0 0" dur="0.18s" repeatCount="indefinite" />
                <path d="M-9 -3 H9 L0 12 Z" fill="#e5e7eb" stroke="#475569" strokeWidth="1.5" />
              </g>
              {[-1, 1].map((d) => (
                <circle key={d} r="2.5" fill="#ffd9a0">
                  <animate attributeName="cx" values={`0;${d * 20}`} dur="0.4s" repeatCount="indefinite" />
                  <animate attributeName="cy" values="6;-8" dur="0.4s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="1;0" dur="0.4s" repeatCount="indefinite" />
                </circle>
              ))}
            </g>
          ))}

          {/* power plant */}
          {running && <Steam x={453} y={170} rise={30} />}
          <path d="M443 192 L446 170 H460 L463 192 Z" fill="#9ca3af" stroke="#6b7280" strokeWidth="2" />
          {running && <rect x="345" y="194" width="125" height="37" rx="2" fill="#ffe27a" />}
          <text x="407" y="219" textAnchor="middle" fontSize="17" fontWeight="800" fill="#1b1b1b">{running ? '⚡ Plant (on)' : 'Plant (off)'}</text>

          <g fill="#fff" fontWeight="800" stroke="#4a1c02" strokeWidth="3" paintOrder="stroke">
            {[0, 1, 2, 3, 4].map((k) => (
              <text key={k} x="70" y={px(k) + 6} fontSize="17">{k} km</text>
            ))}
            <text x="366" y="274" textAnchor="end" fontSize="17">⬇ cold water in</text>
            <text x="450" y="274" fontSize="17">⬆ hot water / steam out</text>
          </g>
          {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M44 ${px(k)} H62`} stroke="#fff" strokeWidth="3" />)}
        </svg>
      </div>

      <div className="card grid gap-4 p-5 sm:grid-cols-3">
        <button className="btn-sun" onClick={() => setDrilling(true)} disabled={drilling || depth >= MAX_DEPTH}>⛏️ {depth === 0 ? 'Start drilling' : drilling ? 'Drilling…' : 'Keep drilling'}</button>
        <div className="rounded-xl bg-black/[0.03] p-3">
          <div className="text-sm font-bold text-muted">Depth</div>
          <div className="font-display text-2xl font-extrabold">{depth.toFixed(1)} km</div>
        </div>
        <div className={`rounded-xl p-3 ${running ? 'bg-red-100' : 'bg-black/[0.03]'}`}>
          <div className="text-sm font-bold text-muted">Rock temperature</div>
          <div className="font-display text-2xl font-extrabold">{temp} °C</div>
        </div>
        <p className="text-sm sm:col-span-3">
          {running
            ? '🎉 Hot enough! Water pumped down is heated by the rock, comes back up as steam, and spins a turbine.'
            : depth >= MAX_DEPTH
              ? '😓 Even 4 km down, the rock is not hot enough for a power plant here. Geothermal only works well in special hot places.'
              : 'Drill down. The plant needs rock hotter than about 150 °C.'}
        </p>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">Geothermal in India</h2>
        <p className="mt-1">
          {level === 'junior'
            ? 'India has hot springs, like Manikaran in Himachal Pradesh, but very few places are hot enough underground to make electricity.'
            : 'India has hundreds of hot springs, but hot rock near the surface is rare. Its potential is limited and mostly at the pilot stage, such as studies in Puga Valley, Ladakh.'}
        </p>
        {level === 'senior' && <p className="mt-2 text-sm text-muted">Countries on volcanic plate boundaries (Iceland, Kenya, Indonesia, New Zealand) get a large share of their power from geothermal. Ground-source heat pumps can still use the steady shallow ground temperature almost anywhere for heating and cooling.</p>}
      </div>
    </div>
  )
}
