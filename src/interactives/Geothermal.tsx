import { useEffect, useState, type ReactNode } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { Dots, useStillIfAsked } from './motion'

const MAX_DEPTH = 4
/** About 25–30 °C per km in normal rock; much more near volcanic areas. */
function tempAt(depthKm: number, hotSpot: boolean) {
  return Math.round(25 + depthKm * (hotSpot ? 75 : 28))
}

/** Name tag in the picture; `side` says which edge x is. */
function Tag({ x, y, w, h, side = 'middle', on = false, children }: { x: number; y: number; w: number; h: number; side?: 'start' | 'middle' | 'end'; on?: boolean; children: ReactNode }) {
  const left = side === 'start' ? x : side === 'end' ? x - w : x - w / 2
  return (
    <g>
      <rect x={left} y={y - h / 2} width={w} height={h} rx="16" fill="#0b1a30" stroke={on ? '#ffd43b' : '#3f5f86'} strokeWidth={on ? 5 : 2} />
      <text x={left + w / 2} y={y} fontSize={h * 0.5} fontWeight="800" fill="#fff" textAnchor="middle" dominantBaseline="central">{children}</text>
    </g>
  )
}

/** Two more copies of a cloud of steam that rise and fade, one after the other. */
function Drift({ src, x, y, w, h, rise }: { src: string; x: number; y: number; w: number; h: number; rise: number }) {
  return (
    <>
      {[0, 1].map((k) => {
        const time = { dur: '4.4s', begin: `${-k * 2.2}s`, repeatCount: 'indefinite' }
        return (
          <image key={k} href={src} x={x} y={y} width={w} height={h} opacity="0">
            <animateTransform attributeName="transform" type="translate" values={`0 0;${rise / 4} ${-rise}`} {...time} />
            <animate attributeName="opacity" values="0;0.7;0" {...time} />
          </image>
        )
      })}
    </>
  )
}

const HOT_UP = 'V552 Q917 547 924 547 H1108 Q1137 545 1137 522 V502 Q1136 487 1122 486 H1095'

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
  /** Height in the picture of a depth in km; 0 is the grass. */
  const px = (km: number) => 520 + km * 78
  const [big] = useState(() => window.innerWidth < 640)
  const svg = useStillIfAsked()
  const end = px(depth)
  const started = depth > 0

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className={hotSpot ? 'btn-primary' : 'btn-ghost'} onClick={() => { setHotSpot(true); setDepth(0); setDrilling(false) }}>🌋 Near hot springs</button>
        <button className={!hotSpot ? 'btn-primary' : 'btn-ghost'} onClick={() => { setHotSpot(false); setDepth(0); setDrilling(false) }}>🏙️ Ordinary place</button>
      </div>

      <div className="card overflow-hidden p-0">
        <svg ref={svg} viewBox="0 130 1672 811" className="block w-full" role="img" aria-label={`Cut through the ground: a drilling rig, a well down to ${hotSpot ? 'glowing hot rock' : 'ordinary cool rock'}, and a power plant that is ${running ? 'on' : 'off'}`}>
          <defs>
            <clipPath id="geo-depth"><rect x="830" y="488" width="110" height={started ? Math.max(0, end - 488) : 0} /></clipPath>
          </defs>
          <image href="/ui/geo-land.webp" x="0" y="130" width="1672" height="811" />

          {/* hot spring: only near hot springs */}
          <g style={{ opacity: hotSpot ? 1 : 0, transition: 'opacity 0.8s' }}>
            <image href="/ui/geo-pool-steam.webp" x="225" y="290" width="165" height="162">
              <animate attributeName="opacity" values="0.75;1;0.75" dur="3.4s" repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 0;5 -7;0 0" dur="5s" repeatCount="indefinite" />
            </image>
            <Drift src="/ui/geo-pool-steam.webp" x={225} y={290} w={165} h={162} rise={46} />
          </g>

          {/* glowing rock breathes; an ordinary place has plain rock instead */}
          <image href="/ui/geo-lava.webp" x="0" y="770" width="1672" height="171" style={{ mixBlendMode: 'screen' }}>
            <animate attributeName="opacity" values="0;0.75;0.2;0.6;0" dur="4.6s" repeatCount="indefinite" />
          </image>
          {hotSpot && Array.from({ length: 12 }, (_, k) => {
            const x = 380 + ((k * 263) % 1080)
            const time = { dur: `${2.6 + (k % 4) * 0.6}s`, begin: `${-k * 0.7}s`, repeatCount: 'indefinite' }
            return (
              <circle key={k} cx={x} r={3 + (k % 3)} fill="#ffd23f">
                <animate attributeName="cy" values={`850;${745 - (k % 3) * 18}`} {...time} />
                <animate attributeName="opacity" values="0;1;0" {...time} />
              </circle>
            )
          })}
          <image href="/ui/geo-cool.webp" x="0" y="650" width="1672" height="291" style={{ opacity: hotSpot ? 0 : 1, transition: 'opacity 0.8s' }} />

          {/* the well, uncovered as deep as the drill has gone */}
          <g clipPath="url(#geo-depth)">
            <image href="/ui/geo-well-off.webp" x="836" y="488" width="96" height="352" />
            <image href="/ui/geo-well.webp" x="836" y="488" width="96" height="352" style={{ opacity: running ? 1 : 0, transition: 'opacity 0.6s' }} />
          </g>
          <image href="/ui/geo-pipe.webp" x="900" y="472" width="256" height="94" style={{ opacity: running ? 1 : 0, transition: 'opacity 0.6s' }} />
          {running && (
            <g key={Math.round(end)}>
              {/* cold water down, heated at the bottom, hot water and steam up to the plant */}
              <Dots path={`M878 494 V${end - 14}`} n={7} dur={2.6} r={7} fill="#e6f8ff" stroke="#0b63b5" />
              <Dots path={`M878 ${end - 8} H917`} n={2} dur={1} r={7} fill="#ffe066" stroke="#d9480f" />
              <Dots path={`M917 ${end - 14} ${HOT_UP}`} n={12} dur={4.2} r={7} fill="#fff3bf" stroke="#d9480f" />
            </g>
          )}
          {(drilling || (started && !running)) && (
            <g transform={`translate(880 ${end})`}>
              <g>
                {drilling && <animateTransform attributeName="transform" type="translate" values="-1.5 0;1.5 5;-1.5 0" dur="0.16s" repeatCount="indefinite" />}
                <path d="M-40 -8 H40 L30 12 H-30 Z" fill="#8b98a5" stroke="#27313b" strokeWidth="3" />
                <path d="M-30 12 H30 L0 42 Z" fill="#dfe5ea" stroke="#27313b" strokeWidth="3" />
                <path d="M-18 14 L-6 34 M0 13 L6 36 M16 14 L12 26" stroke="#5b6875" strokeWidth="4" />
              </g>
              {drilling && [-1, 1].flatMap((d) => [0, 1, 2].map((k) => {
                const time = { dur: '0.55s', begin: `${-k * 0.18}s`, repeatCount: 'indefinite' }
                return (
                  <circle key={`${d}${k}`} r={6 - k} fill={k ? '#c98d52' : '#ffd43b'}>
                    <animate attributeName="cx" values={`${d * 12};${d * (62 + k * 12)}`} {...time} />
                    <animate attributeName="cy" values={`24;${-14 - k * 9};${10 - k * 6}`} {...time} />
                    <animate attributeName="opacity" values="1;1;0" {...time} />
                  </circle>
                )
              }))}
            </g>
          )}
          {/* lamp on top of the rig */}
          <circle cx="866" cy="166" r="7" fill={drilling ? '#ff3b30' : '#7a2620'}>
            {drilling && <animate attributeName="opacity" values="1;0.25;1" dur="0.7s" repeatCount="indefinite" />}
          </circle>

          {/* the plant */}
          {running && (
            <>
              <image href="/ui/geo-steam.webp" x="1150" y="62" width="180" height="220">
                <animateTransform attributeName="transform" type="translate" values="0 3;4 -4;0 3" dur="4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.85;1;0.85" dur="2.6s" repeatCount="indefinite" />
              </image>
              <Drift src="/ui/geo-steam.webp" x={1150} y={62} w={180} h={220} rise={50} />
              <rect x="1212" y="399" width="26" height="17" fill="#ffe27a" />
              <Dots path="M960 436 H1172" n={5} dur={1.8} r={6} fill="#fff3bf" stroke="#d9480f" />
            </>
          )}
          {/* tag on the picture is covered by this one, which changes */}
          <Tag x={big ? 1054 : 1034} y={big ? 292 : 306} w={big ? 340 : 240} h={big ? 96 : 66} on={running}>{running ? '⚡ Plant (on)' : 'Plant (off)'}</Tag>
          <Tag x={832} y={609} w={big ? 440 : 256} h={big ? 92 : 62} side="end"><tspan fill="#4cc3ff">⬇</tspan> cold water in</Tag>
          <Tag x={948} y={609} w={big ? 640 : 378} h={big ? 92 : 62} side="start"><tspan fill="#ffab3d">⬆</tspan> hot water / steam out</Tag>

          {/* depth scale */}
          <rect x="24" y="478" width={big ? 262 : 196} height="398" rx="18" fill="#0b1a30" opacity="0.92" stroke="#3f5f86" strokeWidth="2" />
          <path d={`M66 520 H54 Q46 520 46 528 V824 Q46 832 54 832 H66`} fill="none" stroke="#22d3ee" strokeWidth="5" />
          {[0, 1, 2, 3, 4].map((k) => (
            <g key={k}>
              <path d={`M46 ${px(k)} H86`} stroke="#22d3ee" strokeWidth="5" />
              <text x="104" y={px(k)} fontSize={big ? 56 : 34} fontWeight="800" fill="#fff" dominantBaseline="central">{k} km</text>
            </g>
          ))}
          {/* shows how deep the drill is now */}
          <path d={`M${big ? 286 : 220} ${end} l26 -17 v34 Z`} fill="#ffd43b" stroke="#5b3b00" strokeWidth="2" />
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
