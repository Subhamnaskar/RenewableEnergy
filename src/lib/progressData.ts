import { MODULES } from '../data/course'
import { PASS_MARK, hasQuiz } from '../data/quizzes'
import type { Lesson, Level, Module } from '../data/types'

/** Progress as it is stored: the part that is saved online for signed-in students. */
export interface SavedProgress {
  level: Level | null
  completed: string[]
  quizBest: Record<number, number>
}

export interface ProgressState extends SavedProgress {
  name: string
  /** Teacher/demo switch that unlocks every module. */
  previewAll: boolean
}

const KEY = 'yee-progress-v1'
export const EMPTY: ProgressState = { name: '', level: null, completed: [], quizBest: {}, previewAll: false }

/** Each student has their own copy on the device; guests use the plain key. */
export const progressKey = (userId: number | null) => (userId ? `${KEY}:u${userId}` : KEY)

export function loadProgress(userId: number | null): ProgressState {
  try {
    const raw = localStorage.getItem(progressKey(userId))
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY
  } catch {
    return EMPTY
  }
}

export function storeProgress(userId: number | null, state: SavedProgress) {
  try {
    localStorage.setItem(progressKey(userId), JSON.stringify(state))
  } catch {
    /* storage unavailable: progress lasts for this visit only */
  }
}

/** Keep every finished lesson and the best quiz scores from both copies. The second copy's level wins. */
export function mergeProgress<T extends SavedProgress>(a: T, b: SavedProgress): T {
  const quizBest = { ...a.quizBest }
  for (const [k, v] of Object.entries(b.quizBest)) quizBest[Number(k)] = Math.max(v, quizBest[Number(k)] ?? 0)
  return { ...a, level: b.level ?? a.level, completed: [...new Set([...a.completed, ...b.completed])], quizBest }
}

/** The same progress always gives the same text, whatever order lessons were finished in. */
export const fingerprint = (p: SavedProgress) =>
  JSON.stringify([p.level, [...p.completed].sort(), Object.entries(p.quizBest).sort(([a], [b]) => a.localeCompare(b))])

export type NextStep = { kind: 'lesson'; module: Module; lesson: Lesson } | { kind: 'quiz'; module: Module } | { kind: 'finished' }

/** Everything the app works out from saved progress. Also used for each student on the teacher's page. */
export function readProgress(state: SavedProgress & { previewAll?: boolean }) {
  const isLessonDone = (id: string) => state.completed.includes(id)
  const lessonsFor = (m: Module): Lesson[] => m.lessons.filter((l) => !l.levels || !state.level || l.levels.includes(state.level))
  const quizPassed = (m: Module) => (state.quizBest[m.id] ?? 0) >= PASS_MARK
  const isModuleComplete = (m: Module) =>
    m.ready && lessonsFor(m).every((l) => l.bonus || isLessonDone(l.id)) && (!hasQuiz(m.id) || quizPassed(m))
  const isModuleUnlocked = (m: Module) => {
    if (state.previewAll || m.id === 1) return true
    const prev = MODULES.find((x) => x.id === m.id - 1)
    return prev ? isModuleComplete(prev) : true
  }
  const moduleProgress = (m: Module) => {
    const ls = lessonsFor(m).filter((l) => !l.bonus)
    const steps = ls.length + (hasQuiz(m.id) ? 1 : 0)
    if (!steps) return 0
    return (ls.filter((l) => isLessonDone(l.id)).length + (hasQuiz(m.id) && quizPassed(m) ? 1 : 0)) / steps
  }
  /** The next unfinished lesson or quiz, in course order. */
  const nextStep = (): NextStep => {
    for (const module of MODULES) {
      if (isModuleComplete(module)) continue
      const lesson = lessonsFor(module).find((l) => !l.bonus && !isLessonDone(l.id))
      return lesson ? { kind: 'lesson', module, lesson } : { kind: 'quiz', module }
    }
    return { kind: 'finished' }
  }
  return { nextStep, quizBest: state.quizBest, isLessonDone, lessonsFor, isModuleComplete, isModuleUnlocked, moduleProgress }
}
export type ProgressReader = ReturnType<typeof readProgress>
