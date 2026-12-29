import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAccount } from '../lib/account'
import { api, errorText } from '../lib/api'

interface ClassSummary {
  id: number
  name: string
  code: string
  students: number
  toGrade: number
}

export default function Teacher() {
  const { user, leave } = useAccount()
  const navigate = useNavigate()
  const [classes, setClasses] = useState<ClassSummary[] | null>(null)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const teacher = user?.role === 'teacher'

  useEffect(() => {
    if (teacher) api<{ classes: ClassSummary[] }>('GET', 'classes').then((r) => setClasses(r.classes), (e) => setError(errorText(e)))
  }, [teacher])
  if (!teacher) return <Navigate to="/login" replace />

  const create = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const { id } = await api<{ id: number }>('POST', 'classes', { name })
      navigate(`/teacher/class/${id}`)
    } catch (err) {
      setError(errorText(err))
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">My classes</h1>
        <button className="btn-ghost" onClick={() => leave().catch((e) => setError(errorText(e)))}>Sign out ({user.name})</button>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{error}</p>}

      <form className="card flex flex-wrap items-end gap-3 p-5" onSubmit={create}>
        <label className="min-w-52 flex-1">
          <span className="font-bold">New class name</span>
          <input className="input mt-1" value={name} minLength={2} maxLength={60} required placeholder="e.g. Class 7B" onChange={(e) => setName(e.target.value)} />
        </label>
        <button className="btn-primary">+ Create class</button>
      </form>

      {classes?.length === 0 && <p className="card p-6 text-muted">Create your first class. You will get a code that students type in to join.</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {classes?.map((c) => (
          <li key={c.id}>
            <Link to={`/teacher/class/${c.id}`} className="card block p-5 transition hover:-translate-y-0.5">
              <h2 className="text-xl font-bold break-words">{c.name}</h2>
              <p className="text-muted">Code <span className="font-mono font-bold text-ink">{c.code}</span></p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="chip bg-black/5">{c.students} {c.students === 1 ? 'student' : 'students'}</span>
                {c.toGrade > 0 && <span className="chip bg-sun-100">{c.toGrade} to mark</span>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted">To look through the lessons yourself, open <Link to="/" className="font-bold text-leaf-700 hover:underline">the course</Link>, then choose a level. Every module is unlocked for teachers.</p>
    </div>
  )
}
