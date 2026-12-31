import { useEffect, useState, type ReactNode } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { Dots, useStillIfAsked } from './motion'

/** Tides repeat roughly every 12 h 25 min. */
const PERIOD = 12.42

/** How far the water in the picture goes down between high and low tide. */
const DROP = 52

/** Name tag; cx, cy is its middle. */
function Tag({ cx, cy, w, h, size, children }: { cx: number; cy: number; w: number; h: number; size: number; children: ReactNode }) {
  return (
    <g>
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={h / 2} fill="#061a4d" stroke="#2ea8ff" strokeWidth="3" />
      <text x={cx} y={cy} fontSize={size} fontWeight="800" fill="#fff" textAnchor="middle" dominantBaseline="central">{children}</text>
    </g>
  )
}

/** Arrows of water, drawn for sea to basin: x, y, length, half height of the head, tilt. */
const ARROWS = [
  [540, 556, 216, 22, 0], [768, 558, 84, 31, 0], [590, 612, 158, 18, 0],
  [1040, 556, 142, 22, 2], [1200, 563, 48, 19, 3], [1268, 568, 46, 18, 3], [1036, 580, 145, 21, 20],
]

/** The swaying and bobbing that every piece of water shares. */
const Sway = ({ by, dur }: { by: number; dur: number }) => (
  <animateTransform attributeName="transform" type="translate" values={`${-by} 0;0 3;${by} 0;0 -3;${-by} 0`} dur={`${dur}s`} repeatCount="indefinite" />
)

const WEEDS = [
  { n: 1, x: 22, y: 596, w: 240, h: 148 },
  { n: 2, x: 520, y: 684, w: 86, h: 72 },
  { n: 3, x: 1200, y: 694, w: 75, h: 56 },
  { n: 4, x: 1505, y: 630, w: 147, h: 116 },
  { n: 5, x: 792, y: 668, w: 100, h: 78 },
]

export default function TidalWave({ level }: InteractiveProps) {
  const [hour, setHour] = useState(3)
  const [playing, setPlaying] = useState(false)
  const [basin, setBasin] = useState(0)

  const sea = Math.sin((hour / PERIOD) * Math.PI * 2)
  const rising = Math.cos((hour / PERIOD) * Math.PI * 2) > 0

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
  const [big] = useState(() => window.innerWidth < 640)
  /** The picture was painted at high tide, so water only ever moves down from there. */
  const waterAt = (h: number) => ({ transform: `translateY(${((1 - h) / 2) * DROP}px)`, transition: 'transform 0.12s linear' })
  const speed = Math.abs(diff) > 0.6 ? 0.9 : 1.6
  const timeLabel = `${Math.floor(hour) % 24}:${String(Math.round((hour % 1) * 60)).padStart(2, '0')}`

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden p-0">
        <svg ref={svg} viewBox="22 232 1630 550" className="block w-full" role="img" aria-label={`A wall with a turbine between the open sea and a basin. ${flowing ? `Water rushes from the ${diff > 0 ? 'sea into the basin' : 'basin out to the sea'} and turns the turbine` : 'The water is almost level on both sides, so the turbine rests'}`}>
          <defs>
            <clipPath id="tide-left"><rect x="22" y="232" width="923" height="550" /></clipPath>
            <clipPath id="tide-right"><rect x="945" y="232" width="707" height="550" /></clipPath>
            <radialGradient id="tide-glow"><stop offset="0.2" stopColor="#fff7c2" stopOpacity="0.95" /><stop offset="1" stopColor="#ffe45c" stopOpacity="0" /></radialGradient>
            <linearGradient id="tide-arrow"><stop offset="0" stopColor="#bdf0ff" stopOpacity="0" /><stop offset="0.6" stopColor="#c9f3ff" stopOpacity="0.9" /><stop offset="1" stopColor="#e6fbff" /></linearGradient>
          </defs>
          <image href="/ui/tidal-scene.webp" x="22" y="232" width="1630" height="550" />

          {/* the Moon */}
          <circle cx="1348" cy="284" r="62" fill="url(#tide-glow)">
            <animate attributeName="opacity" values="0.45;0.9;0.45" dur="4s" repeatCount="indefinite" />
          </circle>
          <path d="M1362 243 A42 42 0 1 0 1387 303 A34 34 0 0 1 1362 243 Z" fill="#fff6d0" stroke="#e8c95a" strokeWidth="2.5" />
          <g fill="#ead9a0"><circle cx="1322" cy="283" r="6" /><circle cx="1336" cy="308" r="5" /><circle cx="1334" cy="262" r="3.5" /></g>

          {/* seaweed */}
          {WEEDS.map((q) => (
            <g key={q.n} transform={`translate(${q.x} ${q.y + q.h})`}>
              <g>
                <animateTransform attributeName="transform" type="skewX" values="-3;4;-3" dur={`${3.6 + q.n * 0.4}s`} repeatCount="indefinite" />
                <image href={`/ui/tidal-weed-${q.n}.webp`} x="0" y={-q.h} width={q.w} height={q.h} />
              </g>
            </g>
          ))}

          {/* the sea: the buoy floats in it, its foot covered by the water */}
          <g clipPath="url(#tide-left)">
            <g style={waterAt(sea)}>
              <g>
                <Sway by={9} dur={6} />
                <g>
                  <animateTransform attributeName="transform" type="translate" values="0 -3;0 8;0 -3" dur="2.6s" repeatCount="indefinite" />
                  <g>
                    <animateTransform attributeName="transform" type="rotate" values="-4 431 410;4 431 410;-4 431 410" dur="3.8s" repeatCount="indefinite" />
                    <circle cx="431" cy="313" r="30" fill="url(#tide-glow)">
                      <animate attributeName="opacity" values="0.2;1;0.2" dur="1.3s" repeatCount="indefinite" />
                    </circle>
                    <image href="/ui/tidal-buoy.webp" x="370" y="298" width="122" height="142" />
                  </g>
                </g>
                <image href="/ui/tidal-sea.webp" x="-2" y="355" width="972" height="239" />
              </g>
            </g>
          </g>
          {/* the basin has its own level */}
          <g clipPath="url(#tide-right)">
            <g style={waterAt(basin)}>
              <g>
                <Sway by={-9} dur={7} />
                <image href="/ui/tidal-basin.webp" x="921" y="355" width="755" height="239" />
              </g>
            </g>
          </g>

          {/* small bubbles */}
          {[[190, 700], [655, 720], [700, 735], [1100, 730], [1135, 705], [1470, 700], [1530, 690]].map(([x, y], k) => {
            const time = { dur: `${4 + (k % 3)}s`, begin: `${-k * 1.3}s`, repeatCount: 'indefinite' }
            return (
              <circle key={x} cx={x} r={4 + (k % 3)} fill="none" stroke="#a8e8ff" strokeWidth="2" opacity="0">
                <animate attributeName="cy" values={`${y};${y - 170}`} {...time} />
                <animate attributeName="opacity" values="0;0.8;0" {...time} />
              </circle>
            )
          })}

          {/* water rushing through, from the higher side to the lower side */}
          {flowing && (
            <g key={`flow${diff > 0}${speed}`} transform={diff > 0 ? undefined : 'translate(1891 0) scale(-1 1)'}>
              {ARROWS.map(([x, y, len, h, tilt], k) => {
                const time = { dur: `${speed}s`, begin: `${-((k * 0.37) % 1) * speed}s`, repeatCount: 'indefinite' }
                const s = h * 0.45
                const neck = len - h * 1.3
                return (
                  <g key={k} transform={`translate(${x} ${y}) rotate(${tilt})`}>
                    <path d={`M0 ${-s} H${neck} V${-h} L${len} 0 L${neck} ${h} V${s} H0 Z`} fill="url(#tide-arrow)">
                      <animateTransform attributeName="transform" type="translate" values="-14 0;12 0" {...time} />
                      <animate attributeName="opacity" values="0.25;1;0.25" {...time} />
                    </path>
                  </g>
                )
              })}
              <Dots path="M560 585 H870" n={5} dur={speed * 1.6} r={5} fill="#e6fbff" />
              <Dots path="M1030 535 Q1130 530 1250 545" n={5} dur={speed * 1.3} r={5} fill="#e6fbff" />
              <Dots path="M1030 600 Q1110 625 1200 670" n={5} dur={speed * 1.3} r={5} fill="#e6fbff" />
            </g>
          )}

          {/* the wall and its turbine */}
          <image href="/ui/tidal-wall.webp" x="860" y="262" width="172" height="380" />
          <g key={flowing ? `wheel${diff > 0}${speed}` : 'rest'}>
            {flowing && <animateTransform attributeName="transform" type="rotate" from="0 945.5 552" to={`${diff > 0 ? 360 : -360} 945.5 552`} dur={`${speed * 1.3}s`} repeatCount="indefinite" />}
            <image href="/ui/tidal-rotor.webp" x="876" y="482" width="140" height="140" />
          </g>
          {flowing && (
            <g>
              <circle cx="945" cy="350" r="46" fill="url(#tide-glow)"><animate attributeName="r" values="36;54;36" dur="1.2s" repeatCount="indefinite" /></circle>
              <circle cx="945" cy="350" r="24" fill="#ffa814" stroke="#ffe08a" strokeWidth="3" />
              <path d="M951 332 L932 354 H943 L939 369 L958 346 H947 Z" fill="#fff" />
            </g>
          )}

          <g style={waterAt(sea)}><Tag cx={big ? 610 : 578} cy={330} w={big ? 270 : 188} h={big ? 66 : 46} size={big ? 44 : 29}>Wave buoy</Tag></g>
          <Tag cx={big ? 1518 : 1514} cy={284} w={big ? 252 : 216} h={big ? 60 : 50} size={big ? 34 : 28}>pulls the tides</Tag>
          <Tag cx={419} cy={643} w={big ? 268 : 242} h={big ? 74 : 68} size={big ? 50 : 42}>Open sea</Tag>
          <Tag cx={1341} cy={647} w={big ? 204 : 172} h={big ? 74 : 68} size={big ? 50 : 42}>Basin</Tag>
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
          {sea > 0.6 ? '🌊 High tide' : sea < -0.6 ? '🏖️ Low tide' : rising ? '⬆️ Tide coming in' : '⬇️ Tide going out'}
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
