import { useMemo, useState, type ReactNode } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { shuffle } from '../data/quizzes'
import MatchPicture, { type PictureName } from './MatchPicture'

const PAIRS: { tech: string; techEmoji: string; techPic: PictureName; place: string; placePic: PictureName; why: string }[] = [
  { tech: 'Large hydro', techEmoji: '🏔️', techPic: 'dam', place: 'Big Himalayan river valley', placePic: 'valley', why: 'Lots of water falling a long way: perfect for a big dam.' },
  { tech: 'Small hydro', techEmoji: '💧', techPic: 'drop', place: 'Fast hill stream near a remote village', placePic: 'stream', why: 'A small stream can power a village without a big dam.' },
  { tech: 'Pumped storage', techEmoji: '🔁', techPic: 'pumped', place: 'Two lakes at very different heights', placePic: 'lakes', why: 'Water can be pumped up and released down between the two lakes.' },
  { tech: 'Biogas', techEmoji: '🐄', techPic: 'biogas', place: 'Dairy village with many cows', placePic: 'cows', why: 'Lots of cow dung to feed a digester.' },
  { tech: 'Geothermal', techEmoji: '🌋', techPic: 'geothermal', place: 'Hot springs in Ladakh', placePic: 'spring', why: 'Hot rock close to the surface heats the water.' },
  { tech: 'Tidal', techEmoji: '🌊', techPic: 'wave', place: 'Gulf of Khambhat, with huge tides', placePic: 'gulf', why: 'A big difference between high and low tide.' },
]

/** The round arrow at the end of a row; a tick once it is matched. */
const Badge = ({ done }: { done: boolean }) => (
  <span className={`match-badge ${done ? 'pop' : ''}`}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={done ? 'M5 12.5 L10 17.5 L19 7' : 'M9 5 L16 12 L9 19'} />
    </svg>
    {done && <span className="sr-only">Matched</span>}
  </span>
)

/** A glowing panel with a folder tab. */
function Panel({ title, icon, green = false, children }: { title: string; icon: ReactNode; green?: boolean; children: ReactNode }) {
  return (
    <section className={`match-panel ${green ? 'is-green' : ''}`}>
      <svg className="match-tab" viewBox="0 0 270 62" aria-hidden="true">
        <defs><linearGradient id={green ? 'tab-g' : 'tab-b'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={green ? '#0a8f1f' : '#0a49e0'} /><stop offset="1" stopColor={green ? '#04421f' : '#062a86'} /></linearGradient></defs>
        <path d="M1 62 V28 Q1 1 28 1 H192 Q214 1 224 20 L228 28 Q242 60 268 62 Z" fill={`url(#${green ? 'tab-g' : 'tab-b'})`} />
        <path d="M1 62 V28 Q1 1 28 1 H192 Q214 1 224 20 L228 28" fill="none" stroke={green ? '#4ade80' : '#2f9bff'} strokeWidth="2" />
      </svg>
      <h2 className="match-title"><svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true">{icon}</svg>{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  )
}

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
      <div className="grid gap-x-5 gap-y-4 lg:grid-cols-2">
        <Panel title="Technologies" green icon={<path d="M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Zm-1.6-6.7h3.2l.5 2.7 1.7.7 2.3-1.6 2.3 2.3-1.6 2.3.7 1.7 2.7.5v3.2l-2.7.5-.7 1.7 1.6 2.3-2.3 2.3-2.3-1.6-1.7.7-.5 2.7h-3.2l-.5-2.7-1.7-.7-2.3 1.6-2.3-2.3 1.6-2.3-.7-1.7-2.7-.5v-3.2l2.7-.5.7-1.7-1.6-2.3 2.3-2.3 2.3 1.6 1.7-.7Z" />}>
          {PAIRS.map((p) => {
            const isDone = !!matched[p.tech]
            return (
              <button
                key={p.tech}
                disabled={isDone}
                aria-pressed={selected === p.tech}
                onClick={() => { setSelected(p.tech); setWrong(null) }}
                className={`match-row ${selected === p.tech ? 'is-picked' : ''} ${isDone ? 'is-done' : ''}`}
              >
                <MatchPicture name={p.techPic} />
                <span className="flex-1 font-bold">{p.tech}</span>
                <Badge done={isDone} />
              </button>
            )
          })}
        </Panel>
        <Panel title="Places" icon={<path d="M12 1.5a7.6 7.6 0 0 0-7.6 7.6c0 5.6 7.6 13.4 7.6 13.4s7.6-7.8 7.6-13.4A7.6 7.6 0 0 0 12 1.5Zm0 10.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" />}>
          {places.map((pl) => {
            const pair = PAIRS.find((p) => p.place === pl)!
            const isDone = Object.values(matched).includes(pl)
            return (
              <button
                key={pl}
                disabled={isDone || !selected}
                onClick={() => tryMatch(pl)}
                className={`match-row ${isDone ? 'is-done' : selected ? 'is-open' : ''}`}
              >
                <MatchPicture name={pair.placePic} />
                <span className="flex-1 font-bold">
                  {pl}
                  {isDone && <span className="pop block text-sm text-leaf-700">{pair.techEmoji} {pair.tech}</span>}
                </span>
                <Badge done={isDone} />
              </button>
            )
          })}
        </Panel>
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
