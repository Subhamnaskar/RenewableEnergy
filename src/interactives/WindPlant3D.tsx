import { useCallback, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import type { Level } from '../data/types'
import Scene3D from '../three/Scene3D'
import { powerShare } from '../three/WindTurbine'
import WindPlant, { PLANT_PARTS, type PlantPart } from '../three/WindPlant'

const RATED_MW = 2

const INFO: Record<PlantPart, { name: string; emoji: string; text: Record<Level, string> }> = {
  turbine: {
    name: 'Wind turbine',
    emoji: '🌬️',
    text: {
      junior: 'The journey starts here! Wind spins the blades and the turbine makes electricity.',
      middle: 'The generator at the top turns spin into electricity. Wires carry it down inside the tower.',
      senior: 'Many turbine generators produce about 690 V. A small transformer in or beside the turbine typically raises this to around 33 kV for the trip to the substation.',
    },
  },
  cables: {
    name: 'Cables',
    emoji: '🔌',
    text: {
      junior: 'Thick cables carry the electricity away from the turbine. Real ones are often buried underground.',
      middle: 'Cables collect the electricity from every turbine in a wind farm and bring it to one place. They are often buried so farming can carry on above.',
      senior: 'Collector cables link groups of turbines to the substation. Some energy is lost as heat in the cable: loss = I²R, so a lower current means less waste.',
    },
  },
  transformer: {
    name: 'Transformer',
    emoji: '🔋',
    text: {
      junior: 'This machine gives the electricity a big push, so it can travel a long, long way.',
      middle: 'It raises the voltage. High voltage means less current for the same power, so less energy is wasted as heat on long journeys.',
      senior: 'A step-up transformer raises the voltage, for example from 33 kV to 132 kV or 220 kV. For the same power, 10 times the voltage means one tenth of the current and about one hundredth of the line loss.',
    },
  },
  switchgear: {
    name: 'Switches and breakers',
    emoji: '🎚️',
    text: {
      junior: 'Giant switches! They turn the electricity off quickly if something goes wrong. Try the switch button below.',
      middle: 'Circuit breakers cut the power in a flash if there is a fault, just like the breaker box at home but much bigger. Try it below!',
      senior: 'Circuit breakers interrupt fault currents within a fraction of a second. Isolators then give a visible gap so engineers can work safely. The ribbed insulators stop current leaking to the ground.',
    },
  },
  pylon: {
    name: 'Transmission tower',
    emoji: '🗼',
    text: {
      junior: 'Tall towers hold the wires high above the ground, safely away from people. Next stop: your town! Never climb or play near one.',
      middle: 'The tower holds high-voltage lines far above the ground and passes the power to the grid. Near towns, other substations lower the voltage again for homes.',
      senior: 'Overhead lines carry bulk power to the transmission grid. The voltage is then stepped down in stages, for example to 33 kV, 11 kV and finally 230 V single-phase at home in India.',
    },
  },
  control: {
    name: 'Control building',
    emoji: '🖥️',
    text: {
      junior: 'People and computers in here check that everything is safe and working.',
      middle: 'Computers here watch the voltage, current and switches all day and night, and warn engineers about problems.',
      senior: 'It houses protection relays, metering, batteries for backup supply and SCADA equipment, which lets grid operators monitor and control the site remotely.',
    },
  },
}

/** Phones start further back so the turbine and the tower both fit. */
const startCamera = (): [number, number, number] => (window.innerWidth < 640 ? [-1.2, 9.5, -29] : [-1.2, 5.7, -19.4])

export default function WindPlant3D({ level }: InteractiveProps) {
  const [camera] = useState(startCamera)
  const [wind, setWind] = useState(9)
  const [closed, setClosed] = useState(true)
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState<PlantPart>('turbine')
  const [seen, setSeen] = useState<Set<PlantPart>>(new Set(['turbine']))
  const onReady = useCallback(() => setReady(true), [])
  const pick = (p: PlantPart) => {
    setActive(p)
    setSeen((s) => new Set(s).add(p))
  }

  // With the breaker open the turbine has nowhere to send its power, so it shuts down.
  const share = closed ? powerShare(wind) : 0
  const info = INFO[active]
  const status = !closed
    ? 'Switch open: no power leaves, so the turbine stops'
    : share > 0
      ? 'Electricity is flowing to the grid'
      : wind > 25
        ? 'Storm! The turbine stops to stay safe'
        : 'Too calm to make electricity'

  return (
    <div className="space-y-4">
      <div className="relative">
        <Scene3D
          camera={camera}
          target={[-1.2, 2.4, -1]}
          sun={[-17, 20, -4]}
          maxPolar={1.5}
          minPolar={0.5}
          blueSky
          minDistance={8}
          maxDistance={45}
          labels={PLANT_PARTS.map((p, k) => ({
            id: `p-${p}`,
            text: String(k + 1),
            title: INFO[p].name,
            active: p === active,
            seen: seen.has(p),
            onClick: () => pick(p),
          }))}
          fallback={<p className="card p-6 text-center text-muted">The 3D view isn't available on this device. Use the buttons below to follow the electricity.</p>}
        >
          <ambientLight intensity={0.6} />
          <WindPlant wind={closed ? wind : 0} flow={share} onReady={onReady} />
        </Scene3D>
        {!ready && (
          <div className="pointer-events-none absolute top-3 right-4 rounded-full bg-paper/75 px-3 py-1 text-xs font-bold">Loading 3D model…</div>
        )}
      </div>

      <div className="card p-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <div>
            <label className="block">
              <span className="font-bold">🌬️ Wind speed: {wind} m/s</span>
              <input type="range" min={0} max={30} value={wind} onChange={(e) => setWind(Number(e.target.value))} className="w-full accent-sky-500" />
            </label>
            <div className="flex flex-wrap gap-2">
              <button className={closed ? 'btn-ghost' : 'btn-primary'} onClick={() => setClosed(!closed)}>
                {closed ? '🎚️ Open the switch (stop power)' : '🎚️ Close the switch (send power)'}
              </button>
              <span className="chip self-center bg-black/5 py-1 text-sm" role="status">{status}</span>
            </div>
          </div>
          <div className="rounded-xl bg-leaf-50 p-4 text-center">
            <div className="text-sm font-bold text-muted">Sent to the grid</div>
            <div className="font-display text-3xl font-extrabold text-leaf-700">{(share * RATED_MW).toFixed(2)} MW</div>
            <div className="text-xs text-muted">of {RATED_MW} MW maximum</div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_260px]">
        <div className="card pop p-5" key={active}>
          <div className="text-4xl">{info.emoji}</div>
          <h2 className="text-2xl font-bold">{info.name}</h2>
          <p className="mt-1 text-lg">{info.text[level]}</p>
        </div>
        <div className="card p-4">
          <div className="text-sm font-bold text-muted">Stops explored</div>
          <div className="font-display text-3xl font-extrabold">{seen.size}/{PLANT_PARTS.length}</div>
          <div className="mt-2 flex flex-wrap gap-1">
            {PLANT_PARTS.map((p, k) => (
              <button key={p} onClick={() => pick(p)} className={`chip py-1 ${seen.has(p) ? 'bg-leaf-100 text-leaf-700' : 'bg-black/5'}`}>
                {k + 1}. {INFO[p].name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
