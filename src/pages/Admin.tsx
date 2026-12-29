import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Art, { type ArtName } from '../components/Art'
import { MODULES } from '../data/course'
import { useAccount } from '../lib/account'
import { api, errorText } from '../lib/api'
import { DEFAULTS, useSettings, type Settings } from '../lib/settings'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'website', label: 'Website' },
  { id: 'course', label: 'Course' },
  { id: 'teachers', label: 'Teachers' },
  { id: 'classes', label: 'Classes' },
  { id: 'students', label: 'Students' },
] as const

const day = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const Alert = ({ children }: { children: ReactNode }) => <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{children}</p>

/** Runs the whole website: settings, course and people. The server checks every action again. */
export default function Admin() {
  const { user } = useAccount()
  const { tab = 'overview' } = useParams()
  if (user?.role !== 'admin') return <Navigate to="/" replace />
  if (!TABS.some((t) => t.id === tab)) return <Navigate to="/admin" replace />

  return (
    <div className="mx-auto max-w-[80rem] space-y-5 px-4 py-6 lg:pr-5 lg:pl-6">
      <header className="flex items-center gap-4">
        <Art name="shield" className="h-12 w-12" />
        <div>
          <h1 className="text-[1.9rem] font-bold">Control Panel</h1>
          <p className="text-[#d5e4ff]">Run the whole website from here.</p>
        </div>
      </header>
      <nav aria-label="Control panel" className="flex flex-wrap gap-2">
        {TABS.map((t) => <Link key={t.id} to={t.id === 'overview' ? '/admin' : `/admin/${t.id}`} aria-current={tab === t.id ? 'page' : undefined} className={tab === t.id ? 'btn-primary' : 'btn-ghost'}>{t.label}</Link>)}
      </nav>
      {tab === 'overview' && <Overview />}
      {tab === 'website' && <Website />}
      {tab === 'course' && <CourseControl />}
      {tab === 'teachers' && <Teachers />}
      {tab === 'classes' && <Classes />}
      {tab === 'students' && <Students />}
    </div>
  )
}

/* ---------- Shared pieces ---------- */

/** Loads one list, and runs actions that refresh it afterwards. */
function useList<T>(path: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    try {
      setData(await api<T>('GET', path))
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }, [path])
  useEffect(() => void load(), [load])
  const act = async (fn: () => Promise<unknown>) => {
    try {
      await fn()
      await load()
    } catch (e) {
      setError(errorText(e))
    }
  }
  return { data, error, act }
}

function Switch({ label, hint, on, disabled, onChange }: { label: string; hint?: string; on: boolean; disabled?: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} disabled={disabled} onClick={() => onChange(!on)} className="flex w-full items-center gap-4 rounded-xl px-1 py-2 text-left disabled:opacity-50">
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
      <span aria-hidden className="w-7 text-right text-sm font-bold text-muted">{on ? 'On' : 'Off'}</span>
      <span aria-hidden className={`relative h-7 w-12 shrink-0 rounded-full border-[1.5px] transition-colors ${on ? 'border-[#6dff9a] bg-[#12a04c]' : 'border-[#46608f] bg-[#0a1a3a]'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-ink transition-all ${on ? 'left-6' : 'left-0.5'}`} />
      </span>
    </button>
  )
}

/** A code or password that is shown once. */
function Secret({ title, value, onDone }: { title: string; value: string; onDone: () => void }) {
  return (
    <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-sun-300 bg-sun-100 p-4">
      <p>{title}: <strong className="font-mono text-xl select-all" data-testid="secret">{value}</strong><span className="block text-sm">Write it down now. It won't be shown again.</span></p>
      <button className="btn-ghost ml-auto" onClick={onDone}>Done</button>
    </div>
  )
}

function Table({ heads, children }: { heads: string[]; children: ReactNode }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[720px] text-left">
        <thead className="text-sm text-muted"><tr>{heads.map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
const Small = ({ danger, ...p }: { danger?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) => <button type="button" {...p} className={`btn-ghost px-2.5 py-1.5 text-sm ${danger ? 'text-red-700' : ''}`} />
const typed = (warning: string, name: string) => prompt(`${warning} This can't be undone.\n\nType "${name}" to confirm:`)?.trim() === name

/** Saves settings straight away and shows the result everywhere. */
function useSaveSettings() {
  const { settings, setSettings } = useSettings()
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const save = async (change: Partial<Settings>) => {
    setBusy(true)
    setSaved(false)
    try {
      const r = await api<{ settings: Settings }>('PATCH', 'admin/settings', change)
      setSettings({ ...DEFAULTS, ...r.settings })
      setError('')
      setSaved(true)
    } catch (e) {
      setError(errorText(e))
    }
    setBusy(false)
  }
  const status = error ? <Alert>{error}</Alert> : <p role="status" className="min-h-6 text-sm font-bold text-leaf-700">{saved && '✓ Saved. Open pages update within a few minutes.'}</p>
  return { settings, save, busy, status }
}

/* ---------- Tabs ---------- */

interface OverviewData {
  counts: { teachers: number; classes: number; students: number; active: number; toGrade: number; posts: number; blocked: number }
  log: { id: number; admin: string; action: string; at: number }[]
}

function Overview() {
  const { data, error } = useList<OverviewData>('admin/overview')
  const { settings } = useSettings()
  if (!data) return error ? <Alert>{error}</Alert> : <p className="text-muted">Loading…</p>
  const c = data.counts
  const tiles: [ArtName, number, string][] = [
    ['users', c.teachers, 'Teachers'],
    ['book', c.classes, 'Classes'],
    ['cap', c.students, 'Students'],
    ['bolt', c.active, 'Active this week'],
    ['trophy', c.toGrade, 'Projects to mark'],
    ['leaf', c.posts, 'Forum posts'],
  ]
  const paused = Object.values(settings.modules).filter((v) => v === 'paused').length
  const notes = [
    settings.closed && 'The website is closed for students.',
    !settings.studentJoin && "New students can't join.",
    !settings.teacherSignup && "New teachers can't sign up.",
    !settings.forum && 'The forum is closed.',
    !settings.finalExam && 'The final exam is closed.',
    settings.ai && 'The AI study helper is on for students and teachers.',
    paused > 0 && `${paused} ${paused === 1 ? 'module is' : 'modules are'} paused.`,
    settings.hiddenLessons.length > 0 && `${settings.hiddenLessons.length} ${settings.hiddenLessons.length === 1 ? 'lesson is' : 'lessons are'} hidden.`,
    c.blocked > 0 && `${c.blocked} ${c.blocked === 1 ? 'person is' : 'people are'} blocked.`,
  ].filter(Boolean)
  return (
    <>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {tiles.map(([art, n, label]) => (
          <div key={label} className="card p-4">
            <Art name={art} className="h-8 w-8" />
            <div className="mt-3 flex flex-col-reverse"><dt className="text-sm text-muted">{label}</dt><dd className="text-3xl font-bold">{n}</dd></div>
          </div>
        ))}
      </dl>
      <section className="card p-5">
        <h2 className="text-xl font-bold">Right now</h2>
        {notes.length ? <ul className="mt-2 list-disc space-y-1 pl-5">{notes.map((n) => <li key={String(n)}>{n}</li>)}</ul> : <p className="mt-2">✅ Everything is open.</p>}
      </section>
      <section className="card p-5">
        <h2 className="text-xl font-bold">What you changed</h2>
        {!data.log.length && <p className="mt-2 text-muted">Nothing yet.</p>}
        <ul className="mt-2 divide-y divide-black/10">
          {data.log.map((l) => (
            <li key={l.id} className="flex flex-wrap justify-between gap-x-4 py-2 text-sm">
              <span className="min-w-0 break-words">{l.action}</span>
              <span className="text-muted">{new Date(l.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

function Website() {
  const { settings: s, save, busy, status } = useSaveSettings()
  const [note, setNote] = useState(s.announcement)
  const [audience, setAudience] = useState(s.audience)
  const [closedMessage, setClosedMessage] = useState(s.closedMessage)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const newCode = async () => {
    if (!confirm('Make a new teacher code? The old one stops working. Teachers who already have an account are not affected.')) return
    try {
      setCode((await api<{ code: string }>('POST', 'admin/teacher-code')).code)
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }
  return (
    <>
      {status}
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-2 text-xl font-bold">What is open</h2>
          <Switch label="Website open for students" hint="When off, students see a closed page. Teachers can still work." on={!s.closed} disabled={busy} onChange={(on) => (on || confirm('Close the website for all students?')) && void save({ closed: !on })} />
          <Switch label="New students can join" on={s.studentJoin} disabled={busy} onChange={(studentJoin) => void save({ studentJoin })} />
          <Switch label="New teachers can sign up" hint="They also need the teacher code." on={s.teacherSignup} disabled={busy} onChange={(teacherSignup) => void save({ teacherSignup })} />
          <Switch label="Class forum" hint="When off, everyone can read but students can't post." on={s.forum} disabled={busy} onChange={(forum) => void save({ forum })} />
          <Switch label="Final exam" on={s.finalExam} disabled={busy} onChange={(finalExam) => void save({ finalExam })} />
          <Switch label="AI study helper" hint="Students and teachers can ask questions on lesson pages. You can always try it, even when it is off." on={s.ai} disabled={busy} onChange={(ai) => (!ai || confirm('Turn on the AI helper for all students and teachers?\n\nWhat they type is sent to Cloudflare\'s AI service. Students are children, so make sure schools and parents have agreed first.')) && void save({ ai })} />
        </section>

        <div className="space-y-5">
          <form className="card space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); void save({ announcement: note, audience }) }}>
            <h2 className="text-xl font-bold">Announcement</h2>
            <label className="block"><span className="font-semibold">Message at the top of every page</span><textarea className="input mt-1 min-h-20" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. The final exam opens on Monday." /></label>
            <label className="block"><span className="font-semibold">Who sees it</span>
              <select className="input mt-1" value={audience} onChange={(e) => setAudience(e.target.value as Settings['audience'])}>
                <option value="all">Everyone who is signed in</option><option value="students">Students</option><option value="teachers">Teachers</option>
              </select>
            </label>
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary" disabled={busy || !note.trim()}>Show announcement</button>
              {s.announcement && <button type="button" className="btn-ghost" disabled={busy} onClick={() => { setNote(''); void save({ announcement: '' }) }}>Remove it</button>}
            </div>
          </form>
          <form className="card space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); void save({ closedMessage }) }}>
            <h2 className="text-xl font-bold">Closed page message</h2>
            <label className="block"><span className="font-semibold">What students read while the website is closed</span><textarea className="input mt-1" maxLength={300} value={closedMessage} onChange={(e) => setClosedMessage(e.target.value)} placeholder="e.g. We are back on 5 January." /></label>
            <button className="btn-ghost" disabled={busy}>Save message</button>
          </form>
          <section className="card space-y-3 p-5">
            <h2 className="text-xl font-bold">Teacher code</h2>
            <p className="text-muted">Teachers need this code to open an account.</p>
            {code && <Secret title="New teacher code" value={code} onDone={() => setCode('')} />}
            {error && <Alert>{error}</Alert>}
            <button className="btn-ghost" onClick={() => void newCode()}>Make a new teacher code</button>
          </section>
        </div>
      </div>
    </>
  )
}

function CourseControl() {
  const { settings: s, save, busy, status } = useSaveSettings()
  const [pass, setPass] = useState(String(s.passMark))
  const setModule = (id: number, v: string) => {
    const { [id]: _, ...rest } = s.modules
    void save({ modules: v === 'auto' ? rest : { ...rest, [id]: v as 'open' | 'paused' } })
  }
  return (
    <>
      {status}
      <form className="card flex flex-wrap items-end gap-3 p-5" onSubmit={(e) => { e.preventDefault(); if (confirm('Change the pass mark? Students below a higher mark may see modules lock again.')) void save({ passMark: Number(pass) }) }}>
        <label className="min-w-64 flex-1"><span className="text-xl font-bold">Pass mark (%)</span><span className="block text-sm text-muted">For module quizzes and the certificate. Quizzes have 5 questions, so 70% means 4 right.</span>
          <input className="input mt-2 max-w-40" type="number" min={40} max={90} step={5} required value={pass} onChange={(e) => setPass(e.target.value)} />
        </label>
        <button className="btn-primary" disabled={busy || Number(pass) === s.passMark}>Save pass mark</button>
      </form>
      <p className="text-muted">Teachers always see every module and lesson. Paused modules are skipped when opening the next one, but students still need them for the certificate. Hidden lessons don't count.</p>
      <ul className="grid items-start gap-4 xl:grid-cols-2">
        {MODULES.map((m) => {
          const hidden = m.lessons.filter((l) => s.hiddenLessons.includes(l.id)).length
          return (
            <li key={m.id} className="card p-5">
              <div className="flex flex-wrap items-center gap-4">
                <img src={`/ui/m${m.id}.webp`} alt="" className="h-16 w-24 rounded-xl object-cover" />
                <h2 className="min-w-40 flex-1 text-lg font-bold">{m.id}. {m.title}</h2>
                <select className="input w-auto" aria-label={`When module ${m.id} opens`} disabled={busy} value={s.modules[m.id] ?? 'auto'} onChange={(e) => setModule(m.id, e.target.value)}>
                  <option value="auto">Opens in order</option><option value="open">Open for everyone</option><option value="paused">Paused</option>
                </select>
              </div>
              {m.id < 8 ? (
                <details className="mt-3">
                  <summary className="cursor-pointer font-semibold text-leaf-700">Lessons{hidden > 0 && ` (${hidden} hidden)`}</summary>
                  <div className="mt-2">
                    {m.lessons.map((l) => <Switch key={l.id} label={`${l.id} ${l.title}`} on={!s.hiddenLessons.includes(l.id)} disabled={busy} onChange={(on) => void save({ hiddenLessons: on ? s.hiddenLessons.filter((x) => x !== l.id) : [...s.hiddenLessons, l.id] })} />)}
                  </div>
                </details>
              ) : <p className="mt-3 text-sm text-muted">Project lessons can't be hidden: students need them all to hand in.</p>}
            </li>
          )
        })}
      </ul>
    </>
  )
}

interface TeacherRow { id: number; name: string; blocked: number; createdAt: number; lastSeen: number; classes: number; students: number }

function Teachers() {
  const { data, error, act } = useList<{ teachers: TeacherRow[] }>('admin/teachers')
  const [secret, setSecret] = useState<{ name: string; value: string } | null>(null)
  return (
    <>
      {error && <Alert>{error}</Alert>}
      {secret && <Secret title={`New password for ${secret.name}`} value={secret.value} onDone={() => setSecret(null)} />}
      {data?.teachers.length === 0 && <p className="card p-5 text-muted">No teachers yet. Give a teacher the teacher code so they can sign up.</p>}
      {!data ? !error && <p className="text-muted">Loading…</p> : data.teachers.length > 0 && (
        <Table heads={['Teacher', 'Classes', 'Students', 'Last active', 'Actions']}>
          {data.teachers.map((t) => (
            <tr key={t.id} className="border-t border-black/10">
              <td className="p-3"><strong>{t.name}</strong> {!!t.blocked && <span className="chip bg-red-100 text-red-700">Blocked</span>}</td>
              <td className="p-3">{t.classes}</td><td className="p-3">{t.students}</td><td className="p-3 text-sm">{day(t.lastSeen)}</td>
              <td className="p-3">
                <div className="flex flex-wrap gap-1.5">
                    <Small onClick={() => confirm(`Give ${t.name} a new password? The old one stops working.`) && void act(async () => setSecret({ name: t.name, value: (await api<{ secret: string }>('POST', `admin/users/${t.id}/reset`)).secret }))}>New password</Small>
                    <Small onClick={() => (t.blocked || confirm(`Block ${t.name}? They are signed out and can't sign in. Their students are not affected.`)) && void act(() => api('PATCH', `admin/users/${t.id}`, { blocked: !t.blocked }))}>{t.blocked ? 'Unblock' : 'Block'}</Small>
                    <Small danger onClick={() => typed(`This deletes ${t.name}, their ${t.classes} classes and ${t.students} students with all their work. To keep a class, move it to another teacher first.`, t.name) && void act(() => api('DELETE', `admin/users/${t.id}`))}>Delete</Small>
                  </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </>
  )
}

interface ClassRow { id: number; name: string; code: string; joinOpen: number; forumOpen: number; teacherId: number; teacher: string; students: number }

function Classes() {
  const { data, error, act } = useList<{ classes: ClassRow[] }>('admin/classes')
  const teachers = useList<{ teachers: TeacherRow[] }>('admin/teachers').data?.teachers ?? []
  const patch = (c: ClassRow, change: object) => void act(() => api('PATCH', `admin/classes/${c.id}`, change))
  return (
    <>
      {error && <Alert>{error}</Alert>}
      {data?.classes.length === 0 && <p className="card p-5 text-muted">No classes yet. Teachers create them in My Classes.</p>}
      {!data ? !error && <p className="text-muted">Loading…</p> : data.classes.length > 0 && (
        <Table heads={['Class', 'Code', 'Teacher', 'Students', 'Actions']}>
          {data.classes.map((c) => (
            <tr key={c.id} className="border-t border-black/10">
              <td className="p-3"><Link to={`/teacher/class/${c.id}`} className="font-bold whitespace-nowrap text-leaf-700 hover:underline">{c.name}</Link></td>
              <td className="p-3 font-mono font-bold">{c.code}</td>
              <td className="p-3">
                <select className="input w-auto" aria-label={`Teacher of ${c.name}`} value={c.teacherId} onChange={(e) => { const t = teachers.find((x) => x.id === Number(e.target.value)); if (t && confirm(`Move ${c.name} to ${t.name}?`)) patch(c, { teacherId: t.id }) }}>
                  {teachers.length ? teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>) : <option value={c.teacherId}>{c.teacher}</option>}
                </select>
              </td>
              <td className="p-3">{c.students}</td>
              <td className="p-3">
                <div className="flex flex-wrap gap-1.5">
                  <Small onClick={() => { const name = prompt('New class name:', c.name)?.trim(); if (name && name !== c.name) patch(c, { name }) }}>Rename</Small>
                  <Small onClick={() => confirm(`Make a new code for ${c.name}? Its ${c.students} students need the new code to sign in.`) && void act(() => api('POST', `admin/classes/${c.id}/code`))}>New code</Small>
                  <Small onClick={() => patch(c, { joinOpen: !c.joinOpen })}>{c.joinOpen ? 'Stop joining' : 'Allow joining'}</Small>
                  <Small onClick={() => patch(c, { forumOpen: !c.forumOpen })}>{c.forumOpen ? 'Close forum' : 'Open forum'}</Small>
                  <Small danger onClick={() => typed(`This deletes the class ${c.name} and its ${c.students} students with all their work.`, c.name) && void act(() => api('DELETE', `admin/classes/${c.id}`))}>Delete</Small>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </>
  )
}

interface StudentRow { id: number; name: string; blocked: number; lastSeen: number; classId: number; className: string; teacher: string }

function Students() {
  const [draft, setDraft] = useState('')
  const [q, setQ] = useState('')
  const [cls, setCls] = useState('')
  const classes = useList<{ classes: ClassRow[] }>('admin/classes').data?.classes ?? []
  const { data, error, act } = useList<{ students: StudentRow[]; more: boolean }>(`admin/students?q=${encodeURIComponent(q)}&class=${cls}`)
  const [secret, setSecret] = useState<{ name: string; value: string } | null>(null)
  useEffect(() => {
    const t = window.setTimeout(() => setQ(draft), 300)
    return () => window.clearTimeout(t)
  }, [draft])
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <input type="search" className="input max-w-sm" placeholder="Search by nickname" aria-label="Search students by nickname" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <select className="input w-auto" aria-label="Class" value={cls} onChange={(e) => setCls(e.target.value)}>
          <option value="">All classes</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.teacher})</option>)}
        </select>
      </div>
      {error && <Alert>{error}</Alert>}
      {secret && <Secret title={`New PIN for ${secret.name}`} value={secret.value} onDone={() => setSecret(null)} />}
      {data?.students.length === 0 && <p className="card p-5 text-muted">No students found.</p>}
      {!data ? !error && <p className="text-muted">Loading…</p> : data.students.length > 0 && (
        <Table heads={['Student', 'Class', 'Teacher', 'Last active', 'Actions']}>
          {data.students.map((s) => (
            <tr key={s.id} className="border-t border-black/10">
              <td className="p-3"><strong>{s.name}</strong> {!!s.blocked && <span className="chip bg-red-100 text-red-700">Blocked</span>}</td>
              <td className="p-3"><Link to={`/teacher/class/${s.classId}`} className="font-bold text-leaf-700 hover:underline">{s.className}</Link></td>
              <td className="p-3">{s.teacher}</td><td className="p-3 text-sm">{day(s.lastSeen)}</td>
              <td className="p-3">
                <div className="flex flex-wrap gap-1.5">
                  <Small onClick={() => confirm(`Give ${s.name} a new PIN? The old one stops working.`) && void act(async () => setSecret({ name: s.name, value: (await api<{ secret: string }>('POST', `admin/users/${s.id}/reset`)).secret }))}>New PIN</Small>
                  <Small onClick={() => (s.blocked || confirm(`Block ${s.name}? They are signed out and can't sign in.`)) && void act(() => api('PATCH', `admin/users/${s.id}`, { blocked: !s.blocked }))}>{s.blocked ? 'Unblock' : 'Block'}</Small>
                  <Small danger onClick={() => typed(`This deletes ${s.name} with their progress, project and posts.`, s.name) && void act(() => api('DELETE', `admin/users/${s.id}`))}>Delete</Small>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
      {data?.more && <p className="text-muted">Showing the first 100. Search to find others.</p>}
    </>
  )
}
