import { useState } from 'react'
import { Link } from 'react-router-dom'
import ForumBoard, { type Angle, type ForumPost, type Side } from '../components/ForumBoard'
import { useAccount } from '../lib/account'
import { useClassForum } from '../lib/classForum'
import type { InteractiveProps } from '../pages/LessonPage'

export default function Forum(props: InteractiveProps) {
  const { user } = useAccount()
  return user?.role === 'student' ? (
    <ClassForum {...props} className={user.className ?? ''} />
  ) : (
    <div className="space-y-4">
      <Task level={props.level} posts={[]} />
      <p className="card p-5">Students post and reply here with their class. To read and reply yourself, open one of <Link to={user?.role === 'admin' ? '/admin/classes' : '/teacher'} className="font-bold text-leaf-700 hover:underline">{user?.role === 'admin' ? 'the classes' : 'your classes'}</Link> and choose <strong>Forum</strong>.</p>
    </div>
  )
}

function ClassForum({ level, className }: InteractiveProps & { className: string }) {
  const f = useClassForum(true)
  return (
    <div className="space-y-4">
      <Task level={level} posts={f.data?.posts ?? []} />
      {f.error && <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{f.error}</p>}
      {f.data?.summary && (
        <div className="card border-leaf-500 bg-leaf-50 p-4">
          <h2 className="font-bold">🧑‍🏫 Your teacher's summary</h2>
          <p className="mt-1 whitespace-pre-wrap">{f.data.summary}</p>
        </div>
      )}
      {!f.data ? (
        !f.error && <p className="text-muted">Opening the class forum…</p>
      ) : (
        <>
          {f.data.open ? <Composer level={level} onPost={f.post} /> : <p className="rounded-xl bg-sun-100 p-3 font-bold">The forum is closed right now. You can still read it.</p>}
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold">{className}</h2>
            <button className="btn-ghost text-sm" onClick={() => void f.reload()}>↻ Refresh</button>
          </div>
          {f.data.posts.length === 0 && <p className="card p-5 text-muted">No arguments yet. Be the first!</p>}
          <ForumBoard posts={f.data.posts} level={level} onReply={f.data.open ? f.reply : undefined} onDelete={f.remove} />
        </>
      )}
      <p className="text-xs text-muted">Everyone in your class and your teacher can read this. Be kind, and don't share phone numbers, addresses or full names.</p>
    </div>
  )
}

function Task({ level, posts }: { level: InteractiveProps['level']; posts: ForumPost[] }) {
  const mine = posts.filter((p) => p.mine)
  const hasFor = mine.some((p) => p.side === 'for')
  const hasAgainst = mine.some((p) => p.side === 'against')
  const replies = posts.filter((p) => !p.mine).flatMap((p) => p.replies).filter((r) => r.mine).length
  const chip = (on: boolean, text: string) => <span className={`chip py-1 ${on ? 'bg-leaf-100 text-leaf-700' : 'bg-white'}`}>{on ? '✓' : '○'} {text}</span>
  return (
    <div className="card bg-sky-100 p-5">
      <h2 className="text-2xl font-bold">💬 "Should rooftop solar be mandatory for new buildings?"</h2>
      <p className="mt-1">
        {level === 'junior'
          ? 'Should every new house have to put solar panels on its roof? Share one reason why yes, and one reason why no.'
          : 'Post one argument for and one against, citing a cost, a grid or a fairness point. Then reply to two classmates.'}
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold">
        {chip(hasFor, 'One argument for')}
        {chip(hasAgainst, 'One argument against')}
        {level !== 'junior' && chip(replies >= 2, `Two replies (${Math.min(replies, 2)}/2)`)}
      </div>
    </div>
  )
}

function Composer({ level, onPost }: { level: InteractiveProps['level']; onPost: (b: { side: Side; angle: Angle; text: string }) => Promise<boolean> }) {
  const [side, setSide] = useState<Side>('for')
  const [angle, setAngle] = useState<Angle>('Cost')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async () => {
    setBusy(true)
    if (await onPost({ side, angle, text: text.trim() })) setText('')
    setBusy(false)
  }
  return (
    <div className="card p-5">
      <div className="flex flex-wrap gap-2">
        <button aria-pressed={side === 'for'} className={`btn border-2 ${side === 'for' ? 'border-leaf-500 bg-leaf-50' : 'border-black/10 bg-white'}`} onClick={() => setSide('for')}>👍 For</button>
        <button aria-pressed={side === 'against'} className={`btn border-2 ${side === 'against' ? 'border-sun-500 bg-sun-100' : 'border-black/10 bg-white'}`} onClick={() => setSide('against')}>👎 Against</button>
        {level !== 'junior' && (
          <select className="input w-auto" value={angle} onChange={(e) => setAngle(e.target.value as Angle)} aria-label="Type of point">
            {(['Cost', 'Grid', 'Fairness', 'Planet'] as Angle[]).map((a) => <option key={a}>{a}</option>)}
          </select>
        )}
      </div>
      <textarea className="input mt-3 min-h-24" maxLength={500} placeholder="Write your argument…" aria-label="Your argument" value={text} onChange={(e) => setText(e.target.value)} />
      <button className="btn-primary mt-2" onClick={() => void submit()} disabled={busy || !text.trim()}>Post</button>
    </div>
  )
}
