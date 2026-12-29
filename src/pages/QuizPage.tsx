import { useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getModule } from '../data/course'
import { drawQuiz, hasQuiz, PASS_MARK, shuffle } from '../data/quizzes'
import type { Question } from '../data/types'
import { useProgress } from '../lib/progress'

export type Status = 'answering' | 'wrong' | 'right'

export default function QuizPage() {
  const { moduleId } = useParams()
  const p = useProgress()
  const m = getModule(Number(moduleId))
  const [round, setRound] = useState(0)
  const questions = useMemo(() => (m && p.level ? drawQuiz(m.id, p.level) : []), [m, p.level, round])
  const [i, setI] = useState(0)
  const [firstTry, setFirstTry] = useState<boolean[]>([])
  const [status, setStatus] = useState<Status>('answering')
  const [finished, setFinished] = useState(false)

  if (!m || !hasQuiz(m.id) || !p.isModuleUnlocked(m)) return <Navigate to="/course" replace />

  const q = questions[i]

  const answer = (correct: boolean) => {
    if (status === 'right') return
    if (firstTry.length === i) setFirstTry((f) => [...f, correct])
    setStatus(correct ? 'right' : 'wrong')
  }

  const nextQ = () => {
    if (i + 1 < questions.length) {
      setI(i + 1)
      setStatus('answering')
    } else {
      const score = firstTry.filter(Boolean).length / questions.length
      p.recordQuiz(m.id, score)
      setFinished(true)
    }
  }

  const restart = () => {
    setRound((r) => r + 1)
    setI(0)
    setFirstTry([])
    setStatus('answering')
    setFinished(false)
  }

  if (finished) {
    const correct = firstTry.filter(Boolean).length
    const passed = correct / questions.length >= PASS_MARK
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <div className="pop text-7xl">{passed ? '🏆' : '🌱'}</div>
        <h1 className="mt-4 text-4xl font-extrabold">{passed ? 'Brilliant!' : 'Good try!'}</h1>
        <p className="mt-2 text-xl">
          You got <strong>{correct} of {questions.length}</strong> right on the first try.
        </p>
        <p className="mt-2 text-muted">
          {passed
            ? `Module ${m.id} quiz passed. Keep exploring!`
            : `You need ${Math.ceil(PASS_MARK * questions.length)} to pass. Have another go, the questions change each time.`}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button className="btn-ghost" onClick={restart}>Try again</button>
          <Link to={passed ? '/course' : `/module/${m.id}`} className="btn-primary">
            {passed ? 'Back to my course' : 'Review lessons'}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex items-center justify-between text-sm font-bold">
        <Link to={`/module/${m.id}`} className="text-leaf-700 hover:underline">← {m.emoji} Module {m.id} quiz</Link>
        <span className="text-muted">Question {i + 1} of {questions.length}</span>
      </div>
      <div className="mt-2 flex gap-1.5">
        {questions.map((_, k) => (
          <div
            key={k}
            className={`h-2 flex-1 rounded-full ${
              k < firstTry.length ? (firstTry[k] ? 'bg-leaf-500' : 'bg-sun-400') : k === i ? 'bg-black/25' : 'bg-black/5'
            }`}
          />
        ))}
      </div>

      <div className="card mt-6 p-6" key={`${round}-${i}`}>
        {'emoji' in q && q.emoji && <div className="text-5xl">{q.emoji}</div>}
        <h2 className="mt-2 text-2xl font-bold">{q.prompt}</h2>
        <div className="mt-5">
          <QuestionBody q={q} status={status} onAnswer={answer} />
        </div>

        {status === 'wrong' && (
          <div className="pop mt-5 rounded-xl bg-sun-100 p-4">
            <strong>Not quite. Here's a hint:</strong> {q.hint} Try again!
          </div>
        )}
        {status === 'right' && (
          <div className="pop mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-leaf-100 p-4">
            <strong className="text-leaf-700">🎉 Correct!</strong>
            <button className="btn-primary" onClick={nextQ}>
              {i + 1 < questions.length ? 'Next question →' : 'See my score'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export function QuestionBody({ q, status, onAnswer }: { q: Question; status: Status; onAnswer: (correct: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null)
  const locked = status === 'right'

  if (q.type === 'mcq' || q.type === 'tf') {
    const options = q.type === 'mcq' ? q.options : ['True 👍', 'False 👎']
    const correctIdx = q.type === 'mcq' ? q.answer : q.answer ? 0 : 1
    return (
      <div className={`grid gap-3 ${options.length === 2 ? 'grid-cols-2' : 'sm:grid-cols-2'}`}>
        {options.map((o, k) => {
          const isPicked = picked === k
          const style =
            isPicked && status === 'right'
              ? 'border-leaf-500 bg-leaf-50'
              : isPicked && status === 'wrong'
                ? 'border-sun-500 bg-sun-100'
                : 'border-black/10 hover:border-leaf-200 hover:bg-leaf-50'
          return (
            <button
              key={o}
              disabled={locked}
              onClick={() => {
                setPicked(k)
                onAnswer(k === correctIdx)
              }}
              className={`rounded-xl border-2 px-4 py-3 text-left text-lg font-bold transition ${style}`}
            >
              {o}
            </button>
          )
        })}
      </div>
    )
  }

  return <OrderQuestion items={q.items} locked={locked} onAnswer={onAnswer} />
}

function OrderQuestion({ items, locked, onAnswer }: { items: string[]; locked: boolean; onAnswer: (c: boolean) => void }) {
  const [pool] = useState(() => {
    let s = shuffle(items)
    while (items.length > 1 && s.every((x, k) => x === items[k])) s = shuffle(items)
    return s
  })
  const [chosen, setChosen] = useState<string[]>([])

  const choose = (item: string) => {
    if (locked) return
    const nextChosen = [...chosen, item]
    setChosen(nextChosen)
    if (nextChosen.length === items.length) {
      const ok = nextChosen.every((x, k) => x === items[k])
      onAnswer(ok)
      if (!ok) setTimeout(() => setChosen([]), 900)
    }
  }

  return (
    <div>
      <p className="text-sm font-bold text-muted">Tap the steps in order:</p>
      <ol className="mt-2 space-y-2">
        {items.map((_, k) => (
          <li key={k} className="flex items-center gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-leaf-100 font-bold text-leaf-700">{k + 1}</span>
            <div className={`min-h-11 flex-1 rounded-xl border-2 border-dashed px-3 py-2 font-bold ${chosen[k] ? 'border-leaf-200 bg-leaf-50' : 'border-black/10'}`}>
              {chosen[k] ?? ''}
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        {pool
          .filter((x) => !chosen.includes(x))
          .map((x) => (
            <button key={x} className="btn-ghost border border-black/10 bg-white" onClick={() => choose(x)} disabled={locked}>
              {x}
            </button>
          ))}
      </div>
      {chosen.length > 0 && !locked && (
        <button className="mt-3 text-sm font-bold text-muted underline" onClick={() => setChosen([])}>Start over</button>
      )}
    </div>
  )
}
