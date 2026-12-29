import { Link } from 'react-router-dom'
import { chaptersFor } from '../data/ncert'
import type { Level } from '../data/types'

/** On a module page: where this topic is in the student's own textbooks. */
export default function NcertCard({ moduleId, level }: { moduleId: number; level: Level }) {
  const chapters = chaptersFor(moduleId, level)
  if (!chapters.length) return null
  return (
    <div className="card p-5">
      <h2 className="text-lg font-bold">In your NCERT books</h2>
      <ul className="mt-2 space-y-2 text-sm">
        {chapters.map((c) => (
          <li key={`${c.cls}${c.book}${c.chapter}`} className="flex gap-2">
            <span aria-hidden>📘</span>
            <span><strong>Class {c.cls} {c.subject}, Chapter {c.chapter}:</strong> {c.title}</span>
          </li>
        ))}
      </ul>
      <Link to={`/curriculum?class=${chapters[0].cls}`} className="mt-3 inline-block text-sm font-bold text-leaf-700 hover:underline">See matching lessons →</Link>
    </div>
  )
}
