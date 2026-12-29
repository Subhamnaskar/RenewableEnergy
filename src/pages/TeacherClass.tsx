import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import CapstoneReport from '../components/CapstoneReport'
import ForumBoard from '../components/ForumBoard'
import { MODULES } from '../data/course'
import { FINAL_EXAM_ID, hasQuiz } from '../data/quizzes'
import { LEVELS } from '../data/types'
import { useAccount } from '../lib/account'
import { api, errorText } from '../lib/api'
import { assess, teacherMark } from '../lib/assessment'
import { EMPTY_CAPSTONE, RUBRIC, rubricScore, type CapstoneRecord } from '../lib/capstone'
import { useClassForum } from '../lib/classForum'
import { readProgress, type SavedProgress } from '../lib/progressData'
import { useSettings, type Settings } from '../lib/settings'

interface Student {
  id: number
  name: string
  lastSeen: number
  progress: SavedProgress
  capstone: CapstoneRecord | null
}
interface ClassData {
  class: { id: number; name: string; code: string; joinOpen: boolean; forumOpen: boolean }
  students: Student[]
}

const pct = (n: number) => `${Math.round(n * 100)}%`
const day = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

function projectStatus(c: CapstoneRecord | null) {
  if (!c) return 'Not started'
  if (!c.submittedAt) return 'In progress'
  if (!c.grade) return 'To mark'
  return c.submittedAt > c.grade.gradedAt ? 'Handed in again' : `Marked ${pct(rubricScore(c.grade))}`
}

function summary(s: Student, rules: Settings) {
  const reader = readProgress(s.progress, rules)
  const final = s.progress.quizBest[FINAL_EXAM_ID]
  return { reader, a: assess(reader, teacherMark(s.capstone)), final: final === undefined ? '–' : pct(final), project: projectStatus(s.capstone) }
}

export default function TeacherClass() {
  const { classId } = useParams()
  const { settings } = useSettings()
  const { user } = useAccount()
  const navigate = useNavigate()
  const id = Number(classId)
  const admin = user?.role === 'admin'
  const teacher = admin || user?.role === 'teacher'
  const [data, setData] = useState<ClassData | null>(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'students' | 'forum'>('students')
  const [openId, setOpenId] = useState<number | null>(null)
  const [pin, setPin] = useState<{ name: string; pin: string } | null>(null)

  const load = useCallback(() => api<ClassData>('GET', `classes/${id}`).then(setData, (e) => setError(errorText(e))), [id])
  useEffect(() => {
    if (teacher) void load()
  }, [teacher, load])
  if (!teacher) return <Navigate to="/login" replace />

  const act = async (fn: () => Promise<unknown>) => {
    setError('')
    try {
      await fn()
      await load()
    } catch (e) {
      setError(errorText(e))
    }
  }
  if (!data) return <p className="mx-auto max-w-5xl px-4 py-8 font-bold">{error || 'Loading class…'}</p>
  const { class: c, students } = data
  const open = students.find((s) => s.id === openId)

  const downloadCsv = () => {
    // A leading = + - or @ would run as a formula when opened in a spreadsheet.
    const cell = (v: string | number) => `"${String(v).replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""')}"`
    const quizModules = MODULES.filter((m) => hasQuiz(m.id))
    const rows = [
      ['Student', 'Level', 'Modules complete', ...quizModules.map((m) => `Quiz ${m.id}`), 'Final exam', 'Project', 'Total score', 'Last active'],
      ...students.map((s) => {
        const x = summary(s, settings)
        return [s.name, s.progress.level ?? '', x.a.modulesDone, ...quizModules.map((m) => (s.progress.quizBest[m.id] === undefined ? '' : pct(s.progress.quizBest[m.id]))), x.final, x.project, pct(x.a.total), day(s.lastSeen)]
      }),
    ]
    const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: `${c.name.replace(/[^\w -]/g, '') || 'class'}.csv` })
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 lg:px-8 lg:py-10">
      <Link to={admin ? '/admin/classes' : '/teacher'} className="text-sm font-bold text-leaf-700 hover:underline print:hidden">← {admin ? 'All classes' : 'My classes'}</Link>
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <h1 className="min-w-0 text-3xl font-extrabold break-words">{c.name}</h1>
        <div className="card px-5 py-3 text-center">
          <div className="text-sm font-bold text-muted">Class code</div>
          <div className="font-mono text-3xl font-extrabold tracking-widest select-all" data-testid="class-code">{c.code}</div>
        </div>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{error}</p>}
      {pin && (
        <p className="rounded-xl bg-sun-100 p-4 print:hidden">
          New PIN for <strong>{pin.name}</strong>: <span className="font-mono text-xl font-bold select-all" data-testid="new-pin">{pin.pin}</span>. Give it only to them; it won't be shown again.
          <button className="ml-3 font-bold text-leaf-700 hover:underline" onClick={() => setPin(null)}>Done</button>
        </p>
      )}

      {open ? (
        <StudentDetail
          key={open.id}
          s={open}
          onBack={() => setOpenId(null)}
          onGraded={load}
          onPin={() => confirm(`Give ${open.name} a new PIN? Their old one stops working.`) && void act(async () => setPin({ name: open.name, pin: (await api<{ pin: string }>('POST', `students/${open.id}/pin`)).pin }))}
          onRemove={() => confirm(`Remove ${open.name}? Their progress, project and posts will be deleted for good.`) && void act(async () => { await api('DELETE', `students/${open.id}`); setOpenId(null) })}
        />
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <button className={tab === 'students' ? 'btn-primary' : 'btn-ghost'} onClick={() => setTab('students')}>Students ({students.length})</button>
            <button className={tab === 'forum' ? 'btn-primary' : 'btn-ghost'} onClick={() => setTab('forum')}>Forum</button>
          </div>
          {tab === 'forum' ? (
            <ForumPanel classId={id} forumOpen={c.forumOpen} onToggle={() => void act(() => api('PATCH', `classes/${id}`, { forumOpen: !c.forumOpen }))} />
          ) : (
            <>
              {students.length === 0 ? (
                <p className="card p-6">No students yet. Ask them to open this website, choose <strong>Sign in → Join your class</strong>, and type the code <strong className="font-mono">{c.code}</strong>.</p>
              ) : (
                <div className="card overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left">
                    <thead className="text-sm text-muted">
                      <tr>{['Student', 'Level', 'Modules', 'Final exam', 'Project', 'Total', 'Last active'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {students.map((s) => {
                        const x = summary(s, settings)
                        const mark = x.project === 'To mark' || x.project === 'Handed in again'
                        return (
                          <tr key={s.id} className="border-t border-black/10">
                            <td className="p-3"><button className="font-bold text-leaf-700 hover:underline" onClick={() => setOpenId(s.id)}>{s.name}</button></td>
                            <td className="p-3">{LEVELS.find((l) => l.id === s.progress.level)?.name}</td>
                            <td className="p-3">{x.a.modulesDone}/{MODULES.length}</td>
                            <td className="p-3">{x.final}</td>
                            <td className="p-3">{mark ? <span className="chip bg-sun-100">{x.project}</span> : x.project}</td>
                            <td className="p-3 font-bold">{pct(x.a.total)}</td>
                            <td className="p-3 text-sm">{day(s.lastSeen)}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <button className="btn-ghost" onClick={() => void load()}>↻ Refresh</button>
                {students.length > 0 && <button className="btn-ghost" onClick={downloadCsv}>⬇ Download marks (CSV)</button>}
                <button className="btn-ghost" onClick={() => void act(() => api('PATCH', `classes/${id}`, { joinOpen: !c.joinOpen }))}>{c.joinOpen ? '🔒 Stop new students joining' : '🔓 Let new students join'}</button>
                <button
                  className="btn-ghost text-red-700"
                  onClick={() => {
                    if (prompt(`This deletes the class, all ${students.length} students and their work for good. Type the class name to confirm:`)?.trim() !== c.name) return
                    api('DELETE', `classes/${id}`).then(() => navigate(admin ? '/admin/classes' : '/teacher'), (e) => setError(errorText(e)))
                  }}
                >
                  Delete class
                </button>
              </div>
              <p className="text-sm text-muted">Quiz scores are worked out in each student's browser. Use them to guide learning, not for high-stakes exams.</p>
            </>
          )}
        </>
      )}
    </div>
  )
}

function StudentDetail({ s, onBack, onGraded, onPin, onRemove }: { s: Student; onBack: () => void; onGraded: () => Promise<unknown>; onPin: () => void; onRemove: () => void }) {
  const { settings } = useSettings()
  const { reader, a } = summary(s, settings)
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <button className="btn-ghost" onClick={onBack}>← All students</button>
        <h2 className="mr-auto text-2xl font-bold">{s.name}</h2>
        <button className="btn-ghost" onClick={onPin}>🔑 New PIN</button>
        <button className="btn-ghost text-red-700" onClick={onRemove}>Remove student</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 print:hidden">
        <div className="card p-5">
          <h3 className="text-lg font-bold">Modules</h3>
          <ul className="mt-2 space-y-2">
            {MODULES.map((m) => (
              <li key={m.id} className="grid grid-cols-[1fr_80px_90px] items-center gap-2 text-sm">
                <span>{m.emoji} {m.id}. {m.title}</span>
                <span className="h-2 rounded-full bg-black/10"><span className="block h-full rounded-full bg-leaf-500" style={{ width: pct(reader.moduleProgress(m)) }} /></span>
                <span className="text-right">{hasQuiz(m.id) ? `Quiz ${s.progress.quizBest[m.id] === undefined ? '–' : pct(s.progress.quizBest[m.id])}` : pct(reader.moduleProgress(m))}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h3 className="text-lg font-bold">Score: {pct(a.total)}</h3>
          <ul className="mt-2 space-y-2 text-sm">
            {a.parts.map((x) => <li key={x.name} className="flex justify-between gap-3"><span>{x.name} ({x.weight}%)</span><strong>{pct(x.score)}</strong></li>)}
          </ul>
          <p className="mt-3 font-bold">{a.eligible ? '🎓 Has earned the certificate' : 'Certificate not earned yet'}</p>
        </div>
      </div>
      {!s.capstone ? (
        <p className="card p-5 text-muted">{s.name} has not started the project yet.</p>
      ) : (
        <>
          <CapstoneReport d={{ ...EMPTY_CAPSTONE, ...s.capstone.data }} name={s.name} date={s.capstone.updatedAt} />
          {s.capstone.submittedAt ? <GradeForm s={s} record={s.capstone} onGraded={onGraded} /> : <p className="card p-5 text-muted">Still being written. You can mark it once {s.name} hands it in.</p>}
        </>
      )}
    </div>
  )
}

function GradeForm({ s, record, onGraded }: { s: Student; record: CapstoneRecord; onGraded: () => Promise<unknown> }) {
  const [rubric, setRubric] = useState<Record<string, number>>(record.grade?.rubric ?? {})
  const [feedback, setFeedback] = useState(record.grade?.feedback ?? '')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const save = async () => {
    setBusy(true)
    try {
      await api('PUT', `students/${s.id}/grade`, { rubric, feedback })
      await onGraded()
      setMessage(`Saved. ${s.name} can now see this mark.`)
    } catch (e) {
      setMessage(errorText(e))
    }
    setBusy(false)
  }
  return (
    <div className="card space-y-4 p-5 print:hidden">
      <h3 className="text-xl font-bold">Mark this project</h3>
      <p className="text-sm text-muted">Handed in {day(record.submittedAt!)}. {record.updatedAt > record.submittedAt! && 'It has been changed since then.'}</p>
      {RUBRIC.map((r) => (
        <div key={r.id} role="group" aria-label={r.name}>
          <div className="font-bold">{r.name} <span className="text-sm text-muted">({r.weight}%): {r.strong}</span></div>
          <div className="mt-1 flex items-center gap-1">
            {[0, 1, 2, 3, 4].map((n) => (
              <button key={n} aria-pressed={rubric[r.id] === n} onClick={() => setRubric((x) => ({ ...x, [r.id]: n }))} className={`h-9 w-9 rounded-lg border-2 font-bold ${rubric[r.id] === n ? 'border-leaf-600 bg-leaf-100' : 'border-black/10 bg-white'}`}>{n}</button>
            ))}
            {record.data.rubric[r.id] !== undefined && <span className="ml-2 text-sm text-muted">Student's own mark: {record.data.rubric[r.id]}</span>}
          </div>
        </div>
      ))}
      <label className="block">
        <span className="font-bold">Feedback for {s.name}</span>
        <textarea className="input mt-1 min-h-24" value={feedback} maxLength={1500} onChange={(e) => setFeedback(e.target.value)} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-primary" disabled={busy || RUBRIC.some((r) => rubric[r.id] === undefined)} onClick={() => void save()}>Save mark: {pct(rubricScore({ rubric }))}</button>
        {message && <span role="status" className="font-bold">{message}</span>}
      </div>
    </div>
  )
}

function ForumPanel({ classId, forumOpen, onToggle }: { classId: number; forumOpen: boolean; onToggle: () => void }) {
  const f = useClassForum(true, classId)
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState('')
  const saveSummary = async () => {
    try {
      await api('PATCH', `classes/${classId}`, { forumSummary: draft })
      await f.reload()
      setDraft(null)
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Should rooftop solar be mandatory for new buildings?</h2>
          <button className="btn-ghost" onClick={onToggle}>{forumOpen ? '🔒 Close forum' : '🔓 Open forum'}</button>
        </div>
        <label className="mt-3 block">
          <span className="font-bold">Your summary (students see this at the top)</span>
          <textarea className="input mt-1 min-h-20" maxLength={1000} value={draft ?? f.data?.summary ?? ''} onChange={(e) => setDraft(e.target.value)} />
        </label>
        <button className="btn-primary mt-2" disabled={draft === null} onClick={() => void saveSummary()}>Save summary</button>
      </div>
      {(error || f.error) && <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{error || f.error}</p>}
      {f.data?.posts.length === 0 && <p className="card p-5 text-muted">No posts yet. Students post from lesson 7.5.</p>}
      <ForumBoard posts={f.data?.posts ?? []} level="middle" onReply={f.reply} onDelete={f.remove} />
    </div>
  )
}
