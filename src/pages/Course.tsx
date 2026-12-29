import { Link } from 'react-router-dom'
import { MODULES } from '../data/course'
import { LEVELS } from '../data/types'
import { useProgress } from '../lib/progress'
import ProgressRing from '../components/ProgressRing'
import { PASS, useAssessment } from '../lib/assessment'

export default function Course() {
  const p = useProgress()
  const lv = LEVELS.find((l) => l.id === p.level)!
  const completeCount = MODULES.filter((m) => p.isModuleComplete(m)).length
  const next = MODULES.find((m) => p.isModuleUnlocked(m) && !p.isModuleComplete(m) && m.ready)
  const a = useAssessment()

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-bold text-leaf-700">
            {lv.emoji} {lv.name} · {lv.classes}
          </p>
          <h1 className="text-3xl font-extrabold sm:text-4xl">Hi{p.name ? ` ${p.name}` : ''}! Ready to explore?</h1>
        </div>
        <div className="card flex items-center gap-3 px-4 py-3">
          <ProgressRing value={completeCount / MODULES.length} size={52} />
          <div>
            <div className="font-display text-lg font-bold leading-tight">
              {completeCount} of {MODULES.length} modules
            </div>
            <div className="text-sm text-muted">complete</div>
          </div>
        </div>
      </div>

      {next && (
        <Link
          to={`/module/${next.id}`}
          className="card mt-6 flex items-center gap-4 border-leaf-200 bg-leaf-50 p-5 transition hover:-translate-y-0.5"
        >
          <span className="text-4xl">{next.emoji}</span>
          <div className="flex-1">
            <div className="text-sm font-bold text-leaf-700">Up next</div>
            <div className="font-display text-xl font-bold">
              Module {next.id}: {next.title}
            </div>
          </div>
          <span className="btn-primary">Go →</span>
        </Link>
      )}

      <h2 className="mt-10 text-2xl font-bold">Learning path</h2>
      <p className="text-muted">Modules 1–5: where clean energy comes from. Modules 6–8: saving energy, our green future and your project.</p>
      <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((m) => {
          const unlocked = p.isModuleUnlocked(m)
          const done = p.isModuleComplete(m)
          const prog = p.moduleProgress(m)
          const body = (
            <>
              <div className="h-1 rounded-t-2xl" style={{ background: m.color, boxShadow: `0 0 16px 2px ${m.color}` }} />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-4xl">{unlocked ? m.emoji : '🔒'}</span>
                  {unlocked && m.ready && <ProgressRing value={prog} color={m.color} />}
                  {done && <span className="chip bg-leaf-100 text-leaf-700">Complete ⭐</span>}
                </div>
                <div className="mt-3 text-xs font-bold uppercase tracking-wide text-muted">Module {m.id}</div>
                <h3 className="text-xl font-bold">{m.title}</h3>
                <p className="mt-1 flex-1 text-sm text-muted">{m.summary}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                  <span className="chip bg-black/5">{p.lessonsFor(m).length} lessons</span>
                  {!m.ready && <span className="chip bg-sun-100 text-ink">Being written</span>}
                  {!unlocked && <span className="chip bg-black/5">Finish module {m.id - 1} to unlock</span>}
                </div>
              </div>
            </>
          )
          return (
            <li key={m.id}>
              {unlocked ? (
                <Link to={`/module/${m.id}`} className="card flex h-full flex-col transition hover:-translate-y-0.5">
                  {body}
                </Link>
              ) : (
                <div className="card flex h-full flex-col opacity-60">{body}</div>
              )}
            </li>
          )
        })}
      </ol>

      <h2 className="mt-10 text-2xl font-bold">Finish line</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Link to="/final-exam" className="card p-5 transition hover:-translate-y-0.5">
          <div className="text-4xl">📝</div>
          <h3 className="text-xl font-bold">Final exam</h3>
          <p className="text-sm text-muted">40 questions from every module. {a.finalTaken ? `Best: ${Math.round(a.parts[3].score * 100)}%` : 'Unlocks when all modules are complete.'}</p>
        </Link>
        <Link to="/certificate" className="card p-5 transition hover:-translate-y-0.5">
          <div className="text-4xl">{a.eligible ? '🎓' : '🔒'}</div>
          <h3 className="text-xl font-bold">My certificate</h3>
          <p className="text-sm text-muted">Weighted score {Math.round(a.total * 100)}%. You need {Math.round(PASS * 100)}%.</p>
        </Link>
        <Link to="/glossary" className="card p-5 transition hover:-translate-y-0.5">
          <div className="text-4xl">📖</div>
          <h3 className="text-xl font-bold">Glossary</h3>
          <p className="text-sm text-muted">Every energy word from the course, explained simply.</p>
        </Link>
      </div>
    </div>
  )
}
