import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import LevelPicker from '../components/LevelPicker'
import { PHOTO_CREDITS } from '../data/photoCredits'
import { useAccount } from '../lib/account'
import { api, errorText } from '../lib/api'
import { useProgress } from '../lib/progress'

export default function Profile() {
  const p = useProgress()
  const { user, leave } = useAccount()
  const navigate = useNavigate()
  const student = user?.role === 'student'
  const admin = user?.role === 'admin'

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 lg:px-8 lg:py-10">
      <h1 className="text-3xl font-extrabold">Settings</h1>
      <div className="card p-5">
        <div className="font-display text-2xl font-bold">{user?.name}</div>
        <p className="text-muted">{student ? `Student in ${user.className}` : admin ? 'Admin' : 'Teacher'}</p>
        {student && <p role="status" className="mt-3 font-semibold">{p.saving === 'saved' ? '☁️ All progress saved online' : '⏳ Waiting to save online…'}</p>}
        {student && <p className="mt-1 text-sm text-muted">Forgot your PIN or want a new one? Ask your teacher.</p>}
        <button className="btn-ghost mt-4" onClick={() => leave().then((left) => left && navigate(admin ? '/admin/login' : '/login'), (e) => alert(errorText(e)))}>Sign out</button>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">{student ? 'My level' : 'Preview level'}</h2>
        <p className="mt-1 mb-4 text-muted">{student ? 'This changes how lessons are explained. You keep all your progress.' : 'See the lessons the way students at this level do. Every module is open for you.'}</p>
        <LevelPicker value={p.level} onChange={(l) => p.setProfile(p.name, l)} />
      </div>

      {!student && <ChangePassword />}
      {!student && (
        <div className="card p-5">
          <h2 className="text-xl font-bold">Clear my preview</h2>
          <p className="mt-1 text-muted">Lessons and quizzes you try yourself are kept only on this device. Clearing them doesn't affect students.</p>
          <button className="btn-ghost mt-4" onClick={() => confirm('Clear the lessons and quizzes you tried on this device?') && p.reset()}>Clear my preview progress</button>
        </div>
      )}

      <details className="px-1 text-xs text-muted">
        <summary className="cursor-pointer">Photo credits</summary>
        <p className="mt-2">Photos in lesson 2.5, from Wikimedia Commons. We cropped them and added moving effects.</p>
        <ul className="mt-1 space-y-1">
          {PHOTO_CREDITS.map((c) => (
            <li key={c.place}>
              {c.place}: <a className="underline" href={c.url} target="_blank" rel="noreferrer">{c.by}</a>, <a className="underline" href={c.licenceUrl} target="_blank" rel="noreferrer">{c.licence}</a>
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}

function ChangePassword() {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    setBusy(true)
    try {
      await api('POST', 'password', Object.fromEntries(new FormData(form)))
      form.reset()
      setMessage({ ok: true, text: 'Password changed. Other devices have been signed out.' })
    } catch (err) {
      setMessage({ ok: false, text: errorText(err) })
    }
    setBusy(false)
  }
  return (
    <form className="card space-y-3 p-5" onSubmit={save}>
      <h2 className="text-xl font-bold">Change my password</h2>
      <label className="block"><span className="font-bold">Current password</span><input className="input mt-1" type="password" name="current" autoComplete="current-password" required maxLength={200} /></label>
      <label className="block"><span className="font-bold">New password</span><input className="input mt-1" type="password" name="password" autoComplete="new-password" required minLength={10} maxLength={200} /><span className="mt-1 block text-sm text-muted">At least 10 characters.</span></label>
      {message && <p role={message.ok ? 'status' : 'alert'} className={`rounded-xl p-3 font-bold ${message.ok ? 'bg-leaf-100' : 'bg-red-50 text-red-700'}`}>{message.text}</p>}
      <button className="btn-ghost" disabled={busy}>Change password</button>
    </form>
  )
}
