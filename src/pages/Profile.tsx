import { useNavigate } from 'react-router-dom'
import { MODULES } from '../data/course'
import { LEVELS } from '../data/types'
import { useProgress } from '../lib/progress'

export default function Profile() {
  const p = useProgress()
  const navigate = useNavigate()
  const lv = LEVELS.find((l) => l.id === p.level)!

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="text-3xl font-extrabold">My profile</h1>

      <div className="card p-5">
        <div className="text-4xl">{lv.emoji}</div>
        <div className="mt-1 font-display text-2xl font-bold">{p.name || 'Explorer'}</div>
        <div className="text-muted">{lv.name} · {lv.classes}</div>
        <button className="btn-ghost mt-4" onClick={() => navigate('/')}>Change name or level</button>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">Badges</h2>
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-8">
          {MODULES.map((m) => {
            const earned = p.isModuleComplete(m)
            return (
              <div key={m.id} className="text-center" title={`Module ${m.id}: ${m.title}`}>
                <div
                  className={`mx-auto grid h-14 w-14 place-items-center rounded-full text-2xl ${earned ? '' : 'grayscale opacity-30'}`}
                  style={{ background: earned ? `${m.color}33` : '#ffffff10', boxShadow: earned ? `0 0 18px -4px ${m.color}` : undefined }}
                >
                  {m.emoji}
                </div>
                <div className="mt-1 text-xs font-bold text-muted">M{m.id}</div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">For teachers and parents</h2>
        <label className="mt-3 flex items-center gap-3">
          <input type="checkbox" className="h-5 w-5 accent-leaf-600" checked={p.previewAll} onChange={(e) => p.setPreviewAll(e.target.checked)} />
          <span>Preview mode: unlock every module</span>
        </label>
        <button
          className="btn-ghost mt-4 text-red-700"
          onClick={() => {
            if (confirm('Erase all progress on this device?')) {
              p.reset()
              navigate('/')
            }
          }}
        >
          Reset all progress
        </button>
        <p className="mt-2 text-sm text-muted">Progress is saved on this device. Accounts that sync across devices come in a later build.</p>
      </div>
    </div>
  )
}
