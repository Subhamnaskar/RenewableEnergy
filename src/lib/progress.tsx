import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { MODULES } from '../data/course'
import { PASS_MARK, hasQuiz } from '../data/quizzes'
import type { Lesson, Level, Module } from '../data/types'

/**
 * Learner progress, saved in the browser for now.
 * Phase 3 swaps this storage for Firebase without changing the hook's shape.
 */
interface ProgressState {
  name: string
  level: Level | null
  completed: string[]
  quizBest: Record<number, number>
  /** Teacher/demo switch that unlocks every module. */
  previewAll: boolean
}

const KEY = 'yee-progress-v1'
const EMPTY: ProgressState = { name: '', level: null, completed: [], quizBest: {}, previewAll: false }

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY
  } catch {
    return EMPTY
  }
}

interface ProgressApi extends ProgressState {
  setProfile: (name: string, level: Level) => void
  setPreviewAll: (on: boolean) => void
  markLesson: (id: string) => void
  isLessonDone: (id: string) => boolean
  recordQuiz: (moduleId: number, score: number) => void
  lessonsFor: (m: Module) => Lesson[]
  moduleProgress: (m: Module) => number
  isModuleComplete: (m: Module) => boolean
  isModuleUnlocked: (m: Module) => boolean
  reset: () => void
}

const Ctx = createContext<ProgressApi | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage unavailable: progress lasts for this visit only */
    }
  }, [state])

  const lessonsFor = useCallback(
    (m: Module) => m.lessons.filter((l) => !l.levels || !state.level || l.levels.includes(state.level)),
    [state.level],
  )

  const isModuleComplete = useCallback(
    (m: Module) => {
      if (!m.ready) return false
      const lessonsDone = lessonsFor(m).every((l) => l.bonus || state.completed.includes(l.id))
      const quizPassed = !hasQuiz(m.id) || (state.quizBest[m.id] ?? 0) >= PASS_MARK
      return lessonsDone && quizPassed
    },
    [lessonsFor, state.completed, state.quizBest],
  )

  const api = useMemo<ProgressApi>(() => {
    const isModuleUnlocked = (m: Module) => {
      if (state.previewAll || m.id === 1) return true
      const prev = MODULES.find((x) => x.id === m.id - 1)
      return prev ? isModuleComplete(prev) : true
    }
    return {
      ...state,
      setProfile: (name, level) => setState((s) => ({ ...s, name, level })),
      setPreviewAll: (on) => setState((s) => ({ ...s, previewAll: on })),
      markLesson: (id) =>
        setState((s) => (s.completed.includes(id) ? s : { ...s, completed: [...s.completed, id] })),
      isLessonDone: (id) => state.completed.includes(id),
      recordQuiz: (moduleId, score) =>
        setState((s) => ({
          ...s,
          quizBest: { ...s.quizBest, [moduleId]: Math.max(score, s.quizBest[moduleId] ?? 0) },
        })),
      lessonsFor,
      moduleProgress: (m) => {
        const ls = lessonsFor(m).filter((l) => !l.bonus)
        const steps = ls.length + (hasQuiz(m.id) ? 1 : 0)
        if (!steps) return 0
        const done =
          ls.filter((l) => state.completed.includes(l.id)).length +
          (hasQuiz(m.id) && (state.quizBest[m.id] ?? 0) >= PASS_MARK ? 1 : 0)
        return done / steps
      },
      isModuleComplete,
      isModuleUnlocked,
      reset: () => setState(EMPTY),
    }
  }, [state, lessonsFor, isModuleComplete])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useProgress() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useProgress must be used inside ProgressProvider')
  return v
}
