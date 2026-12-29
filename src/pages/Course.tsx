import { Link } from 'react-router-dom'
import { COURSE, MODULES } from '../data/course'
import LevelPicker from '../components/LevelPicker'
import { useAccount } from '../lib/account'
import { useProgress } from '../lib/progress'
import ProgressRing from '../components/ProgressRing'
import { PASS } from '../lib/assessment'

export default function Course() {
  const p = useProgress()
  const teacher = useAccount().user?.role === 'teacher'

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
      <h1 className="text-3xl font-extrabold sm:text-4xl">{teacher ? 'All modules' : 'My course'}</h1>
      <p className="mt-1 text-muted">{teacher ? 'Look through any lesson. Change the level to see how it reads for younger or older students.' : 'Finish the lessons and quiz in one module to open the next.'}</p>
      {teacher && <div className="mt-4 max-w-2xl"><LevelPicker value={p.level} onChange={(l) => p.setProfile(p.name, l)} /></div>}
      <ol className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {MODULES.map((m) => {
          const unlocked = p.isModuleUnlocked(m)
          const done = p.isModuleComplete(m)
          const prog = p.moduleProgress(m)
          const body = (
            <>
              <div className="h-1.5 rounded-t-2xl" style={{ background: m.color }} />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-4xl">{unlocked ? m.emoji : '🔒'}</span>
                  {done ? <span className="chip bg-leaf-100 text-leaf-700">Complete ⭐</span> : unlocked && m.ready && <ProgressRing value={prog} color={m.color} />}
                </div>
                <div className="mt-3 text-sm font-semibold text-muted">Module {m.id}</div>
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

      {!teacher && (
        <p className="mt-6 text-muted">
          After module 8: the <Link to="/final-exam" className="font-bold text-leaf-700 hover:underline">final exam</Link>, then your <Link to="/certificate" className="font-bold text-leaf-700 hover:underline">certificate</Link>. You need a course score of {Math.round(PASS * 100)}%.
        </p>
      )}
      <p className="mt-4 rounded-xl bg-sun-100 p-4"><strong>Stay safe:</strong> {COURSE.safety}</p>
    </div>
  )
}
