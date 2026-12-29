import { useEffect, useRef } from 'react'

export type Place = 'home' | 'school' | 'farm' | 'cooker' | 'park'

const ALT: Record<Place, string> = {
  home: 'A home with solar panels on its roof, with a school and a farm behind it',
  school: 'A school with solar panels on its roof',
  farm: 'A farm with a red barn, a windmill, a tractor and sprinklers watering the crops',
  cooker: 'A curved shiny dish reflecting sunlight onto a cooking pot',
  park: 'Long rows of solar panels in a sunny field, sending power to a city',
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

// Positions are pixels in public/ui/solar-cooker.webp (1580 x 568).
/** Sunlight goes to the dish, then bounces to the bottom of the pot. */
const COOK_RAYS = ['M473 138 L886 471 L888 300', 'M512 97 L1000 436 L890 300', 'M552 -5 L1056 259 L905 296', 'M709 -5 L1082 184 L908 292']

function Cooker() {
  return (
    <>
      <image href="/ui/solar-cooker.webp" width={W} height={H} />
      <Sun x={442} y={77} r={105} />
      {/* shine moving over the mirror */}
      <clipPath id="cook-dish"><ellipse cx="1034" cy="345" rx="262" ry="76" transform="rotate(-45 1034 345)" /></clipPath>
      <g clipPath="url(#cook-dish)">
        <g transform="translate(1034 345) rotate(-45)">
          <rect x="-35" y="-90" width="70" height="180" fill="#fff" opacity="0.4">
            <animateTransform attributeName="transform" type="translate" values="-330 0;330 0;330 0" keyTimes="0;0.6;1" dur="4.5s" repeatCount="indefinite" />
          </rect>
        </g>
      </g>
      {COOK_RAYS.map((path, k) => (
        <g key={path}>
          <path d={`M${path.split(' L').slice(1).join(' L')}`} stroke="#fff0a0" strokeWidth="3" fill="none" opacity="0.6" />
          {[0, 1, 2].map((n) => <Move key={n} path={path} d={3} b={n + k * 0.25} r={6} fill="#fffbd6" />)}
        </g>
      ))}
      {/* heat under the pot */}
      <ellipse cx="888" cy="294" rx="70" ry="20" fill="url(#place-sun)">
        <animate attributeName="rx" values="62;95;62" dur="1.6s" repeatCount="indefinite" />
        <animate attributeName="ry" values="16;30;16" dur="1.6s" repeatCount="indefinite" />
      </ellipse>
      {/* steam */}
      {[862, 886, 910, 878].map((x, k) => (
        <circle key={x} cx={x} cy="190" r="8" fill="url(#place-steam)" opacity="0">
          <animate attributeName="cy" values="192;60" dur="3.2s" begin={`${-k * 0.8}s`} repeatCount="indefinite" />
          <animate attributeName="cx" values={`${x};${x + 14};${x - 8};${x + 10}`} dur="3.2s" begin={`${-k * 0.8}s`} repeatCount="indefinite" />
          <animate attributeName="r" values="10;38" dur="3.2s" begin={`${-k * 0.8}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0.9;0" dur="3.2s" begin={`${-k * 0.8}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </>
  )
}

// Positions are pixels in public/ui/solar-park.webp (1580 x 568).
/** Each row of panels, far to near: top and bottom. */
const ROWS = [[281, 305], [309, 337], [340, 385], [389, 443], [449, 524]]
const TO_CITY = ['M180 480 C420 330 700 330 905 262', 'M640 480 C700 380 820 330 945 258', 'M1060 480 C1080 400 1040 330 1005 256', 'M1440 480 C1380 360 1220 320 1095 256']
const LIT = [[948, 190], [962, 206], [950, 224], [1024, 150], [1038, 172], [1026, 196], [1040, 218], [1084, 196], [1098, 214], [900, 212], [912, 230]]

function Park() {
  return (
    <>
      <image href="/ui/solar-park.webp" width={W} height={H} />
      <Sun x={335} y={98} r={110} />
      {['M368 160 L300 300', 'M390 145 L560 350', 'M400 125 L820 400', 'M352 165 L400 420'].map((p, k) => [0, 1].map((n) => <Move key={`${k}-${n}`} path={p} d={2.4} b={n * 1.2 + k * 0.3} r={5} />))}
      {/* sunlight sweeping over the rows */}
      {ROWS.map(([top, bottom], r) => (
        <g key={top} clipPath={`url(#park-${r})`}>
          <clipPath id={`park-${r}`}><rect y={top} width={W} height={bottom - top} /></clipPath>
          <path d={`M0 ${bottom} H${90 + r * 35} l${(bottom - top) * 0.55} ${top - bottom} H${(bottom - top) * 0.55} Z`} fill="#eaf7ff" opacity="0.38">
            <animateTransform attributeName="transform" type="translate" values={`-300 0;${W + 60} 0;${W + 60} 0`} keyTimes="0;0.7;1" dur="5.5s" begin={`${-r * 0.22}s`} repeatCount="indefinite" />
          </path>
        </g>
      ))}
      {/* power going to the city */}
      {TO_CITY.map((p, k) => (
        <g key={p}>
          <path d={p} stroke="#7dffb0" strokeWidth="2.5" strokeDasharray="3 9" fill="none" opacity="0.55" />
          {[0, 1, 2].map((n) => <Move key={n} path={p} d={3} b={n + k * 0.35} r={6} fill="#5dffa0" />)}
        </g>
      ))}
      {LIT.map(([x, y], k) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="7" height="9" rx="1" fill="#ffe27a">
          <animate attributeName="opacity" values="0.95;0.15;0.95" dur={`${2 + (k % 4) * 0.5}s`} repeatCount="indefinite" />
        </rect>
      ))}
      {/* water from the field sprinklers */}
      {[1234, 1457, 1535].map((x, i) =>
        [-18, -9, 0, 9, 18].map((dx, k) =>
          [0, 1].map((n) => (
            <circle key={`${x}-${dx}-${n}`} r="1.8" fill="#f0fbff">
              <animateMotion path={`M${x} ${i ? 252 : 250} L${x + dx} 279`} dur="0.9s" begin={`${-n * 0.45 - k * 0.13}s`} repeatCount="indefinite" />
            </circle>
          )),
        ),
      )}
    </>
  )
}

/** Animated pictures for the "home, school and farm" lesson. */
export default function SolarPlaces({ place }: { place: Place }) {
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) svg.current?.pauseAnimations()
  }, [])
  return (
    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio={`${place === 'farm' ? 'xMaxYMid' : 'xMidYMid'} slice`} className="block aspect-video w-full sm:aspect-[1580/568]" role="img" aria-label={ALT[place]}>
      <defs>
        <radialGradient id="place-sun">
          <stop offset="0.35" stopColor="#ffd45c" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffb02e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="place-steam">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {place === 'cooker' ? <Cooker /> : place === 'park' ? <Park /> : <Places place={place} />}
    </svg>
  )
}
