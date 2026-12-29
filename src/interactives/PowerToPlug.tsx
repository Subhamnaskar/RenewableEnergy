import { useEffect, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import type { Level } from '../data/types'

const STEPS: { title: string; emoji: string; x: number; text: Record<Level, string> }[] = [
  {
    title: 'Power station',
    emoji: '🏭',
    x: 60,
    text: {
      junior: 'A big building where electricity is made, using the sun, wind, water, or by burning coal.',
      middle: 'Generators spin to make electricity. The spinning is driven by steam, water, wind, or (for solar) no spinning at all.',
      senior: 'Generators convert mechanical energy into AC electricity at around 11–25 kV. Solar PV produces DC that inverters convert to AC.',
    },
  },
  {
    title: 'Step-up transformer',
    emoji: '⬆️',
    x: 175,
    text: {
      junior: 'This gives the electricity a big push so it can travel very far.',
      middle: 'The voltage is raised very high so less energy is lost as heat in the long wires.',
      senior: 'Voltage is stepped up to 220–765 kV. Higher voltage means lower current for the same power, and line losses fall with the square of current.',
    },
  },
  {
    title: 'Transmission lines',
    emoji: '🗼',
    x: 300,
    text: {
      junior: 'Tall towers carry the wires across fields, hills and rivers.',
      middle: 'High-voltage lines on tall towers carry power across the country. This network is called the grid.',
      senior: 'India runs one synchronous national grid, so power generated in one region can be sent to another.',
    },
  },
  {
    title: 'Substation',
    emoji: '⬇️',
    x: 425,
    text: {
      junior: 'Near your town, the push is made smaller again so it is safe to use.',
      middle: 'Step-down transformers lower the voltage before it enters the town.',
      senior: 'Substations step voltage down in stages (for example 220 kV → 33 kV → 11 kV) and protect the network with breakers.',
    },
  },
  {
    title: 'Poles and wires',
    emoji: '🪵',
    x: 540,
    text: {
      junior: 'Smaller poles and wires bring electricity down your street.',
      middle: 'The distribution network carries power along streets. A pole transformer brings it down to 230 V for homes.',
      senior: 'The distribution company (DISCOM) delivers 230 V single-phase or 415 V three-phase supply and meters each customer.',
    },
  },
  {
    title: 'Your plug',
    emoji: '🔌',
    x: 650,
    text: {
      junior: 'It goes through a meter and into the plugs in your home. Never touch plugs with wet hands!',
      middle: 'The meter counts how many units you use, and the wiring sends power to every socket and switch.',
      senior: 'The energy meter records kWh used. Fuses or MCBs cut the supply if too much current flows.',
    },
  },
]

export default function PowerToPlug({ level }: InteractiveProps) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    if (step >= STEPS.length - 1) {
      setPlaying(false)
      return
    }
    const t = setTimeout(() => setStep((s) => s + 1), 2200)
    return () => clearTimeout(t)
  }, [playing, step])

  const s = STEPS[step]

  return (
    <div className="space-y-4">
      <div className="card overflow-x-auto p-4">
        <svg viewBox="0 0 710 170" className="min-w-[560px] w-full" role="img" aria-label="Electricity path from power station to plug">
          <rect x="0" y="130" width="710" height="40" fill="#d7f5e1" />
          {/* wire */}
          <path d="M60 80 L650 80" stroke="#cbd5d1" strokeWidth="6" fill="none" />
          <path
            d={`M60 80 L${s.x} 80`}
            stroke="#f59e0b"
            strokeWidth="6"
            fill="none"
            className="flow-line"
            style={{ transition: 'd 0.6s' }}
          />
          {STEPS.map((st, k) => (
            <g key={st.title} onClick={() => { setStep(k); setPlaying(false) }} className="cursor-pointer" role="button" aria-label={st.title}>
              <circle
                cx={st.x}
                cy={80}
                r={30}
                fill={k <= step ? '#fff4cc' : '#fff'}
                stroke={k === step ? '#f59e0b' : k < step ? '#fbbf24' : '#cbd5d1'}
                strokeWidth={k === step ? 5 : 3}
              />
              <text x={st.x} y={82} textAnchor="middle" dominantBaseline="central" fontSize="28">
                {st.emoji}
              </text>
              <text x={st.x} y={145} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1c2a24">
                {st.title}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="card pop p-5" key={step}>
        <div className="text-sm font-bold text-muted">Step {step + 1} of {STEPS.length}</div>
        <h2 className="text-2xl font-bold">{s.emoji} {s.title}</h2>
        <p className="mt-1 text-lg">{s.text[level]}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className="btn-ghost" disabled={step === 0} onClick={() => { setStep(step - 1); setPlaying(false) }}>← Back</button>
        <button className="btn-ghost" disabled={step === STEPS.length - 1} onClick={() => { setStep(step + 1); setPlaying(false) }}>Next step →</button>
        <button
          className="btn-sun"
          onClick={() => {
            if (step === STEPS.length - 1) setStep(0)
            setPlaying((p) => !p)
          }}
        >
          {playing ? '⏸ Pause' : '▶ Play the whole journey'}
        </button>
      </div>
    </div>
  )
}
