import { useEffect, useState, type ReactNode } from 'react'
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

const RED = 'M446 552 H692 Q706 552 706 538 V332 Q706 318 720 318 H808 Q822 318 822 332 V336'
const BLACK = 'M462 486 H634 Q648 486 648 472 V290 Q648 276 662 276 H1166 Q1180 276 1180 290 V334'
const BLACK_BACK = 'M1180 334 V290 Q1180 276 1166 276 H662 Q648 276 648 290 V472 Q648 486 634 486 H462'
const PIPE = 'M1243 446 V428 Q1243 415 1256 415 H1424'

/** Name tag drawn over the painted one; cx, cy is its middle. */
function Tag({ cx, cy, w, h, fill, line, size, children }: { cx: number; cy: number; w: number; h: number; fill: string; line: string; size: number; children: ReactNode }) {
  return (
    <g>
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={h * 0.36} fill={fill} stroke={line} strokeWidth="3" />
      <text x={cx} y={cy} fontSize={size} fontWeight="800" fill="#fff" textAnchor="middle" dominantBaseline="central">{children}</text>
    </g>
  )
}

/** A wire with a dark edge and a shine along it. */
function Wire({ d, colour, edge, shine }: { d: string; colour: string; edge: string; shine: string }) {
  return (
    <g fill="none">
      <path d={d} stroke={edge} strokeWidth="18" />
      <path d={d} stroke={colour} strokeWidth="13" />
      <path d={d} stroke={shine} strokeWidth="3.5" />
    </g>
  )
}

/** Electricity: lightning badges travelling along a wire. */
function Bolts({ path, n, dur }: { path: string; n: number; dur: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const time = { dur: `${dur}s`, begin: `${(-k * dur) / n}s`, repeatCount: 'indefinite' }
        return (
          <g key={k}>
            <circle r="13" fill="#ffa814" stroke="#ffd766" strokeWidth="2" />
            <path d="M3 -10 L-7 2 H-1 L-3 10 L7 -2 H1 Z" fill="#fff" />
            <animateMotion path={path} {...time} />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.04;0.96;1" {...time} />
          </g>
        )
      })}
    </>
  )
}

/** One bubble rising from the foot of a rod to the top of the water. */
function Bubble({ x, r, dur, late, ring, fill }: { x: number; r: number; dur: number; late: number; ring: string; fill: string }) {
  const time = { dur: `${dur}s`, begin: `${-late}s`, repeatCount: 'indefinite' }
  return (
    <g opacity="0">
      <circle r={r} fill={fill} stroke={ring} strokeWidth="3.5" />
      <circle cx={-r * 0.3} cy={-r * 0.35} r={r * 0.28} fill="#fff" />
      <animateMotion path={`M${x} 618 q9 -20 0 -40 t0 -40 t0 -40 t0 -34`} {...time} />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.92;1" {...time} />
    </g>
  )
}

/** Where bubbles start: beside the red rod (oxygen) and beside the black rod (hydrogen). */
const O2_X = [872, 906, 856, 930, 782, 888, 918]
const H2_X = [1132, 1098, 1222, 1146, 1072, 1114, 1240, 1084, 1138, 1058, 1212, 1104, 1124, 1090]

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
  /** Top of the hydrogen in the tank: 664 is empty, 346 is full. */
  const gasTop = 664 - 318 * (Math.min(100, h2) / 100)
  const [big] = useState(() => window.innerWidth < 640)
  const svg = useStillIfAsked()

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden p-0">
        <svg ref={svg} viewBox="28 242 1617 468" className="block w-full" role="img" aria-label={`A solar panel ${on ? 'powers' : 'without enough sunshine cannot power'} an electrolyser that splits water into oxygen at the red rod and hydrogen at the black rod; the hydrogen goes through a pipe into a tank`}>
          <defs>
            <radialGradient id="h2-sun"><stop offset="0.45" stopColor="#ffe46b" stopOpacity="0.95" /><stop offset="1" stopColor="#fff3b0" stopOpacity="0" /></radialGradient>
            <linearGradient id="h2-gas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8df0b0" /><stop offset="1" stopColor="#35c96f" /></linearGradient>
            <clipPath id="h2-tank"><path d="M1427 385 Q1427 345 1467 345 H1537 Q1577 345 1577 385 V640 Q1577 661 1553 661 H1451 Q1427 661 1427 640 Z" /></clipPath>
            <clipPath id="h2-water"><path d="M752 440 H804 V480 H752 Z M840 440 H1162 V480 H840 Z M1198 440 H1274 V480 H1198 Z" /></clipPath>
          </defs>
          <image href="/ui/hydrogen-plant.webp" x="28" y="242" width="1617" height="468" />

          {/* the sun: rays turn; it fades and a cloud comes when the slider goes down */}
          <g>
            <circle cx="235" cy="345" r="125" fill="url(#h2-sun)" opacity={sun / 100}>
              <animate attributeName="r" values="112;132;112" dur="3s" repeatCount="indefinite" />
            </circle>
            <g fill="#ffc21a" opacity={sun / 100}>
              {Array.from({ length: 20 }, (_, k) => (
                <path key={k} d="M228 266 L235 242 L242 266 Z" transform={`rotate(${k * 18} 235 345)`} />
              ))}
              <animateTransform attributeName="transform" type="rotate" from="0 235 345" to="360 235 345" dur="40s" repeatCount="indefinite" />
            </g>
            <image href="/ui/hydrogen-sun.webp" x="160" y="270" width="150" height="150" style={{ filter: `saturate(${0.3 + sun / 140})` }} />
          </g>
          <g style={{ opacity: Math.max(0, 1 - sun / 45), transform: `translateX(${-sun * 2}px)`, transition: 'opacity 0.4s, transform 0.4s' }}>
            {[[70, 318, 270], [130, 292, 270], [100, 330, 300], [100, 330, 300], [125, 312, 250]].map(([x, y, w], k) => (
              <image key={k} href="/ui/hydrogen-cloud.webp" x={x} y={y} width={w} height={w * 0.367} />
            ))}
          </g>
          <rect x="28" y="242" width="1617" height="468" fill="#0a2348" opacity={0.28 * (1 - sun / 100)} pointerEvents="none" />
          {on && [[185, 418, 150, 545], [215, 424, 200, 540], [250, 424, 262, 540], [285, 416, 335, 535]].map(([a, b, c, d]) => (
            <Dots key={a} path={`M${a} ${b} L${c} ${d}`} n={3} dur={pace * 0.7} r={6} fill="#fff3b0" stroke="#ff9d00" />
          ))}

          {/* wires: the red one feeds the oxygen rod, the black one comes back from the hydrogen rod */}
          <Wire d={BLACK} colour="#262f3b" edge="#0c1118" shine="#56637a" />
          <Wire d={RED} colour="#e3141b" edge="#8f060b" shine="#ff6a63" />
          {on && (
            <g key={sun}>
              <Bolts path={RED} n={5} dur={pace * 1.5} />
              <Bolts path={BLACK_BACK} n={8} dur={pace * 2.4} />
            </g>
          )}

          {/* the top of the water rocks */}
          <g clipPath="url(#h2-water)" fill="none" stroke="#fff" strokeLinecap="round">
            {[{ y: 459, w: 3, o: 0.75, d: 5, by: 80 }, { y: 465, w: 5, o: 0.3, d: 7, by: -80 }].map((q) => (
              <path key={q.y} d={`M660 ${q.y} q20 -7 40 0 ${'t40 0 '.repeat(17)}`} strokeWidth={q.w} opacity={q.o}>
                <animateTransform attributeName="transform" type="translate" from="0 0" to={`${q.by} 0`} dur={`${q.d}s`} repeatCount="indefinite" />
              </path>
            ))}
          </g>

          {/* bubbles: twice as many hydrogen as oxygen, all rising at the same speed so the count stays 2 to 1 */}
          {on && O2_X.slice(0, bubbles).map((x, k) => (
            <Bubble key={x} x={x} r={9 + (k % 3) * 2} dur={3} late={((k * 0.618) % 1) * 3} ring="#e5141b" fill="#ffecec" />
          ))}
          {on && H2_X.slice(0, bubbles * 2).map((x, k) => (
            <Bubble key={x} x={x} r={8 + (k % 3) * 2} dur={3} late={((k * 0.618 + 0.3) % 1) * 3} ring="#fff" fill="#4cc4ff" />
          ))}

          {/* hydrogen pipe and the tank filling up */}
          {on && <g key={`p${sun}`}><Dots path={PIPE} n={6} dur={pace * 0.9} r={7} fill="#e9fff2" stroke="#0b7a3a" /></g>}
          <g clipPath="url(#h2-tank)" style={{ mixBlendMode: 'multiply' }}>
            <rect x="1427" y={gasTop} width="150" height={664 - gasTop} fill="url(#h2-gas)" opacity="0.75" style={{ transition: 'y 0.2s linear, height 0.2s linear' }} />
          </g>

          <Tag cx={243} cy={586} w={big ? 336 : 242} h={big ? 66 : 56} fill="#0b1f45" line="#5d8fd0" size={big ? 40 : 29}>⚡ Solar Power</Tag>
          <Tag cx={999} cy={406} w={big ? 300 : 240} h={big ? 66 : 57} fill="#0a3585" line="#4fc3ff" size={big ? 46 : 34}>Water (H₂O)</Tag>
          <Tag cx={858} cy={665} w={big ? 200 : 158} h={big ? 66 : 58} fill="#d40a12" line="#ffd9d9" size={big ? 44 : 32}>O₂ side</Tag>
          <Tag cx={1173} cy={665} w={big ? 200 : 152} h={big ? 66 : 58} fill="#0a3585" line="#b9e2ff" size={big ? 44 : 32}>H₂ side</Tag>
          <Tag cx={1505} cy={287} w={big ? 214 : 166} h={big ? 66 : 54} fill="#0b6b1c" line="#bff5c4" size={big ? 44 : 32}>H₂ Tank</Tag>
        </svg>
        <div className="p-4">
        <label className="block">
          <span className="font-bold">☀️ Sunshine on the panel: {sun}%</span>
          <input type="range" min={0} max={100} value={sun} onChange={(e) => setSun(Number(e.target.value))} className="w-full accent-sun-500" />
        </label>
        <p className="mt-2 text-lg">
          Hydrogen made: <strong>{h2.toFixed(1)} units</strong>
          {level !== 'junior' && <span className="text-sm text-muted"> · Notice: two hydrogen bubbles for every oxygen bubble (2H₂O → 2H₂ + O₂)</span>}
        </p>
        </div>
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
