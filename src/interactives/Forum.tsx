import { useEffect, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { useProgress } from '../lib/progress'

type Side = 'for' | 'against'
type Angle = 'Cost' | 'Grid' | 'Fairness' | 'Planet'

interface Post {
  id: string
  author: string
  side: Side
  angle: Angle
  text: string
  replies: { author: string; text: string }[]
  sample?: boolean
}

const KEY = 'yee-forum-7.5'
const SAMPLES: Post[] = [
  { id: 's1', author: 'Meera (sample)', side: 'for', angle: 'Planet', text: 'New buildings last 50+ years. If they don\'t have solar now, we lose decades of clean power.', replies: [], sample: true },
  { id: 's2', author: 'Arjun (sample)', side: 'against', angle: 'Cost', text: 'It makes new homes more expensive, which is hard for poorer families.', replies: [{ author: 'Zoya (sample)', text: 'But subsidies and lower bills could pay it back in about 5 years.' }], sample: true },
  { id: 's3', author: 'Kabir (sample)', side: 'against', angle: 'Grid', text: 'If everyone sends power at noon, the local grid might not cope without upgrades.', replies: [], sample: true },
]

function load(): Post[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : SAMPLES
  } catch {
    return SAMPLES
  }
}

export default function Forum({ level }: InteractiveProps) {
  const { name } = useProgress()
  const [posts, setPosts] = useState<Post[]>(load)
  const [side, setSide] = useState<Side>('for')
  const [angle, setAngle] = useState<Angle>('Cost')
  const [text, setText] = useState('')
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [reply, setReply] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(posts))
    } catch {
      /* ignore */
    }
  }, [posts])

  const me = name || 'Me'
  const mine = posts.filter((p) => p.author === me)
  const myReplies = posts.flatMap((p) => p.replies).filter((r) => r.author === me).length
  const hasFor = mine.some((p) => p.side === 'for')
  const hasAgainst = mine.some((p) => p.side === 'against')

  const submit = () => {
    if (!text.trim()) return
    setPosts((ps) => [{ id: String(Date.now()), author: me, side, angle, text: text.trim(), replies: [] }, ...ps])
    setText('')
  }
  const sendReply = (id: string) => {
    if (!reply.trim()) return
    setPosts((ps) => ps.map((p) => (p.id === id ? { ...p, replies: [...p.replies, { author: me, text: reply.trim() }] } : p)))
    setReply('')
    setReplyTo(null)
  }

  return (
    <div className="space-y-4">
      <div className="card bg-sky-100 p-5">
        <h2 className="text-2xl font-bold">💬 "Should rooftop solar be mandatory for new buildings?"</h2>
        <p className="mt-1">
          {level === 'junior'
            ? 'Should every new house have to put solar panels on its roof? Share one reason why yes, and one reason why no.'
            : 'Post one argument for and one against, citing a cost, a grid or a fairness point. Then reply to two classmates.'}
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold">
          <span className={`chip py-1 ${hasFor ? 'bg-leaf-100 text-leaf-700' : 'bg-white'}`}>{hasFor ? '✓' : '○'} One argument for</span>
          <span className={`chip py-1 ${hasAgainst ? 'bg-leaf-100 text-leaf-700' : 'bg-white'}`}>{hasAgainst ? '✓' : '○'} One argument against</span>
          {level !== 'junior' && <span className={`chip py-1 ${myReplies >= 2 ? 'bg-leaf-100 text-leaf-700' : 'bg-white'}`}>{myReplies >= 2 ? '✓' : '○'} Two replies ({myReplies}/2)</span>}
        </div>
      </div>

      <div className="card p-5">
        <div className="flex flex-wrap gap-2">
          <button className={`btn border-2 ${side === 'for' ? 'border-leaf-500 bg-leaf-50' : 'border-black/10 bg-white'}`} onClick={() => setSide('for')}>👍 For</button>
          <button className={`btn border-2 ${side === 'against' ? 'border-sun-500 bg-sun-100' : 'border-black/10 bg-white'}`} onClick={() => setSide('against')}>👎 Against</button>
          {level !== 'junior' && (
            <select className="input w-auto" value={angle} onChange={(e) => setAngle(e.target.value as Angle)} aria-label="Type of point">
              {(['Cost', 'Grid', 'Fairness', 'Planet'] as Angle[]).map((a) => <option key={a}>{a}</option>)}
            </select>
          )}
        </div>
        <textarea className="input mt-3 min-h-24" maxLength={500} placeholder="Write your argument…" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary mt-2" onClick={submit} disabled={!text.trim()}>Post</button>
      </div>

      <div className="space-y-3">
        {posts.map((p) => (
          <div key={p.id} className={`card border-l-4 p-4 ${p.side === 'for' ? 'border-l-leaf-500' : 'border-l-sun-500'}`}>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <strong>{p.author}</strong>
              <span className={`chip ${p.side === 'for' ? 'bg-leaf-100 text-leaf-700' : 'bg-sun-100'}`}>{p.side === 'for' ? '👍 For' : '👎 Against'}</span>
              {level !== 'junior' && <span className="chip bg-black/5">{p.angle}</span>}
            </div>
            <p className="mt-1">{p.text}</p>
            {p.replies.map((r, k) => (
              <p key={k} className="mt-2 ml-4 rounded-xl bg-black/[0.03] p-2 text-sm"><strong>{r.author}:</strong> {r.text}</p>
            ))}
            {replyTo === p.id ? (
              <div className="mt-2 ml-4 flex gap-2">
                <input className="input" value={reply} maxLength={300} onChange={(e) => setReply(e.target.value)} placeholder="Your reply…" />
                <button className="btn-primary" onClick={() => sendReply(p.id)}>Send</button>
              </div>
            ) : (
              <button className="mt-2 text-sm font-bold text-leaf-700 hover:underline" onClick={() => { setReplyTo(p.id); setReply('') }}>↩ Reply</button>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted">Posts are saved on this device for now. A shared class forum, where the instructor can sum up the strongest points, needs accounts (planned with Firebase).</p>
    </div>
  )
}
