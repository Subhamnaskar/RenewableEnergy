import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Level } from '../data/types'
import { useAccount } from './account'
import { api, ApiError, onFlush } from './api'
import { useSettings } from './settings'
import { EMPTY, fingerprint, loadProgress, mergeProgress, readProgress, storeProgress, type ProgressReader, type ProgressState, type SavedProgress } from './progressData'

/** Learner progress. Always saved in the browser, and online too for signed-in students. */
interface ProgressApi extends ProgressState, ProgressReader {
  /** Online saving for signed-in students; 'device' for teachers. */
  saving: 'device' | 'saved' | 'waiting'
  setProfile: (name: string, level: Level) => void
  markLesson: (id: string) => void
  recordQuiz: (moduleId: number, score: number) => void
  reset: () => void
}

const Ctx = createContext<ProgressApi | null>(null)

/** Starts afresh whenever a different person signs in. */
export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAccount()
  const student = user?.role === 'student' ? user : null
  // Teachers and the admin look through every module; what they try stays on their device.
  return <Provider key={student?.id ?? user?.role ?? 'guest'} student={student} previewAll={!!user && !student}>{children}</Provider>
}

function Provider({ student, previewAll, children }: { student: { id: number; name: string } | null; previewAll: boolean; children: ReactNode }) {
  const { serverProgress, expired } = useAccount()
  const { settings } = useSettings()
  const id = student?.id ?? null
  const [state, setState] = useState<ProgressState>(() => {
    const local = { ...loadProgress(id), previewAll }
    if (!student) return previewAll ? { ...local, level: local.level ?? 'middle' } : local
    return { ...(serverProgress ? mergeProgress(local, serverProgress) : local), name: student.name }
  })
  const [synced, setSynced] = useState(() => (serverProgress ? fingerprint(serverProgress) : ''))
  const latest = useRef({ state, synced })
  latest.current = { state, synced }

  const push = useCallback(async () => {
    const { state: s, synced: done } = latest.current
    if (!id || !s.level || fingerprint(s) === done) return true
    try {
      const { progress } = await api<{ progress: SavedProgress }>('PUT', 'progress', { level: s.level, completed: s.completed, quizBest: s.quizBest }, document.visibilityState === 'hidden')
      setSynced(fingerprint(progress))
      // Another device may have finished more: bring it in, but keep a level just chosen here.
      setState((now) => {
        const merged = mergeProgress(now, { ...progress, level: now.level })
        return fingerprint(merged) === fingerprint(now) ? now : merged
      })
      return true
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) expired()
      return false
    }
  }, [id, expired])

  useEffect(() => {
    if (id || previewAll) storeProgress(id, state)
  }, [id, previewAll, state])

  const dirty = !!id && fingerprint(state) !== synced
  useEffect(() => {
    if (!dirty) return
    let timer = window.setTimeout(async function run() {
      if (!(await push())) timer = window.setTimeout(run, 20_000)
    }, 500)
    return () => window.clearTimeout(timer)
  }, [dirty, state, push])
  useEffect(() => onFlush(push), [push])

  const value = useMemo<ProgressApi>(
    () => ({
      ...state,
      ...readProgress(state, settings),
      saving: !id ? 'device' : dirty ? 'waiting' : 'saved',
      setProfile: (name, level) => setState((s) => ({ ...s, name: student?.name ?? name, level })),
      markLesson: (lesson) => setState((s) => (s.completed.includes(lesson) ? s : { ...s, completed: [...s.completed, lesson] })),
      recordQuiz: (moduleId, score) =>
        setState((s) => ({ ...s, quizBest: { ...s.quizBest, [moduleId]: Math.max(score, s.quizBest[moduleId] ?? 0) } })),
      reset: () => setState((s) => ({ ...EMPTY, level: s.level, previewAll })),
    }),
    [state, settings, id, dirty, student, previewAll],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useProgress() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useProgress must be used inside ProgressProvider')
  return v
}
