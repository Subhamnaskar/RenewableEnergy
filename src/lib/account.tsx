import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, ApiError, flushAll } from './api'
import { capstoneUnsaved, forgetCapstone, loadCapstone, openCapstone, saveCapstone, type CapstoneRecord } from './capstone'
import { loadProgress, mergeProgress, progressKey, storeProgress, type SavedProgress } from './progressData'

export interface AccountUser {
  id: number
  /** The admin runs the control panel. Teachers can't open it. */
  role: 'teacher' | 'student' | 'admin'
  name: string
  className?: string
}
interface Session {
  user: AccountUser | null
  progress?: SavedProgress | null
  capstone?: CapstoneRecord | null
  /** Sent once, when a teacher or admin account is created. */
  recoveryCode?: string
  adminLeft?: boolean
}

interface AccountApi {
  user: AccountUser | null
  /** What the server had when this session opened; null while offline. */
  serverProgress: SavedProgress | null
  capstone: CapstoneRecord | null
  setCapstone: (c: CapstoneRecord | null) => void
  notice: string
  /** A new teacher's or admin's recovery code, until they say they have saved it. */
  recoveryCode: string
  recoverySaved: () => void
  /** The admin was just signed out, so send them to their own sign-in page. */
  adminLeft: boolean
  /** Sign in, join or sign up. `carry` copies this device's guest work into a new student account. */
  enter: (path: string, body: unknown, carry?: boolean) => Promise<void>
  /** Resolves to false if the person chose to stay signed in. */
  leave: () => Promise<boolean>
  /** The server no longer accepts this session. Work on this device is kept for the next sign-in. */
  expired: () => void
}

/** Remembers who is signed in, so the app opens offline and guests never call the server. */
const HINT = 'yee-account'
const readHint = (): AccountUser | null => {
  try {
    return JSON.parse(localStorage.getItem(HINT) ?? 'null')
  } catch {
    return null
  }
}

const Ctx = createContext<AccountApi | null>(null)

export function AccountProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => (readHint() ? null : { user: null }))
  const [notice, setNotice] = useState('')

  const open = useCallback((s: Session) => {
    const adminLeft = !s.user && readHint()?.role === 'admin'
    if (s.user) localStorage.setItem(HINT, JSON.stringify(s.user))
    else localStorage.removeItem(HINT)
    openCapstone(s.user?.role === 'student' ? s.user.id : null, s.capstone)
    setSession({ ...s, adminLeft })
  }, [])

  const expired = useCallback(() => {
    open({ user: null })
    setNotice('You have been signed out. Sign in again to keep saving your work online.')
  }, [open])

  useEffect(() => {
    const hint = readHint()
    if (!hint) return
    let live = true
    api<Session>('GET', 'me')
      .then((s) => live && (s.user ? open(s) : expired()))
      .catch((e) => {
        if (!live) return
        if (e instanceof ApiError && e.status === 401) expired()
        else open({ user: hint }) // offline: carry on with the copy on this device
      })
    return () => {
      live = false
    }
  }, [open, expired])

  const value = useMemo<AccountApi>(
    () => ({
      user: session?.user ?? null,
      serverProgress: session?.progress ?? null,
      capstone: session?.capstone ?? null,
      setCapstone: (capstone) => setSession((s) => s && { ...s, capstone }),
      notice,
      recoveryCode: session?.recoveryCode ?? '',
      recoverySaved: () => setSession((s) => s && { ...s, recoveryCode: undefined }),
      adminLeft: !!session?.adminLeft,
      expired,
      enter: async (path, body, carry = false) => {
        const guestProgress = loadProgress(null)
        const guestCapstone = loadCapstone()
        const s = await api<Session>('POST', path, body)
        if (carry && s.user && s.progress) {
          storeProgress(s.user.id, mergeProgress(guestProgress, s.progress))
          // It belongs to this student now: don't offer it to the next one.
          forgetCapstone()
          localStorage.removeItem(progressKey(null))
        }
        setNotice('')
        open(s)
        if (carry && s.user && guestCapstone.option) saveCapstone(guestCapstone)
      },
      leave: async () => {
        const saved = await flushAll()
        if (!saved && !confirm('Some work has not been saved online yet. If you sign out now, it will be lost. Sign out anyway?')) return false
        await api('POST', 'logout')
        if (session?.user?.role === 'student') {
          // Shared computers: leave nothing behind for the next person.
          forgetCapstone()
          localStorage.removeItem(progressKey(session.user.id))
        }
        setNotice('')
        open({ user: null })
        return true
      },
    }),
    [session, notice, open, expired],
  )

  // Finish saving when the connection returns or the page is hidden.
  useEffect(() => {
    if (session?.user?.role !== 'student') return
    const save = () => void flushAll()
    // Browsers report "online" slightly before requests work, so try again shortly after.
    let retry = 0
    const reconnect = async (waits = [500, 1500, 5000]) => {
      window.clearTimeout(retry)
      if (!(await flushAll()) && waits.length) retry = window.setTimeout(() => void reconnect(waits.slice(1)), waits[0])
    }
    const online = () => void reconnect()
    const hide = () => document.visibilityState === 'hidden' && save()
    const warn = (e: BeforeUnloadEvent) => capstoneUnsaved() && navigator.onLine && e.preventDefault()
    window.addEventListener('online', online)
    window.addEventListener('beforeunload', warn)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.clearTimeout(retry)
      window.removeEventListener('online', online)
      window.removeEventListener('beforeunload', warn)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [session?.user])

  if (!session) return <div className="grid min-h-screen place-items-center font-bold text-muted">Opening your account…</div>
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAccount() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAccount must be used inside AccountProvider')
  return v
}
