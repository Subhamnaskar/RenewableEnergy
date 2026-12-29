import { useNavigate } from 'react-router-dom'
import LevelPicker from '../components/LevelPicker'
import { useAccount } from '../lib/account'
import { errorText } from '../lib/api'
import { useProgress } from '../lib/progress'

export default function Profile() {
  const p = useProgress()
  const { user, leave } = useAccount()
  const navigate = useNavigate()
  const student = user?.role === 'student'

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 lg:px-8 lg:py-10">
      <h1 className="text-3xl font-extrabold">Settings</h1>
      <div className="card p-5">
        <div className="font-display text-2xl font-bold">{user?.name}</div>
        <p className="text-muted">{student ? `Student in ${user.className}` : 'Teacher'}</p>
        {student && <p role="status" className="mt-3 font-semibold">{p.saving === 'saved' ? '☁️ All progress saved online' : '⏳ Waiting to save online…'}</p>}
        {student && <p className="mt-1 text-sm text-muted">Forgot your PIN or want a new one? Ask your teacher.</p>}
        <button className="btn-ghost mt-4" onClick={() => leave().then((left) => left && navigate('/login'), (e) => alert(errorText(e)))}>Sign out</button>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">{student ? 'My level' : 'Preview level'}</h2>
        <p className="mt-1 mb-4 text-muted">{student ? 'This changes how lessons are explained. You keep all your progress.' : 'See the lessons the way students at this level do. Every module is open for you.'}</p>
        <LevelPicker value={p.level} onChange={(l) => p.setProfile(p.name, l)} />
      </div>

      {!student && (
        <div className="card p-5">
          <h2 className="text-xl font-bold">Clear my preview</h2>
          <p className="mt-1 text-muted">Lessons and quizzes you try yourself are kept only on this device. Clearing them doesn't affect students.</p>
          <button className="btn-ghost mt-4" onClick={() => confirm('Clear the lessons and quizzes you tried on this device?') && p.reset()}>Clear my preview progress</button>
        </div>
      )}
    </div>
  )
}
