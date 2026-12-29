import { useEffect, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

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
  const seaY = 140 - sea * 40
  const basinY = 140 - basin * 40
  const timeLabel = `${Math.floor(hour) % 24}:${String(Math.round((hour % 1) * 60)).padStart(2, '0')}`

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden p-0">
        <svg viewBox="0 0 560 240" className="w-full" role="img" aria-label="Tidal barrage between the sea and a basin, with a turbine in the wall">
          <rect width="560" height="240" fill="#dff1ff" />
          <circle cx="500" cy="40" r="18" fill="#f8fafc" stroke="#cbd5e1" />
          <text x="500" y="75" textAnchor="middle" fontSize="11" fontWeight="700">🌙 pulls the tides</text>
          {/* sea */}
          <rect x="0" y={seaY} width="270" height={240 - seaY} fill="#2f8fe0" />
          {/* basin */}
          <rect x="290" y={basinY} width="270" height={240 - basinY} fill="#5fb4f0" />
          {/* barrage */}
          <rect x="268" y="60" width="24" height="180" fill="#94a3b8" />
          <circle cx="280" cy="200" r="16" fill="#334155" />
          <g transform="translate(280 200)">
            <g>
              {flowing && <animateTransform attributeName="transform" type="rotate" from="0" to={diff > 0 ? 360 : -360} dur="1s" repeatCount="indefinite" />}
              <rect x="-14" y="-2" width="28" height="4" fill="#fbbf24" />
              <rect x="-2" y="-14" width="4" height="28" fill="#fbbf24" />
            </g>
          </g>
          {flowing && (
            <path
              d={diff > 0 ? 'M200 200 L250 200' : 'M360 200 L310 200'}
              stroke="#fff"
              strokeWidth="4"
              markerEnd="url(#arrow)"
              className="flow-line"
            />
          )}
          <defs>
            <marker id="arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
              <path d="M0 0 L8 4 L0 8 Z" fill="#fff" />
            </marker>
          </defs>
          <text x="130" y="230" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">Open sea</text>
          <text x="420" y="230" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">Basin</text>
          {/* wave buoy */}
          <g transform={`translate(80 ${seaY - 6 + Math.sin(hour * 12) * 5})`}>
            <rect x="-10" y="-14" width="20" height="16" rx="4" fill="#facc15" stroke="#a16207" />
            <text x="0" y="-20" textAnchor="middle" fontSize="10" fontWeight="800">wave buoy</text>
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
