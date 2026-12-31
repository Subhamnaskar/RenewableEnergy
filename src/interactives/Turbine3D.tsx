import { Suspense, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import type { Level } from '../data/types'
import Scene3D, { Ground } from '../three/Scene3D'
import WindFarmScenery, { hillY } from '../three/WindFarmScenery'
import TurbineModel from '../three/TurbineModel'
import { powerShare, TURBINE_PARTS, type TurbinePart } from '../three/WindTurbine'

const RATED_MW = 2

export const TURBINE_INFO: Record<TurbinePart, { name: string; emoji: string; text: Record<Level, string> }> = {
  blades: {
    name: 'Blades',
    emoji: '🪭',
    text: {
      junior: 'Long, light arms that the wind pushes round and round, like a giant pinwheel.',
      middle: 'Shaped like aeroplane wings. Wind flowing over them creates lift, which turns the rotor.',
      senior: 'Aerofoil blades, often 50–80 m long, made of fibreglass composites. Their pitch is adjusted to control speed and to "feather" in storms.',
    },
  },
  hub: {
    name: 'Rotor hub',
    emoji: '🎯',
    text: {
      junior: 'The middle where the blades join together.',
      middle: 'Holds the three blades and connects them to the main shaft. Together, the hub and blades are called the rotor.',
      senior: 'Houses the pitch system that rotates each blade about its long axis, and transmits torque to the main shaft.',
    },
  },
  nacelle: {
    name: 'Nacelle (gearbox and generator)',
    emoji: '⚙️',
    text: {
      junior: 'The box at the top. Inside, a machine turns the spinning into electricity!',
      middle: 'Inside: a gearbox makes the slow spin much faster, and a generator turns that spin into electricity. Turn on X-ray to look inside!',
      senior: 'The gearbox raises shaft speed from ~15 rpm to ~1,500 rpm for the generator. Some designs are "direct drive" with no gearbox. A yaw system turns the nacelle to face the wind.',
    },
  },
  tower: {
    name: 'Tower',
    emoji: '🗼',
    text: {
      junior: 'A tall pole that lifts the blades high up, where the wind is stronger.',
      middle: 'Wind is stronger and steadier higher up, away from trees and buildings. Taller towers catch better wind.',
      senior: 'Steel towers commonly reach 80–140 m hub height. Wind speed increases with height (wind shear), and power rises with its cube.',
    },
  },
  foundation: {
    name: 'Foundation',
    emoji: '🧱',
    text: {
      junior: 'A huge block of concrete under the ground that stops the turbine falling over.',
      middle: 'A large concrete base, buried in the ground, that keeps the tall turbine steady in strong winds.',
      senior: 'A reinforced-concrete gravity foundation resists the huge overturning moment from wind on the rotor. Offshore turbines use monopiles or floating platforms.',
    },
  },
}

export default function Turbine3D({ level }: InteractiveProps) {
  const [wind, setWind] = useState(9)
  const [xray, setXray] = useState(false)
  const [active, setActive] = useState<TurbinePart>('blades')
  const [seen, setSeen] = useState<Set<TurbinePart>>(new Set(['blades']))
  const pick = (p: TurbinePart) => {
    setActive(p)
    setSeen((s) => new Set(s).add(p))
    if (p === 'nacelle' && level !== 'junior') setXray(true)
  }
  const share = powerShare(wind)
  const info = TURBINE_INFO[active]
  const status = wind < 3 ? 'Too calm: blades stay still' : wind > 25 ? 'Storm! Turbine stops to stay safe' : wind >= 12 ? 'Full power' : 'Spinning'

  return (
    <div className="space-y-4">
      <Scene3D
        camera={[0, 4.6, 27]}
        target={[0, 6, 0]}
        blueSky
        sun={[13, 17, 10]}
        shadowSize={32}
        minDistance={6}
        maxDistance={40}
        maxPolar={1.63}
        minPolar={0.95}
        labels={TURBINE_PARTS.map((p, k) => ({
          id: `t-${p}`,
          text: String(k + 1),
          title: TURBINE_INFO[p].name,
          active: p === active,
          seen: seen.has(p),
          onClick: () => pick(p),
        }))}
      >
        <ambientLight intensity={0.7} />
        <Suspense fallback={<Ground size={80} color="#5fbf6a" />}>
          <WindFarmScenery />
        </Suspense>
        <TurbineModel wind={wind} active={active} onPick={pick} labels xray={xray} rotationY={-0.25} />
        <TurbineModel wind={wind} position={[-4.4, hillY(-4.4, -27), -27]} scale={0.85} rotationY={-0.25} />
        <TurbineModel wind={wind} position={[17.6, hillY(17.6, -11), -11]} scale={0.9} rotationY={-0.25} />
      </Scene3D>

      <div className="card p-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <div>
            <label className="block">
              <span className="font-bold">🌬️ Wind speed: {wind} m/s</span>
              <span className="ml-2 text-sm text-muted">({Math.round(wind * 3.6)} km/h)</span>
              <input type="range" min={0} max={30} value={wind} onChange={(e) => setWind(Number(e.target.value))} className="w-full accent-sky-500" />
            </label>
            <div className="flex flex-wrap gap-2">
              <button className={xray ? 'btn-primary' : 'btn-ghost'} onClick={() => setXray(!xray)}>🩻 X-ray the nacelle</button>
              <span className="chip self-center bg-black/5 py-1 text-sm">{status}</span>
            </div>
          </div>
          <div className="rounded-xl bg-leaf-50 p-4 text-center">
            <div className="text-sm font-bold text-muted">Power output</div>
            <div className="font-display text-3xl font-extrabold text-leaf-700">{(share * RATED_MW).toFixed(2)} MW</div>
            <div className="text-xs text-muted">of {RATED_MW} MW maximum</div>
          </div>
        </div>
        {xray && (
          <p className="pop mt-3 text-sm">
            <span className="mr-3">🟧 Gearbox</span>
            <span>🟦 Generator</span>
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_230px]">
        <div className="card pop p-5" key={active}>
          <div className="text-4xl">{info.emoji}</div>
          <h2 className="text-2xl font-bold">{info.name}</h2>
          <p className="mt-1 text-lg">{info.text[level]}</p>
        </div>
        <div className="card p-4">
          <div className="text-sm font-bold text-muted">Parts explored</div>
          <div className="font-display text-3xl font-extrabold">{seen.size}/5</div>
          <div className="mt-2 flex flex-wrap gap-1">
            {TURBINE_PARTS.map((p, k) => (
              <button key={p} onClick={() => pick(p)} className={`chip py-1 ${seen.has(p) ? 'bg-leaf-100 text-leaf-700' : 'bg-black/5'}`}>
                {k + 1}. {TURBINE_INFO[p].name.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">How it all works together</h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-4">
          {[
            ['🌬️', 'Wind pushes the blades'],
            ['🔄', 'The rotor spins the shaft'],
            ['⚙️', 'The gearbox speeds it up'],
            ['⚡', 'The generator makes electricity'],
          ].map(([e, t], k) => (
            <li key={t} className="rounded-xl bg-black/[0.03] p-3">
              <div className="text-2xl">{e}</div>
              <div className="text-xs font-bold text-muted">Step {k + 1}</div>
              <div className="font-bold">{t}</div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
