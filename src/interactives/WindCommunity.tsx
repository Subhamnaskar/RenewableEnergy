import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

const VOICES = [
  { who: 'Farmer', emoji: '👩‍🌾', says: 'The company will pay me rent for my land, and my cows can still graze around the turbines.', worry: 'Will the roads and cables damage my fields?', fix: 'Agree routes before building and restore the soil afterwards.' },
  { who: 'Neighbour', emoji: '🧓', says: 'I want clean power for my village.', worry: 'Will the blades be noisy, or cast flickering shadows into my house?', fix: 'Keep turbines a safe distance from homes, and stop them at times when shadows would fall on houses.' },
  { who: 'Bird watcher', emoji: '🦅', says: 'Climate change harms birds too, so I support clean energy.', worry: 'Eagles and migrating birds could fly into the blades.', fix: 'Study bird routes first and avoid them. Some turbines pause when cameras spot large birds.' },
  { who: 'Young person', emoji: '🧑‍🔧', says: 'The wind farm needs technicians. That could be my job!', worry: 'Will the jobs go to local people?', fix: 'Train local youth to build and maintain the turbines.' },
  { who: 'Fisher', emoji: '🎣', says: 'The sea is my livelihood.', worry: 'Offshore turbines might block our fishing areas.', fix: 'Plan offshore sites with fishing communities and keep key areas open.' },
  { who: 'Grid engineer', emoji: '👷', says: 'This site has great wind!', worry: 'The power lines nearby are too small to carry it all.', fix: 'Build a new substation and line before the turbines are switched on.' },
]

const OPTIONS = ['Yes, build it', 'Yes, but only with conditions', 'No, not here']

export default function WindCommunity({ level }: InteractiveProps) {
  const [open, setOpen] = useState<Set<number>>(new Set())
  const [vote, setVote] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [saved, setSaved] = useState(false)

  return (
    <div className="space-y-4">
      <div className="card bg-sky-100 p-5">
        <h2 className="text-xl font-bold">📣 Village meeting</h2>
        <p className="mt-1">
          {level === 'junior'
            ? 'A company wants to build wind turbines on the hill near a village. Tap each person to hear what they think.'
            : 'A developer plans a 20-turbine wind farm on the ridge above a village. Tap each person to hear their view, their worry, and how it could be solved.'}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {VOICES.map((v, k) => {
          const isOpen = open.has(k)
          return (
            <button
              key={v.who}
              onClick={() => setOpen((s) => new Set(s).add(k))}
              className={`card p-4 text-left transition ${isOpen ? '' : 'hover:-translate-y-0.5'}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-4xl">{v.emoji}</span>
                <span className="font-display text-xl font-bold">{v.who}</span>
              </div>
              {isOpen ? (
                <div className="pop mt-2 space-y-2 text-sm">
                  <p className="rounded-xl bg-leaf-50 p-2">💬 "{v.says}"</p>
                  <p className="rounded-xl bg-sun-100 p-2">😟 {v.worry}</p>
                  {level !== 'junior' && <p className="rounded-xl bg-sky-100 p-2">💡 {v.fix}</p>}
                </div>
              ) : (
                <div className="mt-2 text-sm font-bold text-muted">Tap to listen</div>
              )}
            </button>
          )
        })}
      </div>
      <p className="text-center font-bold text-muted">{open.size} of {VOICES.length} voices heard</p>

      <div className="card p-5">
        <h2 className="text-xl font-bold">🗳️ What do you think?</h2>
        <p className="text-muted">Should the village agree to the wind farm?</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {OPTIONS.map((o) => (
            <button key={o} onClick={() => { setVote(o); setSaved(false) }} className={`btn border-2 ${vote === o ? 'border-leaf-500 bg-leaf-50' : 'border-black/10 bg-white'}`}>{o}</button>
          ))}
        </div>
        {vote && (
          <div className="pop mt-4">
            <label className="block">
              <span className="text-sm font-bold">{level === 'junior' ? 'Tell us why (or say it to your teacher):' : 'Give one reason, using a cost, a nature or a people point:'}</span>
              <textarea className="input mt-1 min-h-24" value={reason} maxLength={400} onChange={(e) => { setReason(e.target.value); setSaved(false) }} />
            </label>
            <button className="btn-sun mt-2" disabled={!reason.trim()} onClick={() => setSaved(true)}>Save my answer</button>
            {saved && <p className="pop mt-2 font-bold text-leaf-700">✓ Saved. Discuss it with your class!</p>}
          </div>
        )}
      </div>
    </div>
  )
}
