import { lazy, Suspense, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import LevelPicker from '../components/LevelPicker'
import { Brand } from '../components/Sidebar'
import StoryScene from '../components/StoryScene'
import { COURSE } from '../data/course'
import type { Level } from '../data/types'
import { useAccount, type AccountUser } from '../lib/account'
import { errorText } from '../lib/api'
import { loadCapstone } from '../lib/capstone'
import { useProgress } from '../lib/progress'
import { useSettings } from '../lib/settings'

// Only computers show the 3D island, so phones never download the 3D engine here.
const EnergyIsland = lazy(() => import('../three/EnergyIsland'))
const picture = <div className="overflow-hidden rounded-2xl"><StoryScene id="renewables" playing /></div>

type Mode = 'join' | 'student' | 'teacher' | 'signup' | 'reset'

const TITLES: Record<Mode, string> = {
  join: 'Join my class',
  student: 'Student sign in',
  teacher: 'Teacher sign in',
  signup: 'New teacher account',
  reset: 'Choose a new password',
}

export function Field({ label, hint, ...input }: { label: string; hint?: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="font-bold">{label}</span>
      <input className="input mt-1" required {...input} />
      {hint && <span className="mt-1 block text-sm text-muted">{hint}</span>}
    </label>
  )
}

/** Where to go after signing in: the page they asked for, unless it belongs to someone else. */
function landing(role: AccountUser['role'], from?: string) {
  const closed = { admin: [], teacher: ['/admin'], student: ['/admin', '/teacher'] }[role]
  return from && !closed.some((x) => from.startsWith(x)) ? from : '/'
}

export default function Login() {
  const { user, enter, notice, recoveryCode, recoverySaved } = useAccount()
  const p = useProgress()
  const { settings } = useSettings()
  const from = (useLocation().state as { from?: string } | null)?.from
  const [mode, setMode] = useState<Mode>('student')
  const [level, setLevel] = useState<Level | null>(p.level)
  const [carry, setCarry] = useState(false)
  const [wide] = useState(() => window.matchMedia('(min-width: 1024px)').matches)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const guestWork = p.completed.length > 0 || Object.keys(p.quizBest).length > 0 || loadCapstone().option !== null

  if (recoveryCode) {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-10">
        <h1 className="text-3xl font-extrabold">Save your recovery code</h1>
        <div className="card space-y-3 p-6">
          <p>If you forget your password, this code is the <strong>only way</strong> to get back in. Write it down or save it somewhere safe. We won't show it again.</p>
          <p className="rounded-xl bg-sun-100 p-4 text-center font-mono text-xl font-bold select-all" data-testid="recovery">{recoveryCode}</p>
          <button className="btn-primary" onClick={recoverySaved}>I have saved it</button>
        </div>
      </div>
    )
  }
  if (user) return <Navigate to={landing(user.role, from)} replace />

  const student = mode === 'join' || mode === 'student'
  const go = (m: Mode) => {
    setMode(m)
    setError('')
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    if (mode === 'join' && !level) return setError('Choose your level.')
    if (mode === 'join' && f.pin !== f.pin2) return setError('The two PINs are different. Type them again.')
    setBusy(true)
    setError('')
    try {
      if (mode === 'join') await enter('student/join', { ...f, level }, carry && guestWork)
      else if (mode === 'student') await enter('student/login', f)
      else if (mode === 'teacher') await enter('teacher/login', f)
      else if (mode === 'reset') await enter('teacher/reset', f)
      else await enter('teacher/signup', f)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto grid min-h-dvh max-w-6xl items-center gap-12 px-4 py-6 lg:grid-cols-2 lg:px-8">
      <section className="hidden lg:block">
        <h2 className="text-4xl font-extrabold">{COURSE.title}</h2>
        <p className="mt-3 max-w-md text-lg text-muted">Spin a wind turbine, build a solar oven and plan your own green project.</p>
        <div className="mt-8">{wide && <Suspense fallback={picture}><EnergyIsland fallback={picture} /></Suspense>}</div>
      </section>
      <main className="mx-auto w-full max-w-lg space-y-4">
      <Brand wide />
      <div className="flex gap-2" role="group" aria-label="Who are you?">
        <button className={`flex-1 ${student ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={student} onClick={() => go('student')}>🎒 Student</button>
        <button className={`flex-1 ${student ? 'btn-ghost' : 'btn-primary'}`} aria-pressed={!student} onClick={() => go('teacher')}>🧑‍🏫 Teacher</button>
      </div>
      <h1 className="text-3xl font-extrabold">{TITLES[mode]}</h1>
      {student && settings.closed && <p className="rounded-xl bg-sun-100 p-3 font-bold">{settings.closedMessage || 'The website is closed for students right now. Please come back later.'}</p>}
      {notice && <p className="rounded-xl bg-sun-100 p-3 font-bold">{notice}</p>}

      <form key={mode} className="card space-y-4 p-6" onSubmit={submit}>
        {student ? (
          <>
            <Field name="classCode" label="Class code" hint="Your teacher gives you this 6-character code." autoComplete="off" autoCapitalize="characters" maxLength={10} className="input mt-1 font-mono uppercase" />
            <Field name="nickname" label="Nickname" hint={mode === 'join' && 'Use a nickname, not your full name. Your class and your teacher will see it.'} autoComplete="username" minLength={2} maxLength={20} />
            <Field name="pin" label={mode === 'join' ? 'Make a secret 6-number PIN' : 'PIN'} hint={mode === 'join' ? 'Don\'t share it, even with friends.' : 'Forgot it? Your teacher can give you a new one.'} type="password" inputMode="numeric" pattern="[0-9]{6}" title="6 numbers" maxLength={6} autoComplete={mode === 'join' ? 'new-password' : 'current-password'} />
            {mode === 'join' && (
              <>
                <Field name="pin2" label="Type the PIN again" type="password" inputMode="numeric" pattern="[0-9]{6}" title="6 numbers" maxLength={6} autoComplete="new-password" />
                <fieldset>
                  <legend className="font-bold">Your level</legend>
                  <div className="mt-1"><LevelPicker value={level} onChange={setLevel} /></div>
                </fieldset>
                {guestWork && (
                  <label className="flex items-start gap-3">
                    <input type="checkbox" className="mt-1 h-5 w-5 accent-leaf-600" checked={carry} onChange={(e) => setCarry(e.target.checked)} />
                    <span>The work already on this device is mine. Bring it into my account.</span>
                  </label>
                )}
              </>
            )}
          </>
        ) : (
          <>
            {mode === 'signup' && <Field name="teacherCode" label="Teacher code" hint="You get this from the person who runs this website." type="password" autoComplete="off" maxLength={100} />}
            <Field name="username" label="Username" hint={mode === 'signup' && 'Your students see this name when you reply in the forum.'} autoComplete="username" minLength={2} maxLength={40} />
            {mode === 'reset' && <Field name="recoveryCode" label="Recovery code" autoComplete="off" maxLength={40} />}
            <Field name="password" label={mode === 'teacher' ? 'Password' : 'New password'} hint={mode !== 'teacher' && 'At least 10 characters.'} type="password" minLength={mode === 'teacher' ? undefined : 10} maxLength={200} autoComplete={mode === 'teacher' ? 'current-password' : 'new-password'} />
          </>
        )}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{error}</p>}
        <button className="btn-primary w-full text-lg" disabled={busy}>{busy ? 'One moment…' : mode === 'join' ? 'Join' : mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Save password' : 'Sign in'}</button>
      </form>

      <div className="flex flex-wrap gap-x-5 gap-y-2 font-bold text-leaf-700">
        {mode === 'student' && settings.studentJoin && <button className="hover:underline" onClick={() => go('join')}>First time? Join your class →</button>}
        {mode === 'join' && <button className="hover:underline" onClick={() => go('student')}>Already joined? Sign in →</button>}
        {mode === 'teacher' && settings.teacherSignup && <button className="hover:underline" onClick={() => go('signup')}>New teacher account →</button>}
        {mode === 'teacher' && <button className="hover:underline" onClick={() => go('reset')}>Forgot password?</button>}
        {(mode === 'signup' || mode === 'reset') && <button className="hover:underline" onClick={() => go('teacher')}>← Back to teacher sign in</button>}
      </div>
      {student && <p className="text-sm text-muted">No class code? Ask your teacher for one. You need it to use this website.</p>}
      <p className="text-sm"><Link to="/admin/login" className="text-muted hover:underline">Admin sign in</Link></p>
      </main>
    </div>
  )
}
