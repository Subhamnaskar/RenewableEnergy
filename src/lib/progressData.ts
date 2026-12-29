import { MODULES } from '../data/course'
import { hasQuiz } from '../data/quizzes'
import type { Lesson, Level, Module } from '../data/types'
import type { Settings } from './settings'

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

export type NextStep = { kind: 'lesson'; module: Module; lesson: Lesson } | { kind: 'quiz'; module: Module } | { kind: 'waiting' } | { kind: 'finished' }

/** Everything the app works out from saved progress and the admin's course settings. Also used for each student on the teacher's page. */
export function readProgress(state: SavedProgress & { previewAll?: boolean }, rules: Settings) {
  const passMark = rules.passMark / 100
  const hidden = (l: Lesson) => !state.previewAll && rules.hiddenLessons.includes(l.id)
  const isModulePaused = (m: Module) => !state.previewAll && rules.modules[m.id] === 'paused'
  const isLessonDone = (id: string) => state.completed.includes(id)
  const lessonsFor = (m: Module): Lesson[] => m.lessons.filter((l) => !hidden(l) && (!l.levels || !state.level || l.levels.includes(state.level)))
  const quizPassed = (m: Module) => (state.quizBest[m.id] ?? 0) >= passMark
  const isModuleComplete = (m: Module) =>
    m.ready && lessonsFor(m).every((l) => l.bonus || isLessonDone(l.id)) && (!hasQuiz(m.id) || quizPassed(m))
  /** The module to finish before this one opens. Paused modules are skipped, so nobody gets stuck. */
  const moduleBefore = (m: Module) => MODULES.filter((x) => x.id < m.id && !isModulePaused(x)).at(-1)
  const isModuleUnlocked = (m: Module) => {
    if (state.previewAll) return true
    if (isModulePaused(m)) return false
    if (rules.modules[m.id] === 'open') return true
    const before = moduleBefore(m)
    return !before || isModuleComplete(before)
  }
  /** Why a module is locked, in words. */
  const lockReason = (m: Module) => (isModulePaused(m) ? 'Opens Later' : `Finish Module ${moduleBefore(m)?.id} to Unlock`)
  const moduleProgress = (m: Module) => {
    const ls = lessonsFor(m).filter((l) => !l.bonus)
    const steps = ls.length + (hasQuiz(m.id) ? 1 : 0)
    if (!steps) return 0
    return (ls.filter((l) => isLessonDone(l.id)).length + (hasQuiz(m.id) && quizPassed(m) ? 1 : 0)) / steps
  }
  /** The next unfinished lesson or quiz, in course order. */
  const nextStep = (): NextStep => {
    for (const module of MODULES) {
      if (isModuleComplete(module) || isModulePaused(module)) continue
      const lesson = lessonsFor(module).find((l) => !l.bonus && !isLessonDone(l.id))
      return lesson ? { kind: 'lesson', module, lesson } : { kind: 'quiz', module }
    }
    return { kind: MODULES.every(isModuleComplete) ? 'finished' : 'waiting' }
  }
  return { nextStep, quizBest: state.quizBest, isLessonDone, lessonsFor, isModuleComplete, isModuleUnlocked, lockReason, moduleProgress, passMark }
}
export type ProgressReader = ReturnType<typeof readProgress>
