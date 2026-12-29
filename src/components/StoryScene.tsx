import { useEffect, useRef, type ReactNode } from 'react'
import type { StorySceneId } from '../data/types'

/** Looping SVG animation. `b` starts it part-way through, so repeated items are staggered. */
function A({ a, v, d, b = 0, t }: { a: string; v: string; d: number; b?: number; t?: string }) {
  return <animate attributeName={a} values={v} keyTimes={t} dur={`${d}s`} begin={`${-b}s`} repeatCount="indefinite" />
}

/** Glowing dots that travel along a path: light, heat or water. */
function Flow({ path, color = '#ffe75e', n = 4, d = 2.4, r = 2.4 }: { path: string; color?: string; n?: number; d?: number; r?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, k) => (
        <g key={k} opacity="0">
          <circle r={r * 2.2} fill={color} opacity="0.3" />
          <circle r={r} fill={color} />
          <circle r={r * 0.45} fill="#fff" />
          <animateMotion path={path} dur={`${d}s`} begin={`${(-k * d) / n}s`} repeatCount="indefinite" />
          <A a="opacity" v="0;1;1;0" t="0;0.12;0.85;1" d={d} b={(k * d) / n} />
        </g>
      ))}
    </>
  )
}

/** A soft pulsing glow over a sun. */
const Glow = ({ x, y, r, d = 3 }: { x: number; y: number; r: number; d?: number }) => (
  <circle cx={x} cy={y} r={r} fill="url(#story-glow)"><A a="r" v={`${r};${r * 1.35};${r}`} d={d} /><A a="opacity" v="0.25;0.85;0.25" d={d} /></circle>
)

function Smoke({ x, y, n = 6, size = 1, to = 48, rise = 62, d = 6 }: { x: number; y: number; n?: number; size?: number; to?: number; rise?: number; d?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const b = (k * d) / n
        return (
          <circle key={k} r="0" fill="url(#story-puff)">
            <A a="cx" v={`${x};${x + to * 0.3};${x + to}`} d={d} b={b} />
            <A a="cy" v={`${y};${y - rise * 0.6};${y - rise}`} d={d} b={b} />
            <A a="r" v={`${5 * size};${13 * size};${22 * size}`} d={d} b={b} />
            <A a="opacity" v="0;0.95;0.6;0" d={d} b={b} />
          </circle>
        )
      })}
    </>
  )
}

/** Turbine blades, drawn over the tower in the picture. */
function Rotor({ x, y, r, d }: { x: number; y: number; r: number; d: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g>
        {[0, 120, 240].map((a) => (
          <path key={a} transform={`rotate(${a})`} d={`M${-r * 0.03} 0 L${-r * 0.085} ${-r * 0.28} L0 ${-r} L${r * 0.05} ${-r * 0.25} L${r * 0.04} 0 Z`} fill="#f8fbff" stroke="#a9bdd6" strokeWidth="0.4" />
        ))}
        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur={`${d}s`} repeatCount="indefinite" />
      </g>
      <circle r={r * 0.09} fill="#e2eaf4" stroke="#8fa3bd" strokeWidth="0.5" />
    </g>
  )
}

/** Light sliding over a solar panel. `points` is the panel's outline. */
function Shine({ id, points, x0, x1, y0, y1, d = 4 }: { id: string; points: string; x0: number; x1: number; y0: number; y1: number; d?: number }) {
  const w = (x1 - x0) * 0.22
  return (
    <>
      <clipPath id={`story-${id}`}><polygon points={points} /></clipPath>
      <g clipPath={`url(#story-${id})`}>
        <path d={`M0 ${y1} l${w} 0 l${(y1 - y0) * 0.5} ${y0 - y1} l${-w} 0 Z`} fill="#dff3ff" opacity="0.45">
          <animateTransform attributeName="transform" type="translate" values={`${x0 - w * 3} 0;${x1 + w} 0;${x1 + w} 0`} keyTimes="0;0.6;1" dur={`${d}s`} repeatCount="indefinite" />
        </path>
      </g>
    </>
  )
}

const Label = ({ x, y, children, fill = '#fff', size = 13 }: { x: number; y: number; children: ReactNode; fill?: string; size?: number }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="700" fill={fill}>{children}</text>
)

interface Scene {
  /** What the picture shows, for people using a screen reader. */
  alt: string
  /** Where the picture was in the original sheet: x, y, width, height. Positions in `move` use the same numbers. */
  box: [number, number, number, number]
  move: ReactNode
}

const X = [18, 433, 852, 1271]
const W = [383, 387, 388, 383]
const box = (col: number, y: number, h: number): Scene['box'] => [X[col], y, W[col], h]

const SCENES: Record<StorySceneId, Scene> = {
  smoke: {
    alt: 'A coal power station with smoke pouring from its chimneys, a heap of coal and a car',
    box: box(0, 20, 238),
    move: <><Smoke x={126} y={126} /><Smoke x={195} y={130} size={0.85} rise={58} /><Smoke x={299} y={150} n={4} size={0.8} to={26} rise={42} d={7} /></>,
  },
  blanket: {
    alt: 'Sunlight reaches Earth, and a glowing layer of gas keeps some of the heat in. Label: CO₂ keeps some heat in',
    box: box(1, 20, 238),
    move: (
      <>
        <Glow x={468} y={92} r={30} />
        <circle cx="650" cy="158" r="99" fill="none" stroke="#ff7a3c" strokeWidth="8"><A a="opacity" v="0.05;0.55;0.05" d={3.5} /></circle>
        <Flow path="M496 104 L574 128" /><Flow path="M492 116 L562 156" d={2.7} /><Flow path="M482 124 L570 200" d={3} />
        {/* Heat leaves the ground, meets the gas and comes back. */}
        {[[728, 200, 744, 212, 716, 224], [708, 228, 719, 242, 690, 243], [600, 232, 588, 243, 618, 243]].map(([a, b, c, d, e, f]) => <Flow key={a} path={`M${a} ${b} L${c} ${d} L${e} ${f}`} color="#ff5a4a" n={2} d={2.6} />)}
      </>
    ),
  },
  effects: {
    alt: 'A thermometer showing rising heat, melting ice with a polar bear, and a rain cloud',
    box: box(2, 20, 238),
    move: (
      <>
        <rect x="904.5" y="84" width="13" height="0" fill="#d7e6f5"><A a="height" v="66;12;12;66" t="0;0.6;0.8;1" d={7} /></rect>
        <circle cx="911" cy="211" r="22" fill="#ff5a4a" opacity="0"><A a="opacity" v="0;0.45;0.45;0" t="0;0.6;0.8;1" d={7} /></circle>
        {[[952, 188], [982, 172], [1012, 180], [1046, 186], [1088, 194]].map(([x, y], k) => <ellipse key={x} cx={x} cy={y} rx="1.8" ry="2.8" fill="#bdf0ff" stroke="#4db8ea" strokeWidth="0.5"><A a="cy" v={`${y};${y};216`} t="0;0.3;1" d={2.2} b={k * 0.47} /><A a="opacity" v="0;1;0.9;0" d={2.2} b={k * 0.47} /></ellipse>)}
        {[1164, 1176, 1189, 1202, 1214].map((x, k) => <path key={x} d={`M${x} 124 l-3 10`} stroke="#7fd4ff" strokeWidth="1.8" strokeLinecap="round"><animateTransform attributeName="transform" type="translate" values="0 0;-9 32" dur="1s" begin={`${-k * 0.23}s`} repeatCount="indefinite" /><A a="opacity" v="0;1;0" d={1} b={k * 0.23} /></path>)}
      </>
    ),
  },
  renewables: {
    alt: 'Solar panels, turning wind turbines and a dam with rushing water, under a sunny sky',
    box: box(3, 20, 238),
    move: (
      <>
        <Glow x={1349} y={90} r={46} />
        <Rotor x={1439} y={108} r={34} d={3.2} /><Rotor x={1491} y={98} r={45} d={4.4} />
        <Shine id="farm" points="1322,176 1440,170 1414,240 1291,234" x0={1291} x1={1440} y0={170} y1={240} />
        <g stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="7 9" opacity="0.75">
          {[[1524, 1518], [1532, 1527], [1541, 1537], [1557, 1552], [1566, 1563], [1575, 1574], [1590, 1590], [1599, 1602], [1607, 1611]].map(([a, b], k) => <path key={a} d={`M${a} 193 Q${(a + b) / 2} 205 ${b} 231`} fill="none"><A a="stroke-dashoffset" v="16;0" d={0.55 + (k % 3) * 0.08} /></path>)}
        </g>
        {[1520, 1536, 1554, 1572, 1590, 1608].map((x, k) => <circle key={x} cx={x} cy="235" r="5" fill="url(#story-puff)"><A a="r" v="4;11;4" d={1.4} b={k * 0.3} /></circle>)}
      </>
    ),
  },
  switchoff: {
    alt: 'A glowing light bulb turns off with its switch. Label: Not using it? Switch it off!',
    box: box(0, 286, 215),
    move: (
      <>
        <circle cx="144" cy="368" r="62" fill="url(#story-glow)"><A a="opacity" v="0.6;0.6;0;0" t="0;0.45;0.5;1" d={5} /></circle>
        <g style={{ mixBlendMode: 'multiply' }}>
          <circle cx="144" cy="370" r="82" fill="url(#story-dark)"><A a="opacity" v="0;0;1;1" t="0;0.45;0.5;1" d={5} /></circle>
          <rect x="288" y="360" width="23" height="14" rx="2" fill="#23382c"><A a="opacity" v="0;0;0.95;0.95" t="0;0.45;0.5;1" d={5} /></rect>
          <path d="M281 381 h38 v28 h-38 Z" fill="#8fa0b8"><A a="opacity" v="0;0;0.7;0.7" t="0;0.45;0.5;1" d={5} /></path>
        </g>
      </>
    ),
  },
  lifecycle: {
    alt: 'Total emissions for each unit of electricity: coal is far higher than solar or wind',
    box: box(1, 286, 215),
    move: <><Smoke x={513} y={346} n={5} size={0.6} to={46} rise={32} d={5} /><rect x="607" y="464" width="56" height="7" rx="1" fill="#ffb81c" stroke="#ffd76a" strokeWidth="0.6" /><Rotor x={740} y={408} r={30} d={3.4} /></>,
  },
  sun: {
    alt: 'The glowing sun with light travelling to Earth',
    box: box(2, 286, 215),
    move: <><Glow x={932} y={393} r={74} d={4} /><Flow path="M994 382 Q1060 356 1138 372" n={5} d={4} r={3} /><Flow path="M994 393 Q1050 402 1122 404" n={5} d={4} r={3} /><Flow path="M994 408 Q1060 438 1136 432" n={5} d={4} r={3} /><Label x={1070} y={492} size={9} fill="#a9c1e6">Not to scale</Label></>,
  },
  lightheat: {
    alt: 'The sun sending light and heat to a house',
    box: box(3, 286, 215),
    move: (
      <>
        <Glow x={1328} y={336} r={32} />
        <Flow path="M1352 340 L1452 374" /><Flow path="M1350 346 L1436 392" d={2.7} />
        <Flow path="M1342 356 L1422 428" color="#ff5a4a" d={3} /><Flow path="M1336 360 L1408 446" color="#ff5a4a" d={3.3} />
        <Label x={1416} y={344} fill="#ffe75e">Light</Label><Label x={1342} y={412} fill="#ff8a7c">Heat</Label>
      </>
    ),
  },
  plant: {
    alt: 'A young plant growing in sunlight. Label: Sunlight + water + air = food',
    box: box(0, 528, 193),
    move: (
      <>
        <Glow x={77} y={581} r={36} />
        <Flow path="M102 588 L190 606" /><Flow path="M98 596 L186 636" d={2.7} />
        <Flow path="M176 690 Q214 684 227 668 L229 622" color="#4db8ff" n={3} d={3} r={2} />
        <Flow path="M282 676 Q268 640 250 634" color="#d6e6f7" n={3} d={3} r={2} />
        <rect x="300" y="573" width="84" height="76" rx="7" fill="#0a2c60" stroke="#4fd0ff" strokeWidth="1.2" />
        <Label x={342} y={589}>Sunlight</Label><Label x={342} y={606}>+ Water</Label><Label x={342} y={623}>+ Air</Label><Label x={342} y={640} fill="#8dff9a">= Food</Label>
      </>
    ),
  },
  safety: {
    alt: 'A crossed-out eye beside the sun. Label: Never look straight at the sun',
    box: box(1, 528, 193),
    move: <><Glow x={525} y={626} r={56} /><circle cx="686" cy="620" r="61" fill="none" stroke="#ff4d4d" strokeWidth="6" opacity="0"><A a="r" v="61;74" d={1.8} /><A a="opacity" v="0.9;0" d={1.8} /></circle></>,
  },
  capture: {
    alt: 'A plant and a solar panel, both catching sunlight',
    box: box(2, 528, 193),
    move: <><Glow x={917} y={574} r={30} /><Flow path="M936 584 L966 610" n={3} d={1.8} /><Flow path="M930 594 L952 634" n={3} d={2} /><Flow path="M942 574 L1062 592" n={5} d={2.8} /><Flow path="M942 580 L1056 622" n={5} d={3} /><Shine id="capture" points="1063,570 1207,565 1177,671 1031,664" x0={1031} x1={1207} y0={565} y1={671} /></>,
  },
  darkshiny: {
    alt: 'Light sinks into a dark block, which heats up, and bounces off a shiny block',
    box: box(3, 528, 193),
    move: (
      <>
        <path d="M1301 618 L1355 609 L1442 616 L1442 660 L1370 671 L1301 666 Z" fill="#ff4a1c"><A a="opacity" v="0.05;0.5;0.05" d={4} /></path>
        <Flow path="M1318 548 L1350 616" d={1.8} n={3} /><Flow path="M1344 548 L1376 616" d={1.8} n={3} /><Flow path="M1370 548 L1402 616" d={1.8} n={3} />
        <Flow path="M1506 548 L1536 608 L1566 548" d={2.6} n={5} /><Flow path="M1550 548 L1580 608 L1610 548" d={2.6} n={5} />
      </>
    ),
  },
  fusion: {
    alt: 'The hot centre of the sun. Label: Hydrogen becomes helium and energy',
    box: box(0, 749, 169),
    move: (
      <>
        <Glow x={140} y={838} r={36} d={2} />
        <circle cx="140" cy="838" r="30" fill="none" stroke="#fff3a0" strokeWidth="3" opacity="0"><A a="r" v="16;92" d={2.6} /><A a="opacity" v="0.9;0" d={2.6} /></circle>
        <circle cx="325" cy="831" r="13" fill="url(#story-glow)"><A a="r" v="13;24;13" d={1.6} /></circle>
        {[0, 60, 120].map((a, k) => <g key={a} transform={`translate(325 831) rotate(${a + 0})`}><circle r="3.2" fill="#bdf3ff" stroke="#3fc6ff"><animateMotion path="M-49 0 A49 17 0 1 1 49 0 A49 17 0 1 1 -49 0" dur={`${2.2 + k * 0.4}s`} repeatCount="indefinite" /></circle></g>)}
      </>
    ),
  },
  spectrum: {
    alt: 'Sunlight split into ultraviolet, visible light and infrared (heat)',
    box: box(1, 749, 169),
    move: <><Glow x={498} y={844} r={52} /><Flow path="M546 832 L700 791" color="#a98bff" n={5} r={3} /><Flow path="M548 840 L700 839" color="#7dff6a" n={5} r={3} /><Flow path="M546 848 L700 887" color="#ff5c7c" n={5} r={3} /></>,
  },
  thermalpv: {
    alt: 'A solar panel and a solar water heater tank on a roof, catching sunlight',
    box: box(2, 749, 169),
    move: <><Shine id="roof" points="978,802 1085,793 1034,884 920,892" x0={920} x1={1085} y0={793} y1={892} /><Flow path="M920 762 L972 838" n={4} /><Flow path="M958 760 L1010 836" n={4} d={2.6} /><Flow path="M996 758 L1046 828" n={4} d={2.2} /><Flow path="M1070 752 L1108 812" color="#ff6a50" n={3} d={2} /><Flow path="M1104 752 L1136 808" color="#ff6a50" n={3} d={2.3} /><path d="M1088 812 H1160 V852 H1088 Z" fill="#ff5a2c"><A a="opacity" v="0;0.28;0" d={3.5} /></path></>,
  },
  angle: {
    alt: 'The sun moving along its path across the sky, from morning to evening',
    box: box(3, 749, 169),
    move: (
      <g>
        <circle r="34" fill="url(#story-glow)" /><circle r="15" fill="#ffe26a" /><circle r="11" fill="#fff6c4" />
        <animateMotion path="M1284 886 Q1296 868 1314 854 Q1344 834 1378 822 Q1424 802 1469 802 Q1512 803 1555 822 Q1586 836 1612 854 Q1632 868 1644 886" dur="9s" repeatCount="indefinite" />
        <A a="opacity" v="0;1;1;0" t="0;0.06;0.94;1" d={9} />
      </g>
    ),
  },
}

export const sceneImage = (id: StorySceneId) => `/ui/story/${id}.webp`

/** One picture of an animated story, with moving parts drawn on top. Movement stops while `playing` is false. */
export default function StoryScene({ id, playing }: { id: StorySceneId; playing: boolean }) {
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (playing && !still) svg.current?.unpauseAnimations()
    else svg.current?.pauseAnimations()
  }, [id, playing])
  const { alt, box: [x, y, w, h], move } = SCENES[id]
  // Pictures less wide than the frame fade into it at the sides.
  const fade = w / h < 1.9 ? '[mask-image:linear-gradient(90deg,#0000,#000_3%,#000_97%,#0000)]' : ''
  const g = (gid: string, stops: [number, string, number][]) => (
    <radialGradient id={gid}>{stops.map(([o, c, a]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />)}</radialGradient>
  )
  return (
    <div className="relative grid aspect-video place-items-center overflow-hidden bg-[#061a45] sm:aspect-2/1">
      {/* The pictures have slightly different shapes, so a soft copy fills the edges. */}
      <img src={sceneImage(id)} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-2xl" />
      <svg ref={svg} viewBox={`${x} ${y} ${w} ${h}`} className={`no-screen relative max-h-full max-w-full ${fade}`} style={{ aspectRatio: `${w} / ${h}`, height: '100%' }} role="img" aria-label={alt}>
        <defs>
          {g('story-glow', [[0, '#fff6b0', 0.85], [0.45, '#ffc83a', 0.45], [1, '#ff9a1a', 0]])}
          {g('story-puff', [[0, '#eef3fa', 0.7], [0.55, '#c9d3e0', 0.45], [1, '#aab8ca', 0]])}
          {g('story-dark', [[0, '#3a4560', 1], [0.55, '#4a5775', 1], [1, '#ffffff', 1]])}
        </defs>
        <image href={sceneImage(id)} x={x} y={y} width={w} height={h} />
        {move}
      </svg>
    </div>
  )
}
