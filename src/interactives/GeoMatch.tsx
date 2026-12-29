import { useMemo, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { shuffle } from '../data/quizzes'

const PAIRS = [
  { tech: 'Large hydro', techEmoji: '🏔️', place: 'Big Himalayan river valley', placeEmoji: '🏞️', why: 'Lots of water falling a long way: perfect for a big dam.' },
  { tech: 'Small hydro', techEmoji: '💧', place: 'Fast hill stream near a remote village', placeEmoji: '🏡', why: 'A small stream can power a village without a big dam.' },
  { tech: 'Pumped storage', techEmoji: '🔁', place: 'Two lakes at very different heights', placeEmoji: '⛰️', why: 'Water can be pumped up and released down between the two lakes.' },
  { tech: 'Biogas', techEmoji: '🐄', place: 'Dairy village with many cows', placeEmoji: '🏘️', why: 'Lots of cow dung to feed a digester.' },
  { tech: 'Geothermal', techEmoji: '🌋', place: 'Hot springs in Ladakh', placeEmoji: '♨️', why: 'Hot rock close to the surface heats the water.' },
  { tech: 'Tidal', techEmoji: '🌊', place: 'Gulf of Khambhat, with huge tides', placeEmoji: '🌙', why: 'A big difference between high and low tide.' },
]

export default function GeoMatch({ level }: InteractiveProps) {
  const places = useMemo(() => shuffle(PAIRS.map((p) => p.place)), [])
  const [selected, setSelected] = useState<string | null>(null)
  const [matched, setMatched] = useState<Record<string, string>>({})
  const [wrong, setWrong] = useState<string | null>(null)
  const [reasons, setReasons] = useState<Record<string, string>>({})

  const tryMatch = (place: string) => {
    if (!selected) return
    const pair = PAIRS.find((p) => p.tech === selected)!
    if (pair.place === place) {
      setMatched((m) => ({ ...m, [selected]: place }))
      setSelected(null)
      setWrong(null)
    } else {
      setWrong(`${selected} wouldn't work well at "${place}". Think about what it needs!`)
    }
  }

  const done = Object.keys(matched).length === PAIRS.length

  return (
    <div className="space-y-4">
      <p className="font-bold text-muted">Tap a technology, then tap the place where it works best.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <h2 className="text-lg font-bold">Technologies</h2>
          {PAIRS.map((p) => {
            const isDone = !!matched[p.tech]
            return (
              <button
                key={p.tech}
                disabled={isDone}
                onClick={() => setSelected(p.tech)}
                className={`card flex w-full items-center gap-3 p-3 text-left transition ${
                  selected === p.tech ? 'ring-4 ring-sun-400' : ''
                } ${isDone ? 'bg-leaf-50 opacity-70' : 'hover:-translate-y-0.5'}`}
              >
                <span className="text-3xl">{p.techEmoji}</span>
                <span className="font-bold">{p.tech}</span>
                {isDone && <span className="ml-auto">✅</span>}
              </button>
            )
          })}
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-bold">Places</h2>
          {places.map((pl) => {
            const pair = PAIRS.find((p) => p.place === pl)!
            const isDone = Object.values(matched).includes(pl)
            return (
              <button
                key={pl}
                disabled={isDone || !selected}
                onClick={() => tryMatch(pl)}
                className={`card flex w-full items-center gap-3 p-3 text-left transition ${isDone ? 'bg-leaf-50' : selected ? 'ring-2 ring-sun-300 hover:-translate-y-0.5' : ''}`}
              >
                <span className="text-3xl">{pair.placeEmoji}</span>
                <span className="font-bold">{pl}</span>
                {isDone && <span className="ml-auto text-sm font-bold text-leaf-700">{pair.techEmoji} {pair.tech}</span>}
              </button>
            )
          })}
        </div>
      </div>
      {wrong && <div className="pop rounded-xl bg-sun-100 p-3 font-bold" role="status">🤔 {wrong}</div>}

      {done && (
        <div className="card pop p-5">
          <h2 className="text-xl font-bold">🏆 All matched! Now say why</h2>
          <div className="mt-3 space-y-3">
            {PAIRS.map((p) => (
              <div key={p.tech} className="rounded-xl bg-black/[0.03] p-3">
                <div className="font-bold">{p.techEmoji} {p.tech} → {p.place}</div>
                {level === 'junior' ? (
                  <p className="text-sm">{p.why}</p>
                ) : (
                  <>
                    <input
                      className="input mt-1"
                      placeholder="Write one sentence on why…"
                      value={reasons[p.tech] ?? ''}
                      onChange={(e) => setReasons((r) => ({ ...r, [p.tech]: e.target.value }))}
                    />
                    {(reasons[p.tech] ?? '').trim().length > 10 && <p className="pop mt-1 text-sm text-muted">Model answer: {p.why}</p>}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
