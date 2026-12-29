import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import Art, { ArtColours } from '../components/Art'
import { Brand } from '../components/Sidebar'
import { useAccount } from '../lib/account'
import { api, errorText } from '../lib/api'
import { Field } from './Login'

type Mode = 'login' | 'reset' | 'setup'
const TITLES: Record<Mode, string> = { login: 'Admin sign in', reset: 'Choose a new admin password', setup: 'Create the admin account' }
const BUTTONS: Record<Mode, string> = { login: 'Sign in', reset: 'Save password', setup: 'Create admin account' }

/** The admin's own sign-in page. Teacher and student accounts don't work here. */
export default function AdminLogin() {
  const { user, enter, notice } = useAccount()
  const from = (useLocation().state as { from?: string } | null)?.from
  const [mode, setMode] = useState<Mode>('login')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // The very first visit creates the account.
  useEffect(() => {
    if (!user) api<{ needed: boolean }>('GET', 'admin/setup').then((r) => r.needed && setMode('setup'), () => {})
  }, [user])
  if (user) return <Navigate to={user.role === 'admin' && from ? from : '/'} replace />

  const go = (m: Mode) => {
    setMode(m)
    setError('')
  }
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await enter(`admin/${mode}`, Object.fromEntries(new FormData(e.currentTarget)))
    } catch (err) {
      setError(errorText(err))
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center space-y-4 px-4 py-6">
      <ArtColours />
      <Brand wide />
      <div className="flex items-center gap-3">
        <Art name="shield" className="h-10 w-10" />
        <h1 className="text-3xl font-extrabold">{TITLES[mode]}</h1>
      </div>
      {notice && <p className="rounded-xl bg-sun-100 p-3 font-bold">{notice}</p>}
      <form key={mode} className="card space-y-4 p-6" onSubmit={submit}>
        {mode === 'setup' && <Field name="adminCode" label="Admin code" hint="The secret code that was set for this website. It is needed only now." type="password" autoComplete="off" maxLength={100} />}
        <Field name="username" label="Admin username" autoComplete="username" minLength={2} maxLength={40} />
        {mode === 'reset' && <Field name="recoveryCode" label="Recovery code" autoComplete="off" maxLength={40} />}
        <Field name="password" label={mode === 'login' ? 'Password' : 'New password'} hint={mode !== 'login' && 'At least 10 characters.'} type="password" minLength={mode === 'login' ? undefined : 10} maxLength={200} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{error}</p>}
        <button className="btn-primary w-full text-lg" disabled={busy}>{busy ? 'One moment…' : BUTTONS[mode]}</button>
      </form>
      <div className="flex flex-wrap gap-x-5 gap-y-2 font-bold text-leaf-700">
        {mode === 'login' && <button className="hover:underline" onClick={() => go('reset')}>Forgot password?</button>}
        {mode === 'reset' && <button className="hover:underline" onClick={() => go('login')}>← Back to admin sign in</button>}
        <Link to="/login" className="hover:underline">Student and teacher sign in →</Link>
      </div>
    </main>
  )
}
