import { Link, Navigate } from 'react-router-dom'
import { MODULES } from '../data/course'
import { hasQuiz } from '../data/quizzes'
import { LEVELS } from '../data/types'
import { useAccount } from '../lib/account'
import { useAssessment } from '../lib/assessment'
import { rubricScore } from '../lib/capstone'
import { useProgress } from '../lib/progress'
import type { NextStep } from '../lib/progressData'

/** The one thing to do next, in words. */
function describe(next: NextStep, examTaken: boolean) {
  if (next.kind === 'lesson') return { image: `/ui/m${next.module.id}.webp`, emoji: next.module.emoji, over: `Module ${next.module.id}: ${next.module.title}`, title: next.lesson.title, detail: `${next.lesson.format}, about ${next.lesson.minutes} minutes`, to: `/module/${next.module.id}/lesson/${next.lesson.id}`, action: 'Continue' }
  if (next.kind === 'quiz') return { image: `/ui/m${next.module.id}.webp`, emoji: '📝', over: `Module ${next.module.id}: ${next.module.title}`, title: 'Take the module quiz', detail: '5 questions with hints. Pass it to unlock the next module.', to: `/module/${next.module.id}/quiz`, action: 'Start quiz' }
  if (next.kind === 'waiting') return { emoji: '⏳', over: 'You have finished everything that is open', title: 'More lessons open later', detail: 'Look back at any lesson while you wait.', to: '/course', action: 'See my course' }
  if (!examTaken) return { emoji: '🏁', over: 'All modules complete', title: 'Take the final exam', detail: '40 questions from the whole course.', to: '/final-exam', action: 'Go to the exam' }
  return { emoji: '🎓', over: 'You have finished the course', title: 'See your scores', detail: 'Check your marks and your certificate.', to: '/certificate', action: 'See scores' }
}

export default function Home() {
  return useAccount().user?.role !== 'student' ? <Navigate to="/" replace /> : <Dashboard />
}

function Dashboard() {
  const p = useProgress()
  const { user, capstone } = useAccount()
  const a = useAssessment()
  const level = LEVELS.find((l) => l.id === p.level)
  const next = describe(p.nextStep(), a.finalTaken)
  const lessons = MODULES.flatMap((m) => p.lessonsFor(m)).filter((l) => !l.bonus)
  const lessonsDone = lessons.filter((l) => p.isLessonDone(l.id)).length
  const quizzes = MODULES.filter((m) => hasQuiz(m.id))
  const quizzesPassed = quizzes.filter((m) => (p.quizBest[m.id] ?? 0) >= p.passMark).length
  const open = (id: number) => p.isModuleUnlocked(MODULES[id - 1])

  const project = capstone?.grade
    ? { text: `Your teacher gave you ${Math.round(rubricScore(capstone.grade) * 100)}%.`, action: 'Read the feedback', to: '/module/8/lesson/8.4' }
    : capstone?.submittedAt
      ? { text: 'Handed in. Your teacher has not marked it yet.', action: 'Look at my report', to: '/module/8/lesson/8.4' }
      : { text: 'Plan a real clean-energy project and hand it in to your teacher.', action: capstone ? 'Keep working on it' : 'Start my project', to: '/module/8/lesson/8.1' }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 lg:px-8 lg:py-10">
      <header>
        <h1 className="text-3xl font-extrabold sm:text-4xl">Hi {user?.name}!</h1>
        <p className="mt-1 text-muted">{user?.className} · {level?.name} level</p>
      </header>

      <section aria-label="Continue learning" className="rounded-2xl border border-leaf-200 bg-leaf-50 p-5 sm:flex sm:items-center sm:gap-6 sm:p-7">
        {next.image ? <img src={next.image} alt="" className="h-36 w-full rounded-xl object-cover sm:h-28 sm:w-44" /> : <div className="text-6xl" aria-hidden>{next.emoji}</div>}
        <div className="mt-3 flex-1 sm:mt-0">
          <p className="font-semibold text-leaf-700">{next.over}</p>
          <h2 className="mt-0.5 text-2xl font-extrabold sm:text-3xl">{next.title}</h2>
          <p className="mt-1 text-muted">{next.detail}</p>
        </div>
        <Link to={next.to} className="btn-primary mt-5 w-full px-7 py-3 text-lg sm:mt-0 sm:w-auto">{next.action}</Link>
      </section>

      <dl className="card grid grid-cols-3 divide-x divide-black/10 py-4 text-center">
        <Stat value={`${lessonsDone}/${lessons.length}`} label="Lessons done" />
        <Stat value={`${quizzesPassed}/${quizzes.length}`} label="Quizzes passed" />
        <Stat value={`${Math.round(a.total * 100)}%`} label="Course score" />
      </dl>

      <section>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-xl font-bold">My badges</h2>
          <Link to="/course" className="font-bold text-leaf-700 hover:underline">See all modules</Link>
        </div>
        <ul className="mt-3 grid grid-cols-4 gap-3 lg:grid-cols-8">
          {MODULES.map((m) => {
            const done = p.isModuleComplete(m)
            const badge = (
              <>
                <span className={`relative grid h-16 w-16 place-items-center rounded-full text-3xl ${done ? 'bg-sun-100 ring-2 ring-sun-400' : 'bg-black/5'}`}>
                  <span className={done ? '' : 'opacity-40 grayscale'} aria-hidden>{m.emoji}</span>
                </span>
                <span className="text-xs leading-tight text-muted">{m.title}</span>
                <span className="sr-only">{done ? 'Badge earned' : open(m.id) ? 'In progress' : 'Locked'}</span>
              </>
            )
            const box = 'flex flex-col items-center gap-2 text-center'
            return <li key={m.id}>{open(m.id) ? <Link to={`/module/${m.id}`} className={`${box} hover:[&>span:nth-child(2)]:text-ink`}>{badge}</Link> : <div className={box}>{badge}</div>}</li>
          })}
        </ul>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="card p-5">
          <h2 className="text-xl font-bold">🏆 My project</h2>
          <p className="mt-1 text-muted">{open(8) ? project.text : `${p.lockReason(MODULES[7])}.`}</p>
          {open(8) && <Link to={project.to} className="btn-ghost mt-4">{project.action}</Link>}
        </section>
        <section className="card p-5">
          <h2 className="text-xl font-bold">💬 Class forum</h2>
          <p className="mt-1 text-muted">{open(7) ? 'Debate rooftop solar with your classmates.' : `${p.lockReason(MODULES[6])}.`}</p>
          {open(7) && <Link to="/module/7/lesson/7.5" className="btn-ghost mt-4">Open the forum</Link>}
        </section>
      </div>
    </div>
  )
}

const Stat = ({ value, label }: { value: string; label: string }) => (
  <div className="flex flex-col-reverse px-2">
    <dt className="text-sm text-muted">{label}</dt>
    <dd className="font-display text-2xl font-extrabold sm:text-3xl">{value}</dd>
  </div>
)
