import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

type Interest = 'hands' | 'outdoors' | 'maths' | 'computers' | 'nature' | 'people' | 'money' | 'science'

const INTERESTS: { id: Interest; label: string }[] = [
  { id: 'hands', label: '🔧 Fixing and building things' },
  { id: 'outdoors', label: '🏔️ Working outdoors' },
  { id: 'maths', label: '➗ Maths and puzzles' },
  { id: 'computers', label: '💻 Computers and data' },
  { id: 'nature', label: '🌿 Nature and animals' },
  { id: 'people', label: '🗣️ Talking with people' },
  { id: 'money', label: '💰 Money and business' },
  { id: 'science', label: '🔬 Science experiments' },
]

const CAREERS: { name: string; emoji: string; tags: Interest[]; does: string; path: string }[] = [
  { name: 'Solar PV installer', emoji: '🔆', tags: ['hands', 'outdoors'], does: 'Fits panels on roofs and connects them safely.', path: 'ITI electrician course, plus solar training such as the Suryamitra programme.' },
  { name: 'Wind turbine technician', emoji: '🌬️', tags: ['hands', 'outdoors'], does: 'Climbs turbines to inspect and repair them.', path: 'ITI or diploma in electrical/mechanical, plus safety and height training.' },
  { name: 'Power engineer', emoji: '⚡', tags: ['maths', 'science', 'hands'], does: 'Designs power plants, substations and the grid.', path: 'B.Tech in electrical engineering.' },
  { name: 'Energy data analyst', emoji: '📊', tags: ['computers', 'maths'], does: 'Forecasts sun and wind, and finds ways to balance the grid.', path: 'Degree in data science, statistics or engineering.' },
  { name: 'Battery and EV technician', emoji: '🔋', tags: ['hands', 'science'], does: 'Builds, tests and repairs batteries and electric vehicles.', path: 'ITI or diploma, plus EV training.' },
  { name: 'Environmental scientist', emoji: '🦅', tags: ['nature', 'science', 'outdoors'], does: 'Studies how projects affect birds, rivers and land.', path: 'B.Sc / M.Sc in environmental science.' },
  { name: 'Green finance analyst', emoji: '💹', tags: ['money', 'maths'], does: 'Works out whether clean energy projects pay off, and finds funding.', path: 'Commerce, economics or an MBA.' },
  { name: 'Community energy organiser', emoji: '🤝', tags: ['people', 'nature'], does: 'Helps villages plan and run their own microgrids or biogas.', path: 'Social work, development studies or engineering, plus field experience.' },
  { name: 'Clean-energy entrepreneur', emoji: '🚀', tags: ['money', 'people', 'hands'], does: 'Starts a business selling, installing or inventing clean energy.', path: 'Any background, plus curiosity and persistence!' },
]

export default function Careers({ level }: InteractiveProps) {
  const [picked, setPicked] = useState<Set<Interest>>(new Set())
  const toggle = (i: Interest) => setPicked((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n })
  const ranked = CAREERS.map((c) => ({ ...c, score: c.tags.filter((t) => picked.has(t)).length }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-xl font-bold">What do you enjoy? Pick as many as you like</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {INTERESTS.map((i) => (
            <button key={i.id} onClick={() => toggle(i.id)} className={`btn border-2 ${picked.has(i.id) ? 'border-leaf-500 bg-leaf-50' : 'border-black/10 bg-white'}`}>{i.label}</button>
          ))}
        </div>
      </div>

      {ranked.length > 0 && (
        <div className="card pop p-5">
          <h2 className="text-xl font-bold">✨ Green jobs that might suit you</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {ranked.map((c) => (
              <div key={c.name} className="rounded-xl bg-leaf-50 p-4">
                <div className="text-4xl">{c.emoji}</div>
                <div className="font-display text-lg font-bold">{c.name}</div>
                <p className="text-sm">{c.does}</p>
                {level !== 'junior' && <p className="mt-2 text-sm text-muted"><strong>How to get there:</strong> {c.path}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      <details className="card p-5">
        <summary className="cursor-pointer text-lg font-bold">See all {CAREERS.length} green careers</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CAREERS.map((c) => (
            <div key={c.name} className="rounded-xl bg-black/[0.03] p-3">
              <div className="font-bold">{c.emoji} {c.name}</div>
              <div className="text-sm">{c.does}</div>
            </div>
          ))}
        </div>
      </details>
    </div>
  )
}
