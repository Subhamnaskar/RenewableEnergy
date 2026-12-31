import { useEffect, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { Dots, useStillIfAsked } from './motion'

/** Tides repeat roughly every 12 h 25 min. */
const PERIOD = 12.42

export default function TidalWave({ level }: InteractiveProps) {
  const [hour, setHour] = useState(3)
  const [playing, setPlaying] = useState(false)
  const [basin, setBasin] = useState(0)

  const sea = Math.sin((hour / PERIOD) * Math.PI * 2)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setHour((h) => (h + 0.1) % 24.8), 80)
    return () => clearInterval(id)
  }, [playing])

  // Basin lags behind the sea through the barrage gates.
  useEffect(() => {
    setBasin((b) => b + (sea - b) * 0.08)
  }, [hour, sea])

  const diff = sea - basin
  const flowing = Math.abs(diff) > 0.15
  const svg = useStillIfAsked()
  const seaY = 240 - sea * 28
  const basinY = 240 - basin * 28
  const timeLabel = `${Math.floor(hour) % 24}:${String(Math.round((hour % 1) * 60)).padStart(2, '0')}`

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden p-0">
        <svg ref={svg} viewBox="790 134 724 271" className="block w-full" role="img" aria-label="Tidal barrage between the sea and a basin, with a turbine in the wall">
          <image href="/ui/tide-sky.webp" x="788" y="133" width="728" height="273" />

          {/* the buoy floats, and the sea covers its foot */}
          <g transform={`translate(0 ${seaY - 229})`}>
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 -3;0 5;0 -3" dur="2.4s" repeatCount="indefinite" />
              <image href="/ui/tide-buoy.webp" x="914" y="180" width="48" height="52" />
              <text x="938" y="174" textAnchor="middle" fontSize="17" fontWeight="800" fill="#0b1f4d">Wave buoy</text>
            </g>
          </g>

          {/* one strip of water, shown twice: sea on the left, basin on the right */}
          <svg x="788" y={seaY - 17} width="371" height={423 - seaY} viewBox="6 0 371 194" preserveAspectRatio="none">
            <image href="/ui/tide-water.webp" width="728" height="194">
              <animate attributeName="x" values="-6;6;-6" dur="6s" repeatCount="indefinite" />
            </image>
          </svg>
          <svg x="1194" y={basinY - 17} width="322" height={423 - basinY} viewBox="411 0 311 194" preserveAspectRatio="none">
            <image href="/ui/tide-water.webp" width="728" height="194">
              <animate attributeName="x" values="-2;5;-2" dur="7s" repeatCount="indefinite" />
            </image>
          </svg>

          {/* water rushing through, from the higher side to the lower side */}
          {flowing && (
            <>
              <path d={diff > 0 ? 'M1050 321 H1118' : 'M1304 321 H1236'} stroke="#fff" strokeWidth="6" className="flow-line" />
              <path d={diff > 0 ? 'M1116 305 L1144 321 L1116 337 Z' : 'M1238 305 L1210 321 L1238 337 Z'} fill="#fff" />
              <Dots path={diff > 0 ? 'M1200 321 Q1250 318 1310 332' : 'M1154 321 Q1104 318 1044 332'} n={5} dur={1.5} r={4} fill="#dff4ff" />
            </>
          )}
          <circle cx="1177" cy="321" r="26" fill="#16202c" stroke={flowing ? '#ffd23c' : '#05090e'} strokeWidth="4" />
          <g transform="translate(1177 321)">
            <g key={flowing ? Math.sign(diff) : 0}>
              {flowing && <animateTransform attributeName="transform" type="rotate" from="0" to={diff > 0 ? 360 : -360} dur="1s" repeatCount="indefinite" />}
              {[25, 115, 205, 295].map((a) => <path key={a} d="M-2 0 L-5 -20 H4 L2 0 Z" transform={`rotate(${a})`} fill="#ffcf1f" />)}
              <circle r="4" fill="#ff9d00" />
            </g>
          </g>
          {flowing && (
            <text x="1177" y="160" textAnchor="middle" fontSize="24">⚡<animate attributeName="opacity" values="1;0.35;1" dur="1.2s" repeatCount="indefinite" /></text>
          )}

          <text x="1384" y="178" fontSize="17" fontWeight="800" fill="#0b1f4d">pulls the tides</text>
          <g fontSize="22" fontWeight="800" fill="#fff" textAnchor="middle">
            <text x="955" y="368">Open sea</text>
            <text x="1357" y="368">Basin</text>
          </g>
        </svg>
      </div>

      <div className="card p-5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="min-w-60 flex-1">
            <span className="font-bold">🕒 Time: {timeLabel}</span>
            <input type="range" min={0} max={24.8} step={0.1} value={hour} onChange={(e) => setHour(Number(e.target.value))} className="w-full accent-sky-500" />
          </label>
          <button className="btn-sun" onClick={() => setPlaying(!playing)}>{playing ? '⏸ Pause' : '▶ Play the tides'}</button>
        </div>
        <p className="mt-2 font-bold">
          {sea > 0.6 ? '🌊 High tide' : sea < -0.6 ? '🏖️ Low tide' : sea > 0 ? '⬆️ Tide coming in' : '⬇️ Tide going out'}
          {' · '}
          {flowing ? '⚡ Water rushing through the turbine: making electricity!' : '😴 Levels nearly equal: little power right now'}
        </p>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">Tides and waves</h2>
        <ul className="mt-2 space-y-1">
          <li>🌙 {level === 'junior' ? 'The Moon pulls the sea up and down twice a day. We always know when it will happen!' : 'Tides are caused by the Moon\'s gravity, so they are perfectly predictable, unlike sun and wind.'}</li>
          <li>🌊 {level === 'junior' ? 'Waves can bob floating machines up and down to make electricity.' : 'Wave devices turn the up-and-down motion of waves into electricity.'}</li>
          {level !== 'junior' && <li>🧪 Both are still early-stage and only work at special sites with big tides or strong waves, like the Gulf of Khambhat in Gujarat.</li>}
          {level === 'senior' && <li>🏗️ Barrages are costly and change estuary habitats; tidal-stream turbines sit in fast currents without a wall.</li>}
        </ul>
      </div>
    </div>
  )
}
