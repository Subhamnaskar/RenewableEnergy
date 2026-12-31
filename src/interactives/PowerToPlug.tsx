import { useEffect, useRef, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import type { Level } from '../data/types'
import { Dots, Steam, reducedMotion, useStillIfAsked } from './motion'

const STEPS: { title: string; emoji: string; x: number; art?: number; label: string[]; text: Record<Level, string> }[] = [
  {
    title: 'Power station',
    emoji: '🏭',
    x: 85, art: 0, label: ['Power station'],
    text: {
      junior: 'A big building where electricity is made, using the sun, wind, water, or by burning coal.',
      middle: 'Generators spin to make electricity. The spinning is driven by steam, water, wind, or (for solar) no spinning at all.',
      senior: 'Generators convert mechanical energy into AC electricity at around 11–25 kV. Solar PV produces DC that inverters convert to AC.',
    },
  },
  {
    title: 'Step-up transformer',
    emoji: '⬆️',
    x: 275, art: 1, label: ['Step-up', 'transformer'],
    text: {
      junior: 'This gives the electricity a big push so it can travel very far.',
      middle: 'The voltage is raised very high so less energy is lost as heat in the long wires.',
      senior: 'Voltage is stepped up to 220–765 kV. Higher voltage means lower current for the same power, and line losses fall with the square of current.',
    },
  },
  {
    title: 'Transmission lines',
    emoji: '🗼',
    x: 465, art: 2, label: ['Transmission', 'lines'],
    text: {
      junior: 'Tall towers carry the wires across fields, hills and rivers.',
      middle: 'High-voltage lines on tall towers carry power across the country. This network is called the grid.',
      senior: 'India runs one synchronous national grid, so power generated in one region can be sent to another.',
    },
  },
  {
    title: 'Substation',
    emoji: '⬇️',
    x: 655, label: ['Substation'],
    text: {
      junior: 'Near your town, the push is made smaller again so it is safe to use.',
      middle: 'Step-down transformers lower the voltage before it enters the town.',
      senior: 'Substations step voltage down in stages (for example 220 kV → 33 kV → 11 kV) and protect the network with breakers.',
    },
  },
  {
    title: 'Poles and wires',
    emoji: '🪵',
    x: 845, art: 3, label: ['Poles and', 'wires'],
    text: {
      junior: 'Smaller poles and wires bring electricity down your street.',
      middle: 'The distribution network carries power along streets. A pole transformer brings it down to 230 V for homes.',
      senior: 'The distribution company (DISCOM) delivers 230 V single-phase or 415 V three-phase supply and meters each customer.',
    },
  },
  {
    title: 'Your plug',
    emoji: '🔌',
    x: 1035, art: 4, label: ['Your plug'],
    text: {
      junior: 'It goes through a meter and into the plugs in your home. Never touch plugs with wet hands!',
      middle: 'The meter counts how many units you use, and the wiring sends power to every socket and switch.',
      senior: 'The energy meter records kWh used. Fuses or MCBs cut the supply if too much current flows.',
    },
  },
]

/** Step-down transformer behind a fence. */
function SubstationArt() {
  return (
    <g stroke="#334155" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M-34 -30 Q-22 -24 -14 -23 M34 -30 Q22 -24 14 -23" fill="none" />
      {[-14, 0, 14].map((x) => <path key={x} d={`M${x - 3} -6 V-23 H${x + 3} V-6 M${x - 6} -12 H${x + 6} M${x - 6} -18 H${x + 6}`} fill="#f8b26a" />)}
      <rect x="-22" y="-7" width="44" height="30" rx="3" fill="#7fa3c7" />
      {[-14, -5, 4, 13].map((x) => <path key={x} d={`M${x} -1 V17`} />)}
      <path d="M-34 25 V9 M34 25 V9 M-34 14 H-22 M-34 21 H-22 M22 14 H34 M22 21 H34 M-37 25 H37" fill="none" />
    </g>
  )
}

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
  // on a phone the strip is wider than the screen: keep the current step in view
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = strip.current
    if (el) el.scrollTo({ left: (STEPS[step].x / 1120) * el.scrollWidth - el.clientWidth / 2, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }, [step])
  const svg = useStillIfAsked()

  return (
    <div className="space-y-4">
      <div ref={strip} className="card overflow-x-auto p-4">
        <svg ref={svg} viewBox="0 0 1120 176" className="block min-w-[680px] w-full rounded-xl" role="img" aria-label="Electricity path from power station to plug">
          <rect width="1120" height="176" fill="#f1f7ff" />
          <rect y="112" width="1120" height="64" fill="#d7f5e1" />
          {/* wire */}
          <path d="M85 64 H1035" stroke="#b9c6d6" strokeWidth="8" />
          <path d={`M85 64 H${s.x}`} stroke="#22a84a" strokeWidth="8" />
          {step > 0 && <Dots path={`M85 64 H${s.x}`} n={step * 4} dur={step * 1.3} r={6} fill="#fff27a" stroke="#ff9d00" />}
          {STEPS.map((st, k) => (
            <g key={st.title} onClick={() => { setStep(k); setPlaying(false) }} className="cursor-pointer" role="button" aria-label={st.title}>
              {k === step && (
                <circle cx={st.x} cy="64" r="50" fill="none" stroke="#ff9d00" strokeWidth="4">
                  <animate attributeName="r" values="50;62" dur="1.4s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.9;0" dur="1.4s" repeatCount="indefinite" />
                </circle>
              )}
              <circle cx={st.x} cy="64" r="48" fill="#fff" />
              {st.art === undefined ? (
                <g transform={`translate(${st.x} 64)`}><SubstationArt /></g>
              ) : (
                <svg x={st.x - 47} y="17" width="94" height="94" viewBox={`${st.art * 94} 0 94 94`}><image href="/ui/power-steps.webp" width="470" height="94" /></svg>
              )}
              <circle cx={st.x} cy="64" r="46" fill="none" stroke={k === step ? '#ff9d00' : k < step ? '#22a84a' : '#8ea6c4'} strokeWidth={k === step ? 7 : 4} />
              {k === 0 && <Steam x={64} y={38} size={5} rise={30} />}
              {st.label.map((l, j) => (
                <text key={l} x={st.x} y={138 + j * 22} textAnchor="middle" fontSize="20" fontWeight="800" fill="#0b1f4d">{l}</text>
              ))}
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
