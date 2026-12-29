import { useState, type DragEvent } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { shuffle } from '../data/quizzes'

type Bin = 'renewable' | 'non'

const ITEMS: { name: string; emoji: string; bin: Bin; why: string }[] = [
  { name: 'Sunlight', emoji: '☀️', bin: 'renewable', why: 'The sun rises again every day.' },
  { name: 'Wind', emoji: '🌬️', bin: 'renewable', why: 'Wind keeps blowing as the sun warms the air.' },
  { name: 'Flowing water', emoji: '💧', bin: 'renewable', why: 'Rain refills rivers again and again.' },
  { name: 'Coal', emoji: '🪨', bin: 'non', why: 'Coal took millions of years to form. Once burned, it is gone.' },
  { name: 'Oil', emoji: '🛢️', bin: 'non', why: 'Oil is pumped from deep underground and runs out.' },
  { name: 'Natural gas', emoji: '🔥', bin: 'non', why: 'Gas is a fossil fuel, like coal and oil.' },
  { name: 'Cow dung (biogas)', emoji: '🐄', bin: 'renewable', why: 'Animals and plants keep making more of it.' },
  { name: 'Heat from the Earth', emoji: '🌋', bin: 'renewable', why: 'Heat deep inside the Earth lasts for billions of years.' },
]

export default function SortingGame(_: InteractiveProps) {
  const [deck, setDeck] = useState(() => shuffle(ITEMS))
  const [placed, setPlaced] = useState<Record<string, Bin>>({})
  const [selected, setSelected] = useState<string | null>(null)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [mistakes, setMistakes] = useState(0)

  const remaining = deck.filter((i) => !placed[i.name])
  const done = remaining.length === 0

  const drop = (name: string, bin: Bin) => {
    const item = ITEMS.find((i) => i.name === name)
    if (!item || placed[name]) return
    if (item.bin === bin) {
      setPlaced((p) => ({ ...p, [name]: bin }))
      setMessage({ ok: true, text: `Yes! ${item.emoji} ${item.why}` })
    } else {
      setMistakes((m) => m + 1)
      setMessage({ ok: false, text: `Hmm, think again about ${item.name.toLowerCase()}. Will it run out?` })
    }
    setSelected(null)
  }

  const restart = () => {
    setDeck(shuffle(ITEMS))
    setPlaced({})
    setSelected(null)
    setMessage(null)
    setMistakes(0)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm font-bold text-muted">Drag a card into a basket, or tap a card and then tap a basket.</p>

      <div className="flex min-h-24 flex-wrap justify-center gap-3 rounded-2xl bg-black/[0.03] p-4">
        {remaining.map((i) => (
          <button
            key={i.name}
            draggable
            onDragStart={(e: DragEvent) => e.dataTransfer.setData('text/plain', i.name)}
            onClick={() => setSelected(selected === i.name ? null : i.name)}
            className={`card flex w-28 cursor-grab flex-col items-center p-3 transition ${
              selected === i.name ? 'ring-4 ring-sun-400 -translate-y-1' : 'hover:-translate-y-0.5'
            }`}
          >
            <span className="text-4xl">{i.emoji}</span>
            <span className="mt-1 text-center text-sm font-bold leading-tight">{i.name}</span>
          </button>
        ))}
        {done && (
          <div className="pop py-4 text-center">
            <div className="text-5xl">🏆</div>
            <div className="font-display text-2xl font-bold">All sorted!</div>
            <div className="text-muted">{mistakes === 0 ? 'Perfect, no mistakes!' : `${mistakes} wrong tries along the way. Nice work!`}</div>
            <button className="btn-ghost mt-3" onClick={restart}>Play again</button>
          </div>
        )}
      </div>

      {message && (
        <div className={`pop rounded-xl p-3 font-bold ${message.ok ? 'bg-leaf-100 text-leaf-700' : 'bg-sun-100'}`} role="status">
          {message.text}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {(
          [
            { bin: 'renewable', title: 'Renewable', sub: 'Never runs out', emoji: '♻️', cls: 'border-leaf-500 bg-leaf-50' },
            { bin: 'non', title: 'Non-renewable', sub: 'Will run out one day', emoji: '⛏️', cls: 'border-stone-400 bg-stone-100' },
          ] as const
        ).map((b) => (
          <div
            key={b.bin}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => drop(e.dataTransfer.getData('text/plain'), b.bin)}
            onClick={() => selected && drop(selected, b.bin)}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && selected) {
                e.preventDefault()
                drop(selected, b.bin)
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={`${b.title} basket`}
            className={`min-h-48 rounded-2xl border-4 border-dashed p-4 transition ${b.cls} ${selected ? 'cursor-pointer ring-4 ring-sun-300' : ''}`}
          >
            <div className="flex items-center gap-2">
              <span className="text-3xl">{b.emoji}</span>
              <div>
                <div className="font-display text-xl font-bold">{b.title}</div>
                <div className="text-sm text-muted">{b.sub}</div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {ITEMS.filter((i) => placed[i.name] === b.bin).map((i) => (
                <span key={i.name} className="pop chip bg-white text-sm shadow-sm">
                  {i.emoji} {i.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
