import { Link, Navigate, useParams } from 'react-router-dom'
import { getModule } from '../data/course'
import { hasQuiz, QUIZ_LENGTH } from '../data/quizzes'
import { pick } from '../data/types'
import { useProgress } from '../lib/progress'
import NcertCard from '../components/NcertCard'
import FunFact from '../components/FunFact'
import ProgressRing from '../components/ProgressRing'
import SolarSizer from '../interactives/SolarSizer'

export default function ModulePage() {
  const { moduleId } = useParams()
  const m = getModule(Number(moduleId))
  const p = useProgress()
  if (!m || !p.isModuleUnlocked(m)) return <Navigate to="/course" replace />

  const level = p.level!
  const lessons = p.lessonsFor(m)
  const outcomes = pick(m.outcomes, level) ?? []
  const best = p.quizBest[m.id]
  const lessonsDone = lessons.every((l) => l.bonus || p.isLessonDone(l.id))

  return (
    <div>
      <section style={{ background: `linear-gradient(180deg, ${m.color}26, transparent)` }}>
        <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8 lg:py-10">
          <Link to="/course" className="text-sm font-bold text-leaf-700 hover:underline">← All modules</Link>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <img src={`/ui/m${m.id}.webp`} alt="" className="h-24 w-36 rounded-2xl border-[1.5px] object-cover sm:h-32 sm:w-52" style={{ borderColor: m.color, boxShadow: `0 0 20px -4px ${m.color}` }} />
            <div className="flex-1">
              <div className="font-semibold text-muted">Module {m.id}</div>
              <h1 className="text-3xl font-extrabold sm:text-4xl">{m.title}</h1>
            </div>
            {m.ready && <ProgressRing value={p.moduleProgress(m)} size={64} color={m.color} />}
          </div>
          <p className="mt-3 max-w-2xl text-lg">{m.summary}</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-6 px-4 pb-12 lg:px-8 xl:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          {!m.ready && (
            <div className="card border-sun-300 bg-sun-100/60 p-4 text-sm">
              <strong>This module is still being written.</strong> The lesson list below follows the course plan. Interactive lessons arrive in a later build.
            </div>
          )}

          <section>
            <h2 className="text-2xl font-bold">Lessons</h2>
            <ol className="mt-3 space-y-2">
              {lessons.map((l) => {
                const done = p.isLessonDone(l.id)
                const row = (
                  <>
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-display font-bold ${
                        done ? 'bg-leaf-500 text-white' : 'bg-black/5'
                      }`}
                    >
                      {done ? '✓' : l.id}
                    </span>
                    <div className="flex-1">
                      <div className="font-bold leading-tight">{l.title}</div>
                      <div className="text-sm text-muted">
                        {l.format} · {l.minutes} min{l.bonus && ' · ⭐ Bonus'}
                      </div>
                    </div>
                    {m.ready && <span className="text-leaf-700 font-bold">{done ? 'Review' : 'Start'}</span>}
                  </>
                )
                return (
                  <li key={l.id}>
                    {m.ready ? (
                      <Link
                        to={`/module/${m.id}/lesson/${l.id}`}
                        className="card flex items-center gap-3 p-3 transition hover:border-leaf-200 hover:bg-leaf-50"
                      >
                        {row}
                      </Link>
                    ) : (
                      <div className="card flex items-center gap-3 p-3 opacity-70">{row}</div>
                    )}
                  </li>
                )
              })}
            </ol>
          </section>

          {m.ready && hasQuiz(m.id) && (
            <section className="card p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-3xl">📝</span>
                <div className="flex-1">
                  <h2 className="text-xl font-bold">Quick quiz</h2>
                  <p className="text-sm text-muted">{m.quizInfo}</p>
                </div>
                {best !== undefined && (
                  <span className={`chip ${best >= p.passMark ? 'bg-leaf-100 text-leaf-700' : 'bg-sun-100'}`}>
                    Best: {Math.round(best * QUIZ_LENGTH)}/{QUIZ_LENGTH}
                  </span>
                )}
              </div>
              <Link to={`/module/${m.id}/quiz`} className="btn-sun mt-4">
                {best === undefined ? 'Take the quiz' : 'Try again'}
              </Link>
              {!lessonsDone && <span className="ml-3 text-sm text-muted">Tip: finish the lessons first!</span>}
            </section>
          )}

          {m.id === 2 && level === 'senior' && <SolarSizer />}
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="text-lg font-bold">What you will learn</h2>
            <ul className="mt-2 space-y-2 text-sm">
              {outcomes.map((o) => (
                <li key={o} className="flex gap-2"><span>🎯</span>{o}</li>
              ))}
            </ul>
          </div>
          <NcertCard moduleId={m.id} level={level} />
          {m.funFact && <FunFact text={m.funFact} />}
        </aside>
      </div>
    </div>
  )
}
