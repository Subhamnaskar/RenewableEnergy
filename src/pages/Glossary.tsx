import { useState } from 'react'
import { GLOSSARY } from '../data/glossary'
import { MODULES } from '../data/course'

export default function Glossary() {
  const [q, setQ] = useState('')
  const [mod, setMod] = useState<number | null>(null)
  const term = q.trim().toLowerCase()
  const list = GLOSSARY.filter((g) => (!mod || g.module === mod) && (!term || g.term.toLowerCase().includes(term) || g.def.toLowerCase().includes(term))).sort((a, b) => a.term.localeCompare(b.term))

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 lg:px-8 lg:py-10">
      <h1 className="text-3xl font-extrabold">📖 Glossary</h1>
      <p className="text-muted">{GLOSSARY.length} energy words, explained simply.</p>
      <input className="input mt-4" placeholder="Search for a word…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the glossary" />
      <div className="mt-3 flex flex-wrap gap-2">
        <button className={`chip py-1 ${mod === null ? 'bg-leaf-600 text-white' : 'bg-black/5'}`} onClick={() => setMod(null)}>All</button>
        {MODULES.map((m) => (
          <button key={m.id} className={`chip py-1 ${mod === m.id ? 'bg-leaf-600 text-white' : 'bg-black/5'}`} onClick={() => setMod(m.id)}>{m.emoji} M{m.id}</button>
        ))}
      </div>
      <dl className="mt-6 grid gap-3 sm:grid-cols-2">
        {list.map((g) => {
          const m = MODULES.find((x) => x.id === g.module)!
          return (
            <div key={g.term} className="card p-4">
              <dt className="flex items-start justify-between gap-2">
                <span className="font-display text-lg font-bold">{g.term}</span>
                <span className="chip shrink-0 bg-black/5" title={m.title}>{m.emoji} M{m.id}</span>
              </dt>
              <dd className="mt-1 text-sm">{g.def}</dd>
            </div>
          )
        })}
      </dl>
      {list.length === 0 && <p className="mt-6 text-center text-muted">No words match "{q}".</p>}
    </div>
  )
}
