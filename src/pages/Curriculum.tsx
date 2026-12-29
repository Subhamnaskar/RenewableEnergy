import { Link, useSearchParams } from 'react-router-dom'
import { MODULES } from '../data/course'
import { CLASS_NOTES, LEVEL_CLASSES, NCERT, NCERT_EDITION, type NcertChapter } from '../data/ncert'
import { LEVELS } from '../data/types'
import { useAccount } from '../lib/account'
import { useProgress } from '../lib/progress'

const CLASSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const LESSONS = new Map(MODULES.flatMap((m) => m.lessons.map((l) => [l.id, { m, l }])))

/** Which lessons go with which NCERT chapter, class by class. */
export default function Curriculum() {
  const p = useProgress()
  const staff = useAccount().user?.role !== 'student'
  const [params, setParams] = useSearchParams()
  const asked = Number(params.get('class'))
  const all = params.get('class') === 'all' || (staff && !asked)
  const mine = LEVEL_CLASSES[p.level ?? 'middle']
  const shown = all ? CLASSES : [CLASSES.includes(asked) ? asked : mine[mine.length - 1]]
  const show = (value: string) => setParams({ class: value }, { replace: true })
  const tab = (on: boolean) => `btn px-3.5 py-1.5 ${on ? 'bg-leaf-600 text-white' : 'border border-black/15 bg-white hover:bg-leaf-50'}`

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8 lg:py-10">
      <h1 className="text-3xl font-extrabold">Match with NCERT books</h1>
      <p className="mt-2 max-w-3xl text-lg">
        {staff ? 'See which lessons to use with each textbook chapter.' : 'Choose your class to see which lessons go with your school books.'}
      </p>

      <div className="mt-4 flex flex-wrap gap-2 print:hidden" role="group" aria-label="Choose a class">
        <button className={tab(all)} aria-pressed={all} onClick={() => show('all')}>All</button>
        {CLASSES.map((c) => (
          <button key={c} className={tab(!all && shown[0] === c)} aria-pressed={!all && shown[0] === c} onClick={() => show(String(c))}>Class {c}</button>
        ))}
        <button className="btn-ghost border border-black/15 py-1.5" onClick={() => window.print()}>🖨️ Print</button>
      </div>

      {shown.map((c) => <ClassSection key={c} cls={c} />)}

      <p className="mt-8 rounded-xl bg-black/5 p-4 text-sm text-muted">
        We matched these ourselves from the NCERT textbooks for {NCERT_EDITION}. NCERT and CBSE have not made, checked or approved this list.
        Books can change, so please check it against the copy your school uses.
      </p>
    </div>
  )
}

function ClassSection({ cls }: { cls: number }) {
  const level = LEVELS.find((l) => LEVEL_CLASSES[l.id].includes(cls))!
  const chapters = NCERT.filter((c) => c.cls === cls)
  return (
    <section className="mt-7" aria-labelledby={`class-${cls}`}>
      {/* On paper, the heading, the note and the first chapter stay together. */}
      <div className="break-inside-avoid">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id={`class-${cls}`} className="text-2xl font-bold">Class {cls}</h2>
          <span className="chip bg-black/5">Use the {level.name} level {level.emoji}</span>
        </div>
        {CLASS_NOTES[cls] && <p className="mt-2 max-w-3xl text-muted">{CLASS_NOTES[cls]}</p>}
        {chapters.length > 0 && <ul className="mt-3"><Chapter c={chapters[0]} /></ul>}
      </div>
      {chapters.length > 1 && (
        <ul className="mt-3 space-y-3">
          {chapters.slice(1).map((c) => <Chapter key={`${c.book}${c.chapter}`} c={c} />)}
        </ul>
      )}
    </section>
  )
}

function Chapter({ c }: { c: NcertChapter }) {
  const p = useProgress()
  return (
    <li className="card break-inside-avoid p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm text-muted">{c.subject === c.book ? c.subject : `${c.subject} · ${c.book}`}</p>
          <h3 className="text-lg font-bold">Chapter {c.chapter}: {c.title}</h3>
        </div>
        {c.main && <span className="chip bg-leaf-100 text-leaf-700">Best match</span>}
      </div>
      <p className="mt-1">{c.covers}</p>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Lessons to use">
        {c.lessons.map((id) => {
          const { m, l } = LESSONS.get(id)!
          const open = p.isModuleUnlocked(m) && p.lessonsFor(m).some((x) => x.id === id)
          const look = 'inline-block rounded-xl border px-3 py-1.5 text-sm font-bold'
          return (
            <li key={id}>
              {open ? (
                <Link to={`/module/${m.id}/lesson/${id}`} className={`${look} border-leaf-200 bg-leaf-50 hover:border-leaf-500`}>{id} {l.title}</Link>
              ) : (
                <span className={`${look} border-black/10 text-muted`} title="You will reach this lesson later in the course">{id} {l.title} <span aria-hidden className="print:hidden">🔒</span><span className="sr-only">(not open yet)</span></span>
              )}
            </li>
          )
        })}
      </ul>
    </li>
  )
}
