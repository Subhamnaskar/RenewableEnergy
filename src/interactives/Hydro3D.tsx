import { useEffect, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import type { Level } from '../data/types'
import Scene3D from '../three/Scene3D'
import HydroDam, { DAM_PARTS, type DamMode, type DamPart } from '../three/HydroDam'

const MAX_LEVEL = 7.5

const INFO: Record<DamPart, { name: string; emoji: string; text: Record<Level, string> }> = {
  reservoir: {
    name: 'Reservoir',
    emoji: '🏞️',
    text: {
      junior: 'A big lake of water held high up behind the dam. High water has lots of stored energy!',
      middle: 'Water stored high up has potential energy. The higher and fuller the reservoir, the more energy it holds.',
      senior: 'Stored gravitational potential energy E = m g h. Power depends on the head (height drop) and the flow rate: P ≈ ρ g Q h η.',
    },
  },
  dam: {
    name: 'Dam',
    emoji: '🧱',
    text: {
      junior: 'A huge, strong wall that holds back the river.',
      middle: 'A concrete wall that blocks the river to create the reservoir. Large dams give a lot of power but flood land and change rivers.',
      senior: 'Large dams provide scale and storage but displace communities, flood forests and alter river ecology and sediment flow. Run-of-river small hydro avoids a big reservoir.',
    },
  },
  penstock: {
    name: 'Penstock',
    emoji: '🚰',
    text: {
      junior: 'A big pipe that lets water rush down from the lake.',
      middle: 'A pipe carrying water down to the turbine. The gate controls how much water flows.',
      senior: 'A pressurised pipe delivering water to the turbine. Gates regulate flow Q, letting operators change output within minutes.',
    },
  },
  powerhouse: {
    name: 'Powerhouse (turbine and generator)',
    emoji: '⚡',
    text: {
      junior: 'Rushing water spins a wheel called a turbine. It turns a generator that makes electricity.',
      middle: 'Falling water spins the turbine, which turns the generator. In pump mode, the same machine runs backwards as a pump.',
      senior: 'Reversible pump-turbines act as generators when water flows down and as motor-driven pumps when moving water back up. Round-trip efficiency is about 70–80%.',
    },
  },
  lower: {
    name: 'Lower reservoir',
    emoji: '💧',
    text: {
      junior: 'A second pond at the bottom that catches the water.',
      middle: 'In pumped storage, water is kept here, then pumped back up when there is extra electricity. Like recharging a giant water battery!',
      senior: 'Pumped storage uses two reservoirs at different heights. Surplus midday solar pumps water up; it is released in the evening peak. It is one of the most widely used forms of grid-scale storage.',
    },
  },
}

export default function Hydro3D({ level }: InteractiveProps) {
  // the plant is wide, so phones start further back
  const [narrow] = useState(() => window.innerWidth < 640)
  const [mode, setMode] = useState<DamMode>('generate')
  const [gate, setGate] = useState(0.6)
  const [water, setWater] = useState(6)
  const [active, setActive] = useState<DamPart>('reservoir')
  const [seen, setSeen] = useState<Set<DamPart>>(new Set(['reservoir']))

  useEffect(() => {
    if (mode === 'idle' || gate === 0) return
    const id = setInterval(() => {
      setWater((w) => {
        const next = w + (mode === 'pump' ? 0.03 : -0.025) * gate
        if (next <= 0.5 || next >= MAX_LEVEL) setMode('idle')
        return Math.min(MAX_LEVEL, Math.max(0.5, next))
      })
    }, 100)
    return () => clearInterval(id)
  }, [mode, gate])

  const pick = (p: DamPart) => {
    setActive(p)
    setSeen((s) => new Set(s).add(p))
  }

  const power = mode === 'generate' ? Math.round(gate * water * 40) : 0
  const pumpUse = mode === 'pump' ? Math.round(gate * water * 50) : 0
  const info = INFO[active]

  return (
    <div className="space-y-4">
      <Scene3D
        camera={narrow ? [0, 15.5, 48] : [0, 10.1, 30]}
        target={[0, 2.4, -4]}
        minDistance={22}
        maxDistance={62}
        maxPolar={1.35}
        minPolar={0.45}
        shadowSize={34}
        sun={[-20, 34, 26]}
        blueSky
        labels={DAM_PARTS.map((p, k) => ({
          id: `d-${p}`,
          text: String(k + 1),
          title: INFO[p].name,
          active: p === active,
          seen: seen.has(p),
          onClick: () => pick(p),
        }))}
      >
        <ambientLight intensity={0.45} />
        <HydroDam level={water} mode={mode} gate={gate} active={active} onPick={pick} labels />
      </Scene3D>

      <div className="card p-5">
        <div className="flex flex-wrap gap-2">
          <button className={mode === 'generate' ? 'btn-primary' : 'btn-ghost'} onClick={() => setMode('generate')} disabled={water <= 0.5}>
            ⚡ Make electricity
          </button>
          {level !== 'junior' && (
            <button className={mode === 'pump' ? 'btn bg-violet-600 text-white' : 'btn-ghost'} onClick={() => setMode('pump')} disabled={water >= MAX_LEVEL}>
              ⬆️ Pump water up (store energy)
            </button>
          )}
          <button className={mode === 'idle' ? 'btn-sun' : 'btn-ghost'} onClick={() => setMode('idle')}>⏸ Close the gate</button>
        </div>
        <label className="mt-4 block">
          <span className="font-bold">🚪 Gate opening: {Math.round(gate * 100)}%</span>
          <input type="range" min={0} max={1} step={0.05} value={gate} onChange={(e) => setGate(Number(e.target.value))} className="w-full accent-sky-500" />
        </label>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-sky-100 p-3">
            <div className="text-sm font-bold text-muted">Reservoir level</div>
            <div className="font-display text-2xl font-extrabold">{Math.round((water / MAX_LEVEL) * 100)}% full</div>
            <div className="mt-1 h-2 rounded-full bg-black/10"><div className="h-full rounded-full bg-sky-500" style={{ width: `${(water / MAX_LEVEL) * 100}%` }} /></div>
          </div>
          <div className="rounded-xl bg-leaf-50 p-3">
            <div className="text-sm font-bold text-muted">Making</div>
            <div className="font-display text-2xl font-extrabold text-leaf-700">{power} MW</div>
          </div>
          <div className="rounded-xl bg-violet-50 p-3">
            <div className="text-sm font-bold text-muted">Using to pump</div>
            <div className="font-display text-2xl font-extrabold text-violet-700">{pumpUse} MW</div>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">
          {level === 'junior'
            ? 'Open the gate wider and more water rushes down, so more electricity is made. But the lake slowly empties!'
            : level === 'middle'
              ? 'Pumped storage works like a giant battery: pump water up when there is spare solar power at noon, and let it flow down to make electricity in the evening.'
              : 'Pumping uses more energy than you get back (about 70–80% round-trip efficiency), but it shifts cheap midday solar to the expensive evening peak.'}
        </p>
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
            {DAM_PARTS.map((p, k) => (
              <button key={p} onClick={() => pick(p)} className={`chip py-1 ${seen.has(p) ? 'bg-leaf-100 text-leaf-700' : 'bg-black/5'}`}>
                {k + 1}. {INFO[p].name.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {level !== 'junior' && (
        <div className="card p-5">
          <h2 className="text-xl font-bold">Large hydro or small hydro?</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-black/[0.03] p-3">
              <div className="font-bold">🏔️ Large hydro</div>
              <p className="text-sm">Big dam and reservoir. Lots of power and storage, but floods land and changes rivers and communities.</p>
            </div>
            <div className="rounded-xl bg-black/[0.03] p-3">
              <div className="font-bold">🏞️ Small hydro (run-of-river)</div>
              <p className="text-sm">Diverts part of a stream through a turbine with little or no reservoir. Lighter footprint; good for hill villages.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
