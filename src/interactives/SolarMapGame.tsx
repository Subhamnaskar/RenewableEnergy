import { useMemo, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { shuffle } from '../data/quizzes'
import PlaceArt, { PHOTO_CREDITS, type PlaceId } from './PlaceArt'

/** Rounded average daily sunshine energy (kWh per m² per day), for teaching comparisons only. */
const PLACES: { id: PlaceId; name: string; emoji: string; sun: number; clue: string }[] = [
  { id: 'jaisalmer', name: 'Jaisalmer, Rajasthan', emoji: '🏜️', sun: 5.9, clue: 'Thar desert, clear skies most of the year' },
  { id: 'leh', name: 'Leh, Ladakh', emoji: '🏔️', sun: 6.0, clue: 'High, dry and cold, with thin clear air' },
  { id: 'kutch', name: 'Kutch, Gujarat', emoji: '🧂', sun: 5.7, clue: 'Dry salt plains with very little rain' },
  { id: 'chennai', name: 'Chennai, Tamil Nadu', emoji: '🏖️', sun: 5.3, clue: 'Hot and sunny on the coast' },
  { id: 'kochi', name: 'Kochi, Kerala', emoji: '🌴', sun: 4.8, clue: 'Very heavy monsoon rain for months' },
  { id: 'kolkata', name: 'Kolkata, West Bengal', emoji: '🌧️', sun: 4.6, clue: 'Humid, with a long rainy season' },
  { id: 'shillong', name: 'Shillong, Meghalaya', emoji: '☁️', sun: 4.3, clue: 'Near one of the rainiest places on Earth' },
]

type Pair = [typeof PLACES[number], typeof PLACES[number]]

function makePairs(): Pair[] {
  const pairs: Pair[] = []
  for (let a = 0; a < PLACES.length; a++)
    for (let b = a + 1; b < PLACES.length; b++)
      if (Math.abs(PLACES[a].sun - PLACES[b].sun) >= 0.4) pairs.push(shuffle([PLACES[a], PLACES[b]]) as Pair)
  return shuffle(pairs).slice(0, 5)
}

export default function SolarMapGame({ level }: InteractiveProps) {
  const [round, setRound] = useState(0)
  const pairs = useMemo(makePairs, [round])
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)

  const done = i >= pairs.length
  const pair = pairs[i]

  const choose = (name: string) => {
    if (picked) return
    setPicked(name)
    const winner = pair[0].sun > pair[1].sun ? pair[0] : pair[1]
    if (winner.name === name) setScore((s) => s + 1)
  }

  const next = () => {
    setPicked(null)
    setI(i + 1)
  }

  if (done) {
    return (
      <div className="space-y-4">
        <div className="card pop p-6 text-center">
          <div className="text-6xl">{score >= 4 ? '🌞' : '⛅'}</div>
          <div className="font-display text-3xl font-bold">{score} / {pairs.length}</div>
          <p className="text-muted">Solar works best where skies are clear and dry. Rain and clouds block sunlight.</p>
          <button className="btn-ghost mt-3" onClick={() => { setRound(round + 1); setI(0); setScore(0) }}>Play again</button>
        </div>
        <SunTable />
        <Credits />
      </div>
    )
  }

  const winner = pair[0].sun > pair[1].sun ? pair[0] : pair[1]

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-sm font-bold text-muted">
        <span>Round {i + 1} of {pairs.length}</span>
        <span>Score: {score}</span>
      </div>
      <h2 className="text-center text-2xl font-bold">Which place is better for solar panels?</h2>
      <div className="grid grid-cols-2 gap-4">
        {pair.map((p) => {
          const isWinner = picked && p.name === winner.name
          const isWrongPick = picked === p.name && p.name !== winner.name
          return (
            <button
              key={p.name}
              onClick={() => choose(p.name)}
              className={`relative flex min-h-72 flex-col items-center justify-end overflow-hidden rounded-2xl border-2 border-sky-500 px-2 pb-3 text-center transition sm:aspect-[1030/522] sm:min-h-0 sm:px-4 sm:pb-5 ${
                isWinner ? 'ring-4 ring-leaf-500' : isWrongPick ? 'ring-4 ring-sun-400' : 'hover:-translate-y-1'
              }`}
            >
              <PlaceArt id={p.id} />
              <span className="relative font-display text-lg leading-tight font-bold sm:text-2xl">{p.name}</span>
              <span className="relative mt-1 text-sm sm:text-base">{p.clue}</span>
              {picked && (
                <span className="pop absolute top-2 left-2 rounded-xl bg-[#03153a]/85 px-3 py-1 text-left font-bold">
                  {'☀️'.repeat(Math.round(p.sun - 3))}
                  {level !== 'junior' && <span className="block text-sm">{p.sun} kWh/m² per day</span>}
                </span>
              )}
            </button>
          )
        })}
      </div>
      {picked && (
        <div className={`pop flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 ${picked === winner.name ? 'bg-leaf-100' : 'bg-sun-100'}`}>
          <span className="font-bold">
            {picked === winner.name ? '🎉 Right!' : 'Not this time.'} {winner.name} gets more sunshine.
          </span>
          <button className="btn-primary" onClick={next}>Next →</button>
        </div>
      )}
      <Credits />
    </div>
  )
}

function Credits() {
  return (
    <details className="text-xs text-muted">
      <summary className="cursor-pointer">Photo credits</summary>
      <ul className="mt-2 space-y-1">
        {PHOTO_CREDITS.map((c) => (
          <li key={c.place}>
            {c.place}: <a className="underline" href={c.url} target="_blank" rel="noreferrer">photo by {c.by}</a>, <a className="underline" href={c.licenceUrl} target="_blank" rel="noreferrer">{c.licence}</a>, cropped, with moving effects drawn on top
          </li>
        ))}
      </ul>
    </details>
  )
}

function SunTable() {
  const sorted = [...PLACES].sort((a, b) => b.sun - a.sun)
  return (
    <div className="card p-5">
      <h3 className="text-xl font-bold">Sunshine ranking</h3>
      <div className="mt-3 space-y-2">
        {sorted.map((p) => (
          <div key={p.name} className="grid grid-cols-[160px_1fr_60px] items-center gap-2 text-sm sm:grid-cols-[220px_1fr_60px]">
            <span className="font-bold">{p.emoji} {p.name}</span>
            <div className="h-4 rounded-full bg-black/5">
              <div className="h-full rounded-full bg-sun-400" style={{ width: `${(p.sun / 6.5) * 100}%` }} />
            </div>
            <span className="text-right font-bold">{p.sun}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">Rounded yearly averages of daily sunshine energy (kWh per square metre per day), for comparison only.</p>
    </div>
  )
}
