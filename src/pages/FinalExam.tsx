import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MODULES } from '../data/course'
import { drawFinal, FINAL_EXAM_ID } from '../data/quizzes'
import { useProgress } from '../lib/progress'
import { useSettings } from '../lib/settings'
import { QuestionBody } from './QuizPage'

export default function FinalExam() {
  const p = useProgress()
  const { settings } = useSettings()
  const [started, setStarted] = useState(false)
  const [round, setRound] = useState(0)
  const questions = useMemo(() => drawFinal(p.level!), [p.level, round])
  const [i, setI] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  const modulesDone = MODULES.filter((m) => p.isModuleComplete(m)).length
  const ready = modulesDone === MODULES.length || p.previewAll
  const best = p.quizBest[FINAL_EXAM_ID]

  const answer = (correct: boolean) => {
    const next = [...results, correct]
    setResults(next)
    if (next.length === questions.length) p.recordQuiz(FINAL_EXAM_ID, next.filter(Boolean).length / questions.length)
    else setI(i + 1)
  }

  const restart = () => {
    setRound((r) => r + 1)
    setI(0)
    setResults([])
    setStarted(true)
  }

  if (!started) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 text-center">
        <div className="text-7xl">📝</div>
        <h1 className="mt-3 text-4xl font-extrabold">Final exam</h1>
        <p className="mt-2 text-lg">{questions.length} questions from all the modules. No hints this time. Do your best!</p>
        {best !== undefined && <p className="mt-2 font-bold">Your best so far: {Math.round(best * 100)}%</p>}
        {!settings.finalExam && !p.previewAll ? (
          <p className="mt-6 rounded-xl bg-sun-100 p-4 font-bold">The final exam is closed right now. Your teacher will tell you when it opens.</p>
        ) : ready ? (
          <button className="btn-primary mt-6 text-lg" onClick={() => setStarted(true)}>Start the exam</button>
        ) : (
          <p className="mt-6 rounded-xl bg-sun-100 p-4 font-bold">Finish all 8 modules first ({modulesDone}/8 done).</p>
        )}
        <div className="mt-4"><Link to="/certificate" className="font-bold text-leaf-700 hover:underline">See my scores and certificate →</Link></div>
      </div>
    )
  }

  if (results.length === questions.length) {
    const correct = results.filter(Boolean).length
    const byModule = MODULES.filter((m) => questions.some((q) => q.moduleId === m.id)).map((m) => {
      const idx = questions.map((q, k) => (q.moduleId === m.id ? k : -1)).filter((k) => k >= 0)
      return { m, right: idx.filter((k) => results[k]).length, total: idx.length }
    })
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="text-center">
          <div className="pop text-7xl">{correct / questions.length >= p.passMark ? '🏆' : '🌱'}</div>
          <h1 className="mt-3 text-4xl font-extrabold">{correct} / {questions.length}</h1>
          <p className="text-lg">{Math.round((correct / questions.length) * 100)}% on the final exam</p>
        </div>
        <div className="card mt-6 p-5">
          <h2 className="text-xl font-bold">By module</h2>
          <div className="mt-3 space-y-2">
            {byModule.map(({ m, right, total }) => (
              <div key={m.id} className="grid grid-cols-[1fr_120px_48px] items-center gap-2 text-sm">
                <span className="font-bold">{m.emoji} {m.title}</span>
                <div className="h-3 rounded-full bg-black/10"><div className="h-full rounded-full" style={{ width: `${(right / total) * 100}%`, background: m.color }} /></div>
                <span className="text-right font-bold">{right}/{total}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">Review any module with a low score, then try again. Questions change each time.</p>
        </div>
        <div className="mt-6 flex justify-center gap-3">
          <button className="btn-ghost" onClick={restart}>Try again</button>
          <Link to="/certificate" className="btn-primary">See my certificate</Link>
        </div>
      </div>
    )
  }

  const q = questions[i]
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex items-center justify-between text-sm font-bold">
        <span>📝 Final exam</span>
        <span className="text-muted">Question {i + 1} of {questions.length}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/5">
        <div className="h-full rounded-full bg-leaf-500 transition-all" style={{ width: `${(i / questions.length) * 100}%` }} />
      </div>
      <div className="card mt-6 p-6" key={`${round}-${i}`}>
        <div className="text-xs font-bold text-muted">{MODULES.find((m) => m.id === q.moduleId)?.title}</div>
        {'emoji' in q && q.emoji && <div className="text-5xl">{q.emoji}</div>}
        <h2 className="mt-2 text-2xl font-bold">{q.prompt}</h2>
        <div className="mt-5">
          <QuestionBody q={q} status="answering" onAnswer={answer} />
        </div>
      </div>
    </div>
  )
}
