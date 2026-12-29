import { useEffect, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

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
  const px = (km: number) => 70 + (km / MAX_DEPTH) * 170

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className={hotSpot ? 'btn-primary' : 'btn-ghost'} onClick={() => { setHotSpot(true); setDepth(0) }}>🌋 Near hot springs</button>
        <button className={!hotSpot ? 'btn-primary' : 'btn-ghost'} onClick={() => { setHotSpot(false); setDepth(0) }}>🏙️ Ordinary place</button>
      </div>

      <div className="card overflow-hidden p-0">
        <svg viewBox="0 0 560 270" className="w-full" role="img" aria-label="Cross-section of the ground with wells drilled down to hot rock and a power plant on top">
          <defs>
            <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a16207" />
              <stop offset="0.5" stopColor="#7c2d12" />
              <stop offset="1" stopColor={hotSpot ? '#ef4444' : '#9a3412'} />
            </linearGradient>
          </defs>
          <rect width="560" height="70" fill="#dff1ff" />
          <rect y="70" width="560" height="200" fill="url(#ground)" />
          {hotSpot && <ellipse cx="420" cy="270" rx="200" ry="70" fill="#f97316" opacity="0.6" />}
          {/* power plant */}
          <rect x="230" y="30" width="90" height="40" fill={running ? '#fff3dc' : '#e5e7eb'} stroke="#57534e" strokeWidth="2" />
          <text x="275" y="55" textAnchor="middle" fontSize="12" fontWeight="800">{running ? '⚡ Power plant' : 'Plant (off)'}</text>
          {running && (
            <g>
              <ellipse cx="335" cy="22" rx="14" ry="8" fill="#fff" opacity="0.9"><animate attributeName="cy" values="26;6" dur="2s" repeatCount="indefinite" /><animate attributeName="opacity" values="0.9;0" dur="2s" repeatCount="indefinite" /></ellipse>
            </g>
          )}
          {/* wells */}
          <line x1="250" y1="70" x2="250" y2={px(depth)} stroke="#38bdf8" strokeWidth="7" />
          <line x1="300" y1="70" x2="300" y2={px(depth)} stroke="#ef4444" strokeWidth="7" />
          {running && (
            <>
              <line x1="250" y1="72" x2="250" y2={px(depth)} stroke="#e0f2fe" strokeWidth="3" className="flow-line" />
              <line x1="300" y1={px(depth)} x2="300" y2="72" stroke="#fecaca" strokeWidth="3" className="flow-line" />
              <path d={`M250 ${px(depth)} Q275 ${px(depth) + 18} 300 ${px(depth)}`} stroke="#fde68a" strokeWidth="4" fill="none" className="flow-line" />
            </>
          )}
          {/* depth scale */}
          {[0, 1, 2, 3, 4].map((k) => (
            <g key={k}>
              <line x1="20" x2="34" y1={px(k)} y2={px(k)} stroke="#fff" strokeWidth="2" />
              <text x="40" y={px(k) + 4} fontSize="11" fill="#fff" fontWeight="700">{k} km</text>
            </g>
          ))}
          <text x="140" y="95" fontSize="11" fill="#fff" fontWeight="800">⬇ cold water in</text>
          <text x="312" y="95" fontSize="11" fill="#fff" fontWeight="800">⬆ hot water / steam out</text>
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
