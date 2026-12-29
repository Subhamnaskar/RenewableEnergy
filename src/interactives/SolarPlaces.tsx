import { useEffect, useRef } from 'react'

export type Place = 'home' | 'school' | 'farm' | 'cooker' | 'park'

const ALT: Record<Place, string> = {
  home: 'A home with solar panels on its roof, with a school and a farm behind it',
  school: 'A school with solar panels on its roof',
  farm: 'A farm with a red barn, a windmill, a tractor and sprinklers watering the crops',
  cooker: 'A curved shiny dish reflecting sunlight onto a cooking pot',
  park: 'Long rows of solar panels in a sunny desert, sending power to a city',
}

// Positions are pixels in public/ui/solar-places.webp (1580 x 568).
const W = 1580
const H = 568
/** Where the view moves to for each place: left, top and width. */
const VIEW = { home: [0, 0, W], school: [715, 208, 660], farm: [740, 172, 840] }
const PANELS = {
  home: 'M447 128 L740 165 L848 285 L548 262 Z',
  school1: 'M866 247 L975 256 L996 307 L893 301 Z',
  school2: 'M1106 267 L1197 273 L1216 321 L1135 317 Z',
}
const RAYS = ['M1190 150 L800 190', 'M1186 134 L700 172', 'M1200 170 L950 262', 'M1215 185 L1165 275', 'M1195 162 L880 252']

const Move = ({ path, d, b = 0, r = 6, fill = '#fff3b0' }: { path: string; d: number; b?: number; r?: number; fill?: string }) => (
  <g>
    <circle r={r * 1.9} fill={fill} opacity="0.3" />
    <circle r={r} fill={fill} />
    <animateMotion path={path} dur={`${d}s`} begin={`${-b}s`} repeatCount="indefinite" />
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.85;1" dur={`${d}s`} begin={`${-b}s`} repeatCount="indefinite" />
  </g>
)

const Sun = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <circle cx={x} cy={y} r={r} fill="url(#place-sun)">
    <animate attributeName="r" values={`${r};${r * 1.3};${r}`} dur="3.5s" repeatCount="indefinite" />
  </circle>
)

function Sprinkler({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x} ${y} V${y - 24}`} stroke="#5b6b80" strokeWidth="4" strokeLinecap="round" />
      {[-70, -45, -22, 22, 45, 70].map((dx, k) =>
        [0, 1, 2].map((n) => (
          <circle key={`${dx}-${n}`} r="2.6" fill="#c9efff">
            <animateMotion path={`M${x} ${y - 25} Q${x + dx * 0.55} ${y - 78} ${x + dx} ${y + 4}`} dur="1.1s" begin={`${-n * 0.37 - k * 0.09}s`} repeatCount="indefinite" />
          </circle>
        )),
      )}
    </g>
  )
}

function Places({ place }: { place: 'home' | 'school' | 'farm' }) {
  const [x, y, w] = VIEW[place]
  return (
    <g style={{ transform: `scale(${W / w}) translate(${-x}px, ${-y}px)`, transformOrigin: '0 0' }} className="transition-transform duration-1000 ease-in-out motion-reduce:transition-none">
      <image href="/ui/solar-places.webp" width={W} height={H} />
      <Sun x={1249} y={124} r={105} />
      {RAYS.map((p, k) => [0, 1].map((n) => <Move key={`${k}-${n}`} path={p} d={2.2} b={n * 1.1 + k * 0.3} r={4} />))}
      {Object.entries(PANELS).map(([id, d]) => (
        <g key={id} clipPath={`url(#place-${id})`}>
          <clipPath id={`place-${id}`}><path d={d} /></clipPath>
          <path d="M0 330 H50 L150 110 H100 Z" fill="#e8f6ff" opacity="0.42">
            <animateTransform attributeName="transform" type="translate" values={id === 'home' ? '320 0;900 0;900 0' : id === 'school1' ? '740 0;1010 0;1010 0' : '980 0;1240 0;1240 0'} keyTimes="0;0.5;1" dur="4.5s" repeatCount="indefinite" />
          </path>
        </g>
      ))}
      {/* windmill */}
      <path d="M1416 254 L1424 212 L1439 254 M1424 214 L1464 219" stroke="#7a6a62" strokeWidth="2.5" fill="none" />
      <path d="M1462 207 L1477 208 L1475 232 L1460 227 Z" fill="#dcd3e2" />
      <g transform="translate(1424 212)">
        <g>
          <circle r="18" fill="none" stroke="#59677c" strokeWidth="1.2" />
          {Array.from({ length: 16 }, (_, k) => (
            <g key={k} transform={`rotate(${k * 22.5})`}>
              <path d="M0 0 V-18" stroke="#59677c" strokeWidth="1" />
              <path d="M-2.2 -17 L-4.6 -39 L4 -40 L2 -17 Z" fill={k % 4 === 0 ? '#c9b8b2' : '#98939f'} />
            </g>
          ))}
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="6s" repeatCount="indefinite" />
        </g>
        <circle r="5" fill="#2b3444" />
      </g>
      {place === 'farm' && <g className="pop"><Sprinkler x={1085} y={468} /><Sprinkler x={1235} y={466} /><Sprinkler x={1370} y={468} /></g>}
    </g>
  )
}

/** A dish that focuses sunlight on a pot. The dish is drawn upright, then tilted to face the sun. */
function Cooker() {
  const dish = (x: number) => 118 * Math.sqrt(1 - (x / 205) ** 2)
  return (
    <>
      <rect width={W} height={H} fill="url(#place-sky)" />
      <path d="M0 420 Q300 350 620 400 T1200 390 T1580 405 V568 H0 Z" fill="#2c7a3d" />
      <path d="M0 470 Q420 410 880 452 T1580 446 V568 H0 Z" fill="url(#place-grass)" />
      <Sun x={532} y={62} r={120} />
      <circle cx="532" cy="62" r="46" fill="#ffc52e" stroke="#ffe680" strokeWidth="5" />
      {/* stand */}
      <ellipse cx="900" cy="520" rx="190" ry="16" fill="#0b2a18" opacity="0.4" />
      <path d="M940 430 L820 518 M940 430 L1010 518 M940 430 L920 522" stroke="#8b98ab" strokeWidth="12" strokeLinecap="round" />
      <g transform="translate(900 370) rotate(-50)">
        <path d="M-205 0 A205 118 0 0 0 205 0 Z" fill="url(#place-metal)" stroke="#6d7c92" strokeWidth="3" />
        <ellipse rx="205" ry="52" fill="url(#place-mirror)" stroke="#fff" strokeWidth="5" />
        {[-130, -65, 0, 65, 130].map((x) => <path key={x} d={`M${x} ${-52 * Math.sqrt(1 - (x / 205) ** 2)} Q${x * 1.08} 0 ${x} ${52 * Math.sqrt(1 - (x / 205) ** 2)}`} stroke="#7f9cc0" strokeWidth="2" fill="none" />)}
        <path d="M0 40 V-125" stroke="#3f4b5f" strokeWidth="11" strokeLinecap="round" />
        {[-150, -75, 75, 150].map((x, k) => {
          const hit = dish(x) * 0.3
          return (
            <g key={x}>
              <path d={`M${x} -620 V${hit} L${x * 0.12} -122`} stroke="#ffe14d" strokeWidth="5" fill="none" opacity="0.5" />
              {[0, 1, 2].map((n) => <Move key={n} path={`M${x} -620 V${hit} L${x * 0.12} -122`} d={3.3} b={n * 1.1 + k * 0.2} fill="#fff6bf" />)}
            </g>
          )
        })}
      </g>
      {/* pot at the bright spot */}
      <Sun x={798} y={286} r={62} />
      <g transform="translate(798 280)">
        <path d="M-46 -22 H46 V14 Q46 34 24 34 H-24 Q-46 34 -46 14 Z" fill="url(#place-pot)" stroke="#1c2432" strokeWidth="3" />
        <ellipse cy="-22" rx="47" ry="11" fill="#fdf6e3" stroke="#1c2432" strokeWidth="4" />
        <path d="M-46 -6 H-64 M46 -6 H64" stroke="#1c2432" strokeWidth="9" strokeLinecap="round" />
        {[-20, 2, 22].map((x, k) => (
          <circle key={x} cx={x} cy="-36" r="9" fill="#fff" opacity="0">
            <animate attributeName="cy" values="-34;-140" dur="2.8s" begin={`${-k * 0.9}s`} repeatCount="indefinite" />
            <animate attributeName="r" values="7;24" dur="2.8s" begin={`${-k * 0.9}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0.55;0" dur="2.8s" begin={`${-k * 0.9}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
    </>
  )
}

// Rows of panels, far to near: top, height and panel width.
const ROWS = [[288, 22, 46], [322, 32, 68], [368, 46, 100], [432, 68, 148]]
const POWER = 'M1580 300 L1390 262 L1210 278 L1040 252'

function Park() {
  return (
    <>
      <rect width={W} height={H} fill="url(#place-sky)" />
      <Sun x={330} y={100} r={150} />
      <circle cx="330" cy="100" r="58" fill="#ffc52e" stroke="#ffe680" strokeWidth="6" />
      {/* city */}
      <g fill="#7fa3d6">
        {[[900, 60], [934, 92], [972, 70], [1006, 116], [1046, 80], [1084, 52]].map(([x, h]) => <rect key={x} x={x} y={272 - h} width="30" height={h} rx="2" />)}
      </g>
      <g fill="#ffe08a">
        {[[942, 196], [954, 212], [1014, 172], [1026, 190], [1014, 208], [1054, 206], [980, 218]].map(([x, y], k) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="7" height="9"><animate attributeName="opacity" values="1;0.35;1" dur={`${2 + (k % 3)}s`} repeatCount="indefinite" /></rect>
        ))}
      </g>
      <path d="M0 270 Q220 236 470 264 T930 262 T1580 258 V568 H0 Z" fill="#d99a4e" />
      <path d="M0 292 Q400 262 820 284 T1580 280 V568 H0 Z" fill="url(#place-sand)" />
      {/* power line to the city */}
      <path d={POWER} stroke="#27344b" strokeWidth="3" fill="none" />
      {[[1390, 262, 1], [1210, 278, 0.8]].map(([x, y, s]) => (
        <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M-16 64 L0 -14 L16 64 M-10 34 L10 34 M-20 0 H20" stroke="#3a4860" strokeWidth="4" fill="none" />
      ))}
      {[0, 1, 2, 3, 4].map((n) => <Move key={n} path={POWER} d={3} b={n * 0.6} r={5} fill="#7dffb0" />)}
      {ROWS.map(([y, h, w], r) => {
        const n = Math.ceil(W / w) + 1
        const lean = h * 0.35
        return (
          <g key={y} transform={`translate(${-(r * 37) % w} 0)`}>
            <rect y={y + h} width={W + w * 2} height={h * 0.28} fill="#7a4a1c" opacity="0.35" />
            {Array.from({ length: n }, (_, k) => {
              const x = k * w
              const at = (u: number, v: number) => `${x + lean * (1 - v) + u * (w - 5)} ${y + v * h}`
              return (
                <g key={k}>
                  <path d={`M${x + w / 2} ${y + h * 0.7} v${h * 0.6}`} stroke="#5d6b80" strokeWidth={h * 0.08} />
                  <path d={`M${at(0, 0)} L${at(1, 0)} L${at(1, 1)} L${at(0, 1)} Z`} fill="url(#place-pv)" stroke="#e6f1ff" strokeWidth={h * 0.045} />
                  <path d={`M${at(0.25, 0)} L${at(0.25, 1)} M${at(0.5, 0)} L${at(0.5, 1)} M${at(0.75, 0)} L${at(0.75, 1)} M${at(0, 0.5)} L${at(1, 0.5)}`} stroke="#8fbaf0" strokeWidth={h * 0.02} />
                  <path d={`M${at(0, 0)} L${at(1, 0)} L${at(1, 1)} L${at(0, 1)} Z`} fill="#fff" opacity="0">
                    <animate attributeName="opacity" values="0;0.5;0;0" keyTimes="0;0.08;0.2;1" dur="4s" begin={`${(k / n) * 2 + r * 0.25 - 4}s`} repeatCount="indefinite" />
                  </path>
                </g>
              )
            })}
          </g>
        )
      })}
    </>
  )
}

/** Animated pictures for the "home, school and farm" lesson. */
export default function SolarPlaces({ place }: { place: Place }) {
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) svg.current?.pauseAnimations()
  }, [])
  const line = (id: string, stops: string[]) => (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">{stops.map((c, k) => <stop key={c} offset={k / (stops.length - 1)} stopColor={c} />)}</linearGradient>
  )
  return (
    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio={`${place === 'farm' ? 'xMaxYMid' : 'xMidYMid'} slice`} className="block aspect-video w-full sm:aspect-[1580/568]" role="img" aria-label={ALT[place]}>
      <defs>
        <radialGradient id="place-sun">
          <stop offset="0.35" stopColor="#ffd45c" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffb02e" stopOpacity="0" />
        </radialGradient>
        {line('place-sky', ['#05358f', '#1f7fe0', '#9fd2ff'])}
        {line('place-grass', ['#5fb83c', '#2d7d2a'])}
        {line('place-sand', ['#f0bd6c', '#c98238'])}
        {line('place-metal', ['#c3cedd', '#5c6b82'])}
        {line('place-mirror', ['#9fc4ee', '#f4faff', '#a9c8ea'])}
        {line('place-pot', ['#566176', '#262f3f'])}
        {line('place-pv', ['#2f6fd8', '#0d2f86'])}
      </defs>
      {place === 'cooker' ? <Cooker /> : place === 'park' ? <Park /> : <Places place={place} />}
    </svg>
  )
}
