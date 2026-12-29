import { useState } from 'react'
import type { Level } from '../data/types'

export type Side = 'for' | 'against'
export type Angle = 'Cost' | 'Grid' | 'Fairness' | 'Planet'

export interface ForumReply {
  id: string
  author: string
  text: string
  mine: boolean
  canDelete?: boolean
}
export interface ForumPost {
  id: string
  author: string
  side: Side
  angle: Angle
  text: string
  mine: boolean
  canDelete?: boolean
  replies: ForumReply[]
}

interface Props {
  posts: ForumPost[]
  level: Level
  /** Return true once the reply is saved. */
  onReply?: (postId: string, text: string) => Promise<boolean>
  onDelete?: (kind: 'post' | 'reply', id: string) => void
}

/** The list of arguments and replies, shared by the lesson and the teacher's page. */
export default function ForumBoard({ posts, level, onReply, onDelete }: Props) {
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)

  const send = async (id: string) => {
    if (!onReply || !reply.trim()) return
    setBusy(true)
    if (await onReply(id, reply.trim())) {
      setReply('')
      setReplyTo(null)
    }
    setBusy(false)
  }
  const del = (kind: 'post' | 'reply', id: string) => (
    <button className="ml-auto text-sm font-bold text-red-700 hover:underline" onClick={() => confirm(`Delete this ${kind}? This can't be undone.`) && onDelete?.(kind, id)}>Delete</button>
  )

  return (
    <div className="space-y-3">
      {posts.map((p) => (
        <div key={p.id} className={`card border-l-4 p-4 ${p.side === 'for' ? 'border-l-leaf-500' : 'border-l-sun-500'}`}>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <strong>{p.author}{p.mine && ' (you)'}</strong>
            <span className={`chip ${p.side === 'for' ? 'bg-leaf-100 text-leaf-700' : 'bg-sun-100'}`}>{p.side === 'for' ? '👍 For' : '👎 Against'}</span>
            {level !== 'junior' && <span className="chip bg-black/5">{p.angle}</span>}
            {onDelete && p.canDelete && del('post', p.id)}
          </div>
          <p className="mt-1 break-words whitespace-pre-wrap">{p.text}</p>
          {p.replies.map((r) => (
            <div key={r.id} className="mt-2 ml-4 flex gap-2 rounded-xl bg-black/[0.03] p-2 text-sm">
              <p className="min-w-0 break-words"><strong>{r.author}:</strong> {r.text}</p>
              {onDelete && r.canDelete && del('reply', r.id)}
            </div>
          ))}
          {onReply &&
            (replyTo === p.id ? (
              <form className="mt-2 ml-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); void send(p.id) }}>
                <input className="input" value={reply} maxLength={300} onChange={(e) => setReply(e.target.value)} placeholder="Your reply…" aria-label="Your reply" autoFocus />
                <button className="btn-primary" disabled={busy || !reply.trim()}>Send</button>
              </form>
            ) : (
              <button className="mt-2 text-sm font-bold text-leaf-700 hover:underline" onClick={() => { setReplyTo(p.id); setReply('') }}>↩ Reply</button>
            ))}
        </div>
      ))}
    </div>
  )
}
