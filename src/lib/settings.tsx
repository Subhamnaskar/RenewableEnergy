import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from './api'

/** What an admin controls for the whole website. Keep in step with functions/api. */
export interface Settings {
  closed: boolean
  closedMessage: string
  announcement: string
  audience: 'all' | 'students' | 'teachers'
  teacherSignup: boolean
  studentJoin: boolean
  forum: boolean
  finalExam: boolean
  /** The AI study helper on lesson pages. Off until the admin turns it on. */
  ai: boolean
  /** Percent needed in quizzes and for the certificate. */
  passMark: number
  /** Modules that don't follow the normal order. */
  modules: Record<string, 'open' | 'paused'>
  /** Lessons hidden from students. */
  hiddenLessons: string[]
}
export const DEFAULTS: Settings = {
  closed: false, closedMessage: '', announcement: '', audience: 'all', teacherSignup: true, studentJoin: true, forum: true, finalExam: true, ai: false, passMark: 70, modules: {}, hiddenLessons: [],
}

/** The last settings seen, so the app follows them offline too. */
const KEY = 'yee-settings'
const cached = (): Settings => {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return DEFAULTS
  }
}

const Ctx = createContext<{ settings: Settings; setSettings: (s: Settings) => void } | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, set] = useState(cached)
  const setSettings = useCallback((next: Settings) => {
    set((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next))
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* storage unavailable: settings last for this visit only */
    }
  }, [])

  // Check when the app opens, when someone comes back to it, and every few minutes.
  useEffect(() => {
    const load = () => document.visibilityState === 'visible' && api<{ settings: Settings }>('GET', 'settings').then((r) => setSettings({ ...DEFAULTS, ...r.settings }), () => {})
    void load()
    const timer = window.setInterval(load, 180_000)
    document.addEventListener('visibilitychange', load)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', load)
    }
  }, [setSettings])

  const value = useMemo(() => ({ settings, setSettings }), [settings, setSettings])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSettings() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSettings must be used inside SettingsProvider')
  return v
}
