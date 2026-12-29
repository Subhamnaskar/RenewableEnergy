import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

type Tech = 'li' | 'flow' | 'na' | 'pumped'

const TECHS: Record<Tech, { name: string; emoji: string; strength: string; limit: string; duration: string; junior: string }> = {
  li: { name: 'Lithium-ion', emoji: '🔋', strength: 'Compact, fast response, widely used', limit: 'Cost and material supply; best for hours, not days', duration: '1–4 hours', junior: 'Like a big phone battery. Small and quick.' },
  flow: { name: 'Flow battery', emoji: '🧪', strength: 'Capacity and power can be scaled separately; long life', limit: 'Bulkier and less mature commercially', duration: '4–12 hours', junior: 'Stores energy in tanks of liquid. Bigger tanks store more.' },
  na: { name: 'Sodium-ion', emoji: '🧂', strength: 'Uses abundant materials (like salt); emerging', limit: 'Newer, with lower energy density than lithium-ion', duration: '1–4 hours', junior: 'A new battery made with sodium, found in salt.' },
  pumped: { name: 'Pumped hydro', emoji: '⛰️', strength: 'Very large scale and long duration', limit: 'Needs suitable hills and long build times', duration: '6–24+ hours', junior: 'Pumps water uphill, then lets it flow down later.' },
}

const SCENARIOS: { q: string; emoji: string; answer: Tech; why: string }[] = [
  { q: 'An electric scooter needs a light battery that charges fast.', emoji: '🛵', answer: 'li', why: 'Lithium-ion packs lots of energy into a small, light battery.' },
  { q: 'A state wants to store huge amounts of midday solar for the whole night, and has two lakes in the hills.', emoji: '🏞️', answer: 'pumped', why: 'Pumped hydro stores the most energy for the longest time, if the geography fits.' },
  { q: 'A factory wants storage that can be made bigger later just by adding larger tanks.', emoji: '🏭', answer: 'flow', why: 'Flow batteries scale energy (tank size) separately from power.' },
  { q: 'A company wants a battery that avoids scarce lithium and cobalt, and can accept a newer technology.', emoji: '🌍', answer: 'na', why: 'Sodium-ion uses abundant materials, though it is still emerging.' },
  { q: 'A village microgrid needs to keep lights on for 4 evening hours after sunset.', emoji: '🏘️', answer: 'li', why: 'Lithium-ion is the common, proven choice for a few hours of storage.' },
]

export default function BatteryChooser({ level }: InteractiveProps) {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<Tech | null>(null)
  const [score, setScore] = useState(0)
  const s = SCENARIOS[i]
  const done = i >= SCENARIOS.length

  return (
    <div className="space-y-4">
      <div className="card overflow-x-auto p-5">
        <h2 className="text-xl font-bold">Storage technologies compared</h2>
        {level === 'junior' ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {(Object.keys(TECHS) as Tech[]).map((t) => (
              <div key={t} className="rounded-xl bg-black/[0.03] p-3">
                <div className="text-3xl">{TECHS[t].emoji}</div>
                <div className="font-bold">{TECHS[t].name}</div>
                <div className="text-sm">{TECHS[t].junior}</div>
              </div>
            ))}
          </div>
        ) : (
          <table className="mt-3 w-full min-w-[560px] text-left text-sm">
            <thead className="text-muted">
              <tr><th className="p-2">Technology</th><th className="p-2">Typical strength</th><th className="p-2">Main limitation</th><th className="p-2">Typical duration</th></tr>
            </thead>
            <tbody>
              {(Object.keys(TECHS) as Tech[]).map((t) => (
                <tr key={t} className="border-t border-black/5">
                  <td className="p-2 font-bold">{TECHS[t].emoji} {TECHS[t].name}</td>
                  <td className="p-2">{TECHS[t].strength}</td>
                  <td className="p-2">{TECHS[t].limit}</td>
                  <td className="p-2">{TECHS[t].duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">🎯 Pick the right storage</h2>
        {done ? (
          <div className="pop text-center">
            <div className="text-5xl">🔋</div>
            <div className="font-display text-2xl font-bold">{score} / {SCENARIOS.length}</div>
            <button className="btn-ghost mt-2" onClick={() => { setI(0); setScore(0); setPicked(null) }}>Play again</button>
          </div>
        ) : (
          <>
            <p className="mt-1 text-sm font-bold text-muted">Job {i + 1} of {SCENARIOS.length}</p>
            <p className="mt-1 text-lg"><span className="text-2xl">{s.emoji}</span> {s.q}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(TECHS) as Tech[]).map((t) => (
                <button
                  key={t}
                  disabled={!!picked}
                  onClick={() => { setPicked(t); if (t === s.answer) setScore((x) => x + 1) }}
                  className={`btn border-2 ${picked && t === s.answer ? 'border-leaf-500 bg-leaf-50' : picked === t ? 'border-sun-500 bg-sun-100' : 'border-black/10 bg-white'}`}
                >
                  {TECHS[t].emoji} {TECHS[t].name}
                </button>
              ))}
            </div>
            {picked && (
              <div className={`pop mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 ${picked === s.answer ? 'bg-leaf-100' : 'bg-sun-100'}`}>
                <span><strong>{picked === s.answer ? '🎉 Good choice!' : `Best: ${TECHS[s.answer].name}.`}</strong> {s.why}</span>
                <button className="btn-primary" onClick={() => { setI(i + 1); setPicked(null) }}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
