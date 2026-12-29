import { useEffect, useRef } from 'react'
import { SYSTEM_KW } from '../lib/solarDay'
import { PARTS, type PartInfo } from './RooftopDiagram'

/** The parts labelled in the picture. It has no net meter or panel frame: those are in the 3D house. */
export const PICTURE_PARTS: PartInfo[] = [
  PARTS.find((p) => p.id === 'panels')!,
  {
    id: 'dc', name: 'DC output', emoji: '🔌',
    text: {
      junior: 'The electricity made by the panels travels down this wire to the inverter.',
      middle: 'Panels make DC: current that flows one way. Thick wires carry it down to the inverter.',
      senior: 'Panels joined in series add their voltages, so a rooftop string can reach hundreds of volts DC. That is dangerous even on a dull day, so only trained workers should touch it.',
    },
  },
  PARTS.find((p) => p.id === 'inverter')!,
  { ...PARTS.find((p) => p.id === 'board')!, name: 'Distribution box' },
  {
    id: 'ground', name: 'Grounding (earthing)', emoji: '⏚',
    text: {
      junior: 'A safety wire that goes into the soil. It helps keep people safe from electric shocks.',
      middle: 'A wire joined to metal in the ground. If something goes wrong, the current has a safe path into the earth instead of through a person.',
      senior: 'Also called earthing. Metal frames and cases are joined to an earth electrode, so a fault current flows to earth and trips the protection. In normal use almost no current flows here.',
    },
  },
  PARTS.find((p) => p.id === 'grid')!,
]

// Positions are pixels in public/ui/solar-home.webp (1672 x 941).
const LABELS: Record<string, { c: [number, number]; pill: [number, number, number, number]; lines: string[]; hit?: string }> = {
  panels: { c: [699, 228], pill: [732, 220, 149, 37], lines: ['Solar Panels'], hit: 'M412 372 L500 265 L862 262 L760 374 Z' },
  dc: { c: [356, 324], pill: [261, 341, 149, 69], lines: ['Solar Panel', '(DC Output)'] },
  inverter: { c: [937, 390], pill: [955, 375, 131, 64], lines: ['Inverter', '(DC to AC)'], hit: 'M815 388 H903 V496 H815 Z' },
  board: { c: [991, 529], pill: [1009, 512, 155, 65], lines: ['Distribution', 'Box'], hit: 'M895 528 H970 V600 H895 Z' },
  ground: { c: [991, 679], pill: [1014, 678, 130, 40], lines: ['Grounding'], hit: 'M905 602 H965 V750 H905 Z' },
  grid: { c: [1389, 130], pill: [1427, 89, 165, 61], lines: ['Grid', '(Utility Power)'], hit: 'M1222 128 H1386 V205 H1330 V750 H1280 V205 H1222 Z' },
}
const RAYS = ['M408 180 L484 278', 'M428 165 L563 274', 'M445 145 L624 257']
const DC = 'M770 366 L822 338 Q866 322 866 350 V390'
const TO_BOX = 'M873 492 V555 Q873 571 890 571 H898'
const EXPORT = ['M886 388 V348 Q886 341 900 342 L1010 339 L1070 326 L1130 305 L1190 275 L1250 236 L1284 210', 'M880 388 V356 Q880 349 900 349 L1010 351 L1070 348 L1130 336 L1190 317 L1250 285 L1288 260']
const IMPORT = ['M1284 210 L1250 236 L1190 275 L1130 305 L1070 326 L1010 339 L900 342 Q886 341 886 348 V388', 'M1288 260 L1250 285 L1190 317 L1130 336 L1070 348 L1010 351 L900 349 Q880 349 880 356 V388']
const STARS = [[80, 60], [190, 130], [520, 50], [610, 150], [800, 60], [1010, 50], [1230, 70], [1480, 45], [1620, 130], [1560, 210], [720, 120], [290, 40]]

/** Glowing dots moving along a wire. More power means faster, brighter dots. */
function Dots({ path, kw, color, n, secs, r = 7 }: { path: string; kw: number; color: string; n: number; secs: number; r?: number }) {
  if (kw < 0.05) return null
  const share = Math.min(1, kw / SYSTEM_KW)
  const d = Math.round(secs * (1.7 - share) * 4) / 4
  return (
    <g opacity={0.65 + share * 0.35}>
      {Array.from({ length: n }, (_, k) => (
        <g key={`${k}-${d}`}>
          <circle r={r * 1.9} fill={color} opacity="0.35" />
          <circle r={r} fill={color} stroke="#fff" strokeWidth="2" />
          <animateMotion path={path} dur={`${d}s`} begin={`${(-k * d) / n}s`} repeatCount="indefinite" />
        </g>
      ))}
    </g>
  )
}

interface Props {
  light: number
  cloudy: boolean
  night: boolean
  solar: number
  home: number
  active: string | null
  seen: Set<string>
  quiz: boolean
  onPick: (id: string) => void
}

/** The solar home picture. Rays, power dots, night and labels are drawn over it. */
export default function SolarHomePicture({ light, cloudy, night, solar, home, active, seen, quiz, onPick }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) svg.current?.pauseAnimations()
  }, [])
  const day = Math.min(1, light * 2.2)
  const net = solar - home

  return (
    <div className="card overflow-hidden p-0">
      <div className="overflow-x-auto">
        <svg ref={svg} viewBox="0 0 1672 941" className="block w-full min-w-[760px]" role="group" aria-label="Picture of a home with solar panels, joined to the electricity grid">
          <defs>
            <radialGradient id="home-sun">
              <stop offset="0.4" stopColor="#ffd45c" stopOpacity="0.8" />
              <stop offset="1" stopColor="#ffb02e" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="home-cloud" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#b4c6de" />
            </linearGradient>
            <clipPath id="home-panel"><path d={LABELS.panels.hit} /></clipPath>
          </defs>
          <image href="/ui/solar-home.webp" width="1672" height="941" />
          <rect width="1672" height="941" fill="#061034" opacity={(1 - day) * 0.62 + (cloudy ? day * 0.16 : 0)} />

          {/* sky */}
          {night && (
            <g>
              {STARS.map(([x, y], k) => (
                <circle key={x} cx={x} cy={y} r="3" fill="#fff">
                  <animate attributeName="opacity" values="1;0.25;1" dur={`${2 + (k % 4) * 0.6}s`} repeatCount="indefinite" />
                </circle>
              ))}
              <path d="M405 60 A62 62 0 1 0 430 150 A50 50 0 0 1 405 60 Z" fill="#fdf6d8" />
              <path d="M407 482 H467 V568 H407 Z M656 490 H734 V584 H656 Z" fill="#ffc44d" opacity="0.5" />
            </g>
          )}
          {day > 0 && (
            <g opacity={cloudy ? day * 0.55 : day}>
              <circle cx="375" cy="115" r="110" fill="url(#home-sun)">
                <animate attributeName="r" values="100;135;100" dur="3.5s" repeatCount="indefinite" />
              </circle>
              <image href="/ui/solar-home-sun.webp" x="180" y="0" width="520" height="300" />
              {RAYS.map((path, k) =>
                [0, 1, 2].map((n) => (
                  <circle key={`${k}-${n}`} r="6" fill="#fffef0" opacity="0.95">
                    <animateMotion path={path} dur="1.5s" begin={`${-n * 0.5 - k * 0.15}s`} repeatCount="indefinite" />
                  </circle>
                )),
              )}
              <g clipPath="url(#home-panel)">
                <path d="M0 380 H60 L170 255 H110 Z" fill="#e3f4ff" opacity="0.4">
                  <animateTransform attributeName="transform" type="translate" values="280 0;880 0;880 0" keyTimes="0;0.55;1" dur="4.5s" repeatCount="indefinite" />
                </path>
              </g>
            </g>
          )}
          {cloudy && (
            <g fill="url(#home-cloud)" opacity={night ? 0.35 : 1}>
              <path d="M310 215 a48 48 0 0 1 8 -95 a72 72 0 0 1 134 -26 a58 58 0 0 1 88 44 a40 40 0 0 1 -6 77 Z" />
              <animateTransform attributeName="transform" type="translate" values="-24 0;10 0;-24 0" dur="8s" repeatCount="indefinite" />
            </g>
          )}

          {/* power: yellow from the sun, green out to the grid, blue in from the grid */}
          <Dots path={DC} kw={solar} color="#ffb800" n={4} secs={2.4} />
          <Dots path={TO_BOX} kw={Math.min(solar, home)} color="#ffb800" n={3} secs={1.8} r={6} />
          {EXPORT.map((p) => <Dots key={p} path={p} kw={net} color="#1fce6d" n={6} secs={4.5} />)}
          {IMPORT.map((p) => <Dots key={p} path={p} kw={-net} color="#2f9bff" n={6} secs={4.5} />)}
          <Dots path={TO_BOX} kw={-net} color="#2f9bff" n={2} secs={1.8} r={6} />

          {/* labels */}
          {PICTURE_PARTS.map((p, k) => {
            const { c, pill, lines, hit } = LABELS[p.id]
            // Labels 1 and 2 both point at the panels, so 2 isn't asked about.
            if (quiz && p.id === 'dc')
              return (
                <g key={p.id} pointerEvents="none">
                  <rect x={pill[0]} y={pill[1]} width={pill[2]} height={pill[3]} rx="17" fill="#061a3e" stroke="#17b4f0" strokeWidth="3" />
                  <text x="336" y="388" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">DC wires</text>
                </g>
              )
            const on = !quiz && p.id === active
            return (
              <g
                key={p.id} role="button" tabIndex={0} className="cursor-pointer"
                aria-label={quiz ? `Mystery part ${k + 1}` : p.name} aria-pressed={quiz ? undefined : on}
                onClick={() => onPick(p.id)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(p.id) } }}
              >
                {hit && <path d={hit} fill={on ? '#fff3b0' : '#fff'} fillOpacity={on ? 0.18 : 0} stroke="#ffd54a" strokeWidth={on ? 5 : 0} strokeLinejoin="round" />}
                <rect x={pill[0]} y={pill[1]} width={pill[2]} height={pill[3]} rx="17" fill="#061a3e" stroke={on ? '#ffd54a' : '#17b4f0'} strokeWidth="3" />
                {quiz ? (
                  <text x={pill[0] + pill[2] / 2} y={pill[1] + pill[3] / 2 + 8} textAnchor="middle" fontSize="24" fontWeight="800" fill="#9fdcff">? ? ?</text>
                ) : (
                  lines.map((t, i) => (
                    <text key={t} x={pill[0] + pill[2] / 2 + (p.id === 'dc' ? 0 : 5)} y={pill[1] + pill[3] / 2 + 7 + (i - (lines.length - 1) / 2) * 25} textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">{t}</text>
                  ))
                )}
                <circle cx={c[0]} cy={c[1]} r="28" fill={on ? '#ffc928' : seen.has(p.id) && !quiz ? '#0c6b45' : '#061a3e'} stroke="#35d6ff" strokeWidth="4" />
                {on && (
                  <circle cx={c[0]} cy={c[1]} r="30" fill="none" stroke="#ffd54a" strokeWidth="4">
                    <animate attributeName="r" values="30;48" dur="1.4s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.9;0" dur="1.4s" repeatCount="indefinite" />
                  </circle>
                )}
                <text x={c[0]} y={c[1] + 11} textAnchor="middle" fontSize="31" fontWeight="800" fill={on ? '#1c2a24' : '#fff'}>{quiz ? '?' : k + 1}</text>
              </g>
            )
          })}
          <text x="872" y="876" textAnchor="middle" fontSize="29" fontWeight="600" fill="#fff" pointerEvents="none">{quiz ? 'Find the part and tap it' : 'Tap a number to explore'}</text>
        </svg>
      </div>
      <p className="px-3 py-2 text-center text-sm font-bold text-muted md:hidden">👉 Swipe the picture sideways to see all of it</p>
    </div>
  )
}
