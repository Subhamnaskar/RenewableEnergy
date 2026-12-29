import { useEffect, useRef, type ReactNode } from 'react'
import type { StorySceneId } from '../data/types'

/** Looping SVG animation. `b` starts it part-way through, so repeated items are staggered. */
function A({ a, v, d, b = 0 }: { a: string; v: string; d: number; b?: number }) {
  return <animate attributeName={a} values={v} dur={`${d}s`} begin={`${-b}s`} repeatCount="indefinite" />
}
function Spin({ x, y, d }: { x: number; y: number; d: number }) {
  return <animateTransform attributeName="transform" type="rotate" from={`0 ${x} ${y}`} to={`360 ${x} ${y}`} dur={`${d}s`} repeatCount="indefinite" />
}
const T = ({ x, y, children, size = 16, fill = '#e6f1ff' }: { x: number; y: number; children: ReactNode; size?: number; fill?: string }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="700" fill={fill}>{children}</text>
)
const Ground = ({ fill = '#2f7d4f' }: { fill?: string }) => <rect y="255" width="560" height="60" fill={fill} />

function Sun({ x, y, r = 34 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.5} fill="#fbbf24" opacity="0.2"><A a="r" v={`${r * 1.3};${r * 1.8};${r * 1.3}`} d={4} /></circle>
      <g stroke="#fbbf24" strokeWidth="4" strokeLinecap="round">
        {Array.from({ length: 10 }, (_, k) => {
          const t = (k * Math.PI) / 5
          return <line key={k} x1={x + Math.cos(t) * r * 1.2} y1={y + Math.sin(t) * r * 1.2} x2={x + Math.cos(t) * r * 1.5} y2={y + Math.sin(t) * r * 1.5} />
        })}
        <Spin x={x} y={y} d={24} />
      </g>
      <circle cx={x} cy={y} r={r} fill="#fcd34d" />
    </g>
  )
}

/** Dots travelling along a line, for light, heat or gas. */
function Ray({ x1, y1, x2, y2, color, n = 4, d = 2.5, r = 4 }: { x1: number; y1: number; x2: number; y2: number; color: string; n?: number; d?: number; r?: number }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="2" opacity="0.35" />
      {Array.from({ length: n }, (_, k) => (
        <circle key={k} cx={x1} cy={y1} r={r} fill={color}>
          <A a="cx" v={`${x1};${x2}`} d={d} b={(k * d) / n} />
          <A a="cy" v={`${y1};${y2}`} d={d} b={(k * d) / n} />
        </circle>
      ))}
    </g>
  )
}

function Smoke({ x, y }: { x: number; y: number }) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((k) => (
        <circle key={k} cx={x} cy={y} r="8" fill="#94a3b8" opacity="0.5">
          <A a="cy" v={`${y};${y - 120}`} d={5} b={k} />
          <A a="cx" v={`${x};${x + 60}`} d={5} b={k} />
          <A a="r" v="8;30" d={5} b={k} />
          <A a="opacity" v="0.75;0" d={5} b={k} />
        </circle>
      ))}
    </>
  )
}

function Turbine({ x, y, h = 120, d = 4 }: { x: number; y: number; h?: number; d?: number }) {
  return (
    <g>
      <path d={`M${x - 4} ${y} L${x - 2} ${y - h} L${x + 2} ${y - h} L${x + 4} ${y} Z`} fill="#e2e8f0" />
      <g>
        {[0, 120, 240].map((r) => <path key={r} d={`M${x} ${y - h} l-5 -14 l5 -${h * 0.42} l4 ${h * 0.42} Z`} fill="#fff" transform={`rotate(${r} ${x} ${y - h})`} />)}
        <Spin x={x} y={y - h} d={d} />
      </g>
      <circle cx={x} cy={y - h} r="5" fill="#94a3b8" />
    </g>
  )
}

const Panel = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 40 L20 0 L110 0 L90 40 Z" fill="#1d5f9c" stroke="#9cc9f0" strokeWidth="2" />
    <path d="M10 20 H100 M42 0 L22 40 M65 0 L45 40 M88 0 L68 40" stroke="#9cc9f0" strokeWidth="1" />
    <path d="M45 40 V62" stroke="#94a3b8" strokeWidth="5" />
  </g>
)

function Factory({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <Smoke x={x + 25} y={y - 105} />
      <Smoke x={x + 65} y={y - 85} />
      <rect x={x + 15} y={y - 105} width="20" height="105" fill="#7c4a3a" />
      <rect x={x + 55} y={y - 85} width="20" height="85" fill="#7c4a3a" />
      <rect x={x} y={y - 50} width="130" height="50" fill="#57534e" />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={x + 12 + k * 29} y={y - 35} width="16" height="14" fill="#fcd34d" />)}
    </g>
  )
}

function Plant({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x} ${y} V${y - 95}`} stroke="#4ade80" strokeWidth="6" strokeLinecap="round" />
      {[25, 50, 75].map((h, k) => (
        <g key={h} fill="#22c55e">
          <ellipse cx={x - 22} cy={y - h} rx="22" ry="9" transform={`rotate(20 ${x - 22} ${y - h})`} />
          <ellipse cx={x + 22} cy={y - h - 8} rx={22 - k * 2} ry="9" transform={`rotate(-20 ${x + 22} ${y - h - 8})`} />
        </g>
      ))}
      <circle cx={x} cy={y - 100} r="12" fill="#f472b6"><A a="r" v="10;14;10" d={3} /></circle>
    </g>
  )
}

const SCENES: Record<StorySceneId, { alt: string; art: ReactNode }> = {
  smoke: {
    alt: 'A coal power station and a car sending smoke into the air above a town',
    art: <><Ground fill="#3f4a3f" /><Factory x={70} y={255} /><rect x="330" y="205" width="60" height="50" fill="#cbd5e1" /><path d="M322 205 L360 175 L398 205 Z" fill="#c2603d" /><rect x="430" y="185" width="70" height="70" fill="#94a3b8" /><g><rect x="250" y="262" width="60" height="16" rx="6" fill="#38bdf8" /><circle cx="264" cy="280" r="7" fill="#0f172a" /><circle cx="296" cy="280" r="7" fill="#0f172a" /></g><Smoke x={246} y={262} /></>,
  },
  blanket: {
    alt: 'Earth inside a layer of greenhouse gas; sunlight comes in and some heat is sent back down',
    art: <><Sun x={60} y={60} r={28} /><circle cx="330" cy="175" r="112" fill="#f97316" opacity="0.2"><A a="opacity" v="0.12;0.35;0.12" d={5} /></circle><circle cx="330" cy="175" r="110" fill="none" stroke="#fdba74" strokeWidth="6" strokeDasharray="4 8" /><circle cx="330" cy="175" r="66" fill="#2563eb" /><path d="M295 140 q25 -22 45 0 q-4 26 -22 30 q-24 -6 -23 -30 M340 180 q30 -10 38 10 q-12 30 -28 28 Z" fill="#22c55e" /><Ray x1={95} y1={75} x2={272} y2={150} color="#fde047" /><Ray x1={385} y1={140} x2={425} y2={118} color="#fb7185" n={2} d={2} /><Ray x1={425} y1={122} x2={392} y2={170} color="#fb7185" n={2} d={2} /><T x={480} y={110} size={14}>CO₂ keeps</T><T x={480} y={128} size={14}>some heat in</T></>,
  },
  effects: {
    alt: 'A rising thermometer, a melting glacier and heavy rain',
    art: <><Ground fill="#1e4f7a" /><rect x="82" y="60" width="22" height="140" rx="11" fill="#e2e8f0" /><circle cx="93" cy="210" r="22" fill="#ef4444" /><rect x="88" y="120" width="10" height="90" fill="#ef4444"><A a="y" v="170;80;170" d={7} /><A a="height" v="40;130;40" d={7} /></rect><path d="M190 255 L255 110 L300 170 L330 135 L385 255 Z" fill="#dbeafe" /><path d="M255 110 L275 137 L245 150 L232 160 Z" fill="#fff" />{[230, 280, 340].map((x, k) => <circle key={x} cx={x} cy="225" r="5" fill="#7dd3fc"><A a="cy" v="195;256" d={2} b={k * 0.6} /></circle>)}<g fill="#94a3b8"><circle cx="440" cy="85" r="26" /><circle cx="472" cy="75" r="32" /><circle cx="505" cy="88" r="24" /></g>{[430, 455, 480, 505].map((x, k) => <line key={x} x1={x} x2={x - 5} y1="120" y2="138" stroke="#38bdf8" strokeWidth="4"><A a="y1" v="115;235" d={1.2} b={k * 0.3} /><A a="y2" v="133;253" d={1.2} b={k * 0.3} /></line>)}<T x={93} y={48} size={14}>Hotter</T><T x={280} y={95} size={14}>Melting ice</T><T x={470} y={35} size={14}>Changing rain</T></>,
  },
  renewables: {
    alt: 'Solar panels, wind turbines and a hydro dam under a clear sky',
    art: <><Sun x={70} y={60} /><Ground /><Panel x={40} y={195} /><Turbine x={235} y={255} /><Turbine x={300} y={255} h={95} d={3} /><path d="M385 255 L400 150 L430 150 L445 255 Z" fill="#cbd5e1" /><rect x="445" y="165" width="115" height="90" fill="#2563eb" />{[392, 384, 376].map((x, k) => <circle key={x} cx={x} cy="200" r="5" fill="#7dd3fc"><A a="cy" v="170;252" d={1.4} b={k * 0.45} /></circle>)}<T x={95} y={285} size={14}>Sun</T><T x={268} y={285} size={14}>Wind</T><T x={435} y={285} size={14}>Water</T></>,
  },
  switchoff: {
    alt: 'A light bulb being switched off to save energy',
    art: <><rect width="560" height="315" fill="#0f172a" /><circle cx="210" cy="130" r="95" fill="#fde047" opacity="0.3"><A a="opacity" v="0.35;0.35;0;0" d={5} /></circle><circle cx="210" cy="130" r="42" fill="#475569" /><circle cx="210" cy="130" r="42" fill="#fde047"><A a="opacity" v="1;1;0;0" d={5} /></circle><rect x="194" y="168" width="32" height="26" rx="4" fill="#94a3b8" /><rect x="360" y="85" width="70" height="110" rx="10" fill="#e2e8f0" /><rect x="380" y="105" width="30" height="35" rx="4" fill="#22c55e"><A a="y" v="105;105;140;140" d={5} /></rect><T x={280} y={265} size={20}>Not using it? Switch it off!</T></>,
  },
  lifecycle: {
    alt: 'Bar chart: lifecycle emissions of coal are far higher than solar or wind',
    art: <><line x1="90" y1="250" x2="490" y2="250" stroke="#94a3b8" strokeWidth="3" /><rect x="130" y="60" width="80" height="190" fill="#78716c" /><rect x="250" y="240" width="80" height="10" fill="#fbbf24" /><rect x="370" y="247" width="80" height="3" fill="#38bdf8" /><T x={170} y={275}>Coal</T><T x={290} y={275}>Solar</T><T x={410} y={275}>Wind</T><T x={345} y={90} size={15}>Total emissions for each unit</T><T x={345} y={110} size={15}>of electricity (rough comparison)</T></>,
  },
  sun: {
    alt: 'The glowing sun, with light travelling to a small Earth',
    art: <><Sun x={130} y={155} r={62} /><Ray x1={235} y1={155} x2={440} y2={155} color="#fde047" n={6} d={4} /><circle cx="465" cy="155" r="20" fill="#2563eb" /><path d="M455 145 q12 -9 18 2 q-4 13 -12 12 Z" fill="#22c55e" /><T x={130} y={280}>Sun</T><T x={465} y={205}>Earth</T><T x={340} y={300} size={12} fill="#8fa6c6">Not to scale</T></>,
  },
  lightheat: {
    alt: 'The sun sending yellow light and red heat to a house',
    art: <><Sun x={90} y={75} r={42} /><Ground /><rect x="370" y="180" width="110" height="75" fill="#fff3dc" /><path d="M355 180 L425 125 L495 180 Z" fill="#c2603d" /><rect x="410" y="210" width="28" height="45" fill="#8a5a3b" /><Ray x1={160} y1={85} x2={400} y2={135} color="#fde047" n={5} /><Ray x1={145} y1={120} x2={365} y2={205} color="#fb7185" n={5} d={3.2} /><T x={300} y={92} fill="#fde047">Light</T><T x={225} y={195} fill="#fb7185">Heat</T></>,
  },
  plant: {
    alt: 'A plant growing in sunlight',
    art: <><Sun x={100} y={70} r={40} /><Ground /><Ray x1={160} y1={95} x2={345} y2={165} color="#fde047" /><Ray x1={150} y1={120} x2={335} y2={205} color="#fde047" /><Plant x={375} y={255} /><T x={375} y={285} size={15}>Sunlight + water + air → food</T></>,
  },
  safety: {
    alt: 'Warning sign: never look straight at the sun',
    art: <><Sun x={170} y={140} r={52} /><g><circle cx="390" cy="140" r="70" fill="none" stroke="#ef4444" strokeWidth="14" /><path d="M335 140 Q390 90 445 140 Q390 190 335 140 Z" fill="#fff" /><circle cx="390" cy="140" r="20" fill="#7c4a2d" /><circle cx="390" cy="140" r="9" fill="#0f172a" /><path d="M341 91 L439 189" stroke="#ef4444" strokeWidth="14"><A a="opacity" v="1;0.4;1" d={2} /></path></g><T x={280} y={270} size={20}>Never look straight at the sun</T></>,
  },
  capture: {
    alt: 'A plant and a solar panel both capturing sunlight',
    art: <><Sun x={280} y={60} r={36} /><Ground /><Plant x={120} y={255} /><Panel x={375} y={175} s={1.3} /><Ray x1={240} y1={90} x2={150} y2={155} color="#fde047" /><Ray x1={320} y1={90} x2={430} y2={170} color="#fde047" /><T x={120} y={285}>Makes food</T><T x={440} y={285}>Makes electricity</T></>,
  },
  darkshiny: {
    alt: 'Light soaking into a black surface and bouncing off a shiny one',
    art: <><rect x="60" y="215" width="180" height="26" fill="#1c1917" stroke="#78716c" /><rect x="320" y="215" width="180" height="26" fill="#e2e8f0" /><rect x="60" y="215" width="180" height="26" fill="#ef4444"><A a="opacity" v="0;0.6;0" d={5} /></rect><Ray x1={70} y1={60} x2={150} y2={212} color="#fde047" /><Ray x1={330} y1={60} x2={410} y2={212} color="#fde047" /><Ray x1={410} y1={212} x2={490} y2={60} color="#fde047" /><T x={150} y={270}>Dark: soaks it up, gets hot</T><T x={410} y={270}>Shiny: bounces it away</T></>,
  },
  fusion: {
    alt: 'Hydrogen nuclei joining to make helium and releasing energy',
    art: <><circle cx="150" cy="140" r="22" fill="#38bdf8"><A a="cx" v="110;255;255" d={4} /><A a="opacity" v="1;1;0" d={4} /></circle><circle cx="410" cy="140" r="22" fill="#38bdf8"><A a="cx" v="450;305;305" d={4} /><A a="opacity" v="1;1;0" d={4} /></circle><circle cx="280" cy="140" r="34" fill="#f59e0b" opacity="0.6"><A a="opacity" v="0;0;1" d={4} /></circle><circle cx="280" cy="140" r="60" fill="none" stroke="#fde047" strokeWidth="5" opacity="0.4"><A a="r" v="30;30;120" d={4} /><A a="opacity" v="0;1;0" d={4} /></circle><T x={110} y={200}>Hydrogen</T><T x={450} y={200}>Hydrogen</T><T x={280} y={255} fill="#fde047">Helium + energy</T><T x={280} y={290} size={12} fill="#8fa6c6">Simplified: the real process has several steps</T></>,
  },
  spectrum: {
    alt: 'Sunlight split into ultraviolet, visible light and infrared',
    art: <><Sun x={70} y={150} r={36} />{([['#a78bfa', 'Ultraviolet', 70], ['#fde047', 'Visible light', 150], ['#fb7185', 'Infrared (heat)', 230]] as const).map(([c, t, y]) => <g key={t}><Ray x1={130} y1={150} x2={400} y2={y} color={c} n={5} /><T x={475} y={y + 6} fill={c}>{t}</T></g>)}</>,
  },
  thermalpv: {
    alt: 'A solar water heater using heat beside a solar panel using light',
    art: <><Sun x={280} y={50} r={30} /><Ground /><rect x="70" y="130" width="130" height="28" rx="14" fill="#cbd5e1" />{[80, 102, 124, 146, 168].map((x) => <rect key={x} x={x} y="158" width="12" height="75" rx="6" fill="#1e1b4b" stroke="#818cf8" />)}<Ray x1={245} y1={75} x2={175} y2={170} color="#fb7185" /><Panel x={360} y={170} s={1.3} /><Ray x1={315} y1={75} x2={425} y2={175} color="#fde047" /><T x={135} y={285}>Heat → hot water</T><T x={430} y={285}>Light → electricity</T></>,
  },
  angle: {
    alt: 'The sun moving across the sky above a solar panel, with a passing cloud',
    art: <><Ground /><path d="M60 230 Q280 -90 500 230" fill="none" stroke="#fbbf24" strokeDasharray="6 8" opacity="0.5" strokeWidth="2" /><circle r="26" fill="#fcd34d" cx="0" cy="0"><animateMotion dur="9s" repeatCount="indefinite" path="M60 230 Q280 -90 500 230" /></circle><g fill="#cbd5e1" opacity="0.9"><circle cx="330" cy="95" r="18" /><circle cx="352" cy="87" r="24" /><circle cx="378" cy="96" r="17" /><animateTransform attributeName="transform" type="translate" values="-60 0;90 0;-60 0" dur="14s" repeatCount="indefinite" /></g><Panel x={215} y={182} s={1.2} /><T x={280} y={290}>Low sun, clouds and dust mean less energy</T></>,
  },
}

/** One illustrated scene of an animated story. Movement stops while `playing` is false. */
export default function StoryScene({ id, playing }: { id: StorySceneId; playing: boolean }) {
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (playing && !still) svg.current?.unpauseAnimations()
    else svg.current?.pauseAnimations()
  }, [id, playing])
  const s = SCENES[id]
  return (
    <svg ref={svg} viewBox="0 0 560 315" className="no-screen block w-full" role="img" aria-label={s.alt}>
      <defs>
        <linearGradient id="story-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1f45" />
          <stop offset="1" stopColor="#1e5a8a" />
        </linearGradient>
      </defs>
      <rect width="560" height="315" fill="url(#story-sky)" />
      {s.art}
    </svg>
  )
}
