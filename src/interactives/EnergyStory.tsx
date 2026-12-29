import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

const FORMS = [
  { name: 'Light', emoji: '💡', color: '#fde68a', junior: 'A torch, the sun, a glowing bulb.', older: 'Light travels as waves and lets us see. The sun is our biggest source.' },
  { name: 'Heat', emoji: '🔥', color: '#fecaca', junior: 'A cup of hot tea, a warm stove, sunshine on your skin.', older: 'Heat (thermal energy) flows from hotter things to cooler things.' },
  { name: 'Motion', emoji: '🚲', color: '#bfdbfe', junior: 'A spinning fan, a rolling ball, you running!', older: 'Moving things have kinetic energy. Faster and heavier means more energy.' },
  { name: 'Sound', emoji: '🔔', color: '#ddd6fe', junior: 'A school bell, a drum, birds singing.', older: 'Sound is energy carried by vibrations travelling through air, water or solids.' },
  { name: 'Electricity', emoji: '⚡', color: '#bbf7d0', junior: 'A TV, a phone charger, a ceiling fan.', older: 'Electricity is moving electric charge. It is easy to send far away and turn into other forms.' },
]

const CHANGES = [
  { from: '⚡', to: '💡', text: 'A bulb turns electricity into light (and some heat).' },
  { from: '☀️', to: '⚡', text: 'A solar panel turns light into electricity.' },
  { from: '🌬️', to: '⚡', text: 'A wind turbine turns motion into electricity.' },
  { from: '⚡', to: '🌀', text: 'A fan turns electricity into motion.' },
]

export default function EnergyStory({ level }: InteractiveProps) {
  const [open, setOpen] = useState<Set<string>>(new Set())
  const toggle = (n: string) =>
    setOpen((s) => {
      const c = new Set(s)
      if (c.has(n)) c.delete(n)
      else c.add(n)
      return c
    })

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {FORMS.map((f) => {
          const shown = open.has(f.name)
          return (
            <button
              key={f.name}
              onClick={() => toggle(f.name)}
              className="card flex min-h-44 flex-col items-center justify-center p-4 text-center transition hover:-translate-y-0.5"
              style={{ background: shown ? f.color : undefined }}
              aria-expanded={shown}
            >
              <span className="text-5xl">{f.emoji}</span>
              <span className="mt-2 font-display text-xl font-bold">{f.name}</span>
              {shown ? (
                <span className="pop mt-1 text-sm">{level === 'junior' ? f.junior : f.older}</span>
              ) : (
                <span className="mt-1 text-xs font-bold text-muted">Tap to find out</span>
              )}
            </button>
          )
        })}
      </div>
      <p className="text-center font-bold text-muted">{open.size} of {FORMS.length} discovered {open.size === FORMS.length && '🎉'}</p>

      <div className="card p-5">
        <h2 className="text-xl font-bold">Energy can change form</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {CHANGES.map((c) => (
            <li key={c.text} className="flex items-center gap-3 rounded-xl bg-black/[0.03] p-3">
              <span className="text-2xl">{c.from}</span>
              <span className="text-muted">→</span>
              <span className="text-2xl">{c.to}</span>
              <span className="text-sm">{c.text}</span>
            </li>
          ))}
        </ul>
        {level === 'senior' && (
          <p className="mt-3 text-sm text-muted">
            Law of conservation of energy: in every change, the total energy stays the same. Some always ends up as heat that we cannot easily use, which is why no machine is 100% efficient.
          </p>
        )}
      </div>
    </div>
  )
}
