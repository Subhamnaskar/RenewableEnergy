import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Lesson, Level } from '../data/types'
import { useAccount } from '../lib/account'
import { api, errorText } from '../lib/api'
import { useSettings } from '../lib/settings'
import Icon from './Icon'

interface Turn {
  role: 'user' | 'assistant'
  content: string
  care?: boolean
}
const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window
const MAX = 400

const IDEAS: Record<Level, string[]> = {
  junior: ['Explain this lesson in easy words', 'Tell me a fun fact about this', 'Ask me an easy question'],
  middle: ['Explain this lesson simply', 'Give me an example from India', 'Ask me a practice question'],
  senior: ['Sum up this lesson in 3 points', 'Give me an example from India', 'Give me a practice problem'],
}

/** "Ask Eco": the AI study helper on lesson pages. The chat lives only in this window and is gone after the lesson. */
export default function AskHelper({ lesson, level }: { lesson: Lesson; level: Level }) {
  const { user } = useAccount()
  const { settings } = useSettings()
  const [open, setOpen] = useState(false)
  const [turns, setTurns] = useState<Turn[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [left, setLeft] = useState<number | null>(null)
  const end = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const opener = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [turns, busy, error])
  useEffect(() => () => {
    if (canSpeak) window.speechSynthesis.cancel()
  }, [])

  const admin = user?.role === 'admin'
  if (!user || (!settings.ai && !admin)) return null

  const close = () => {
    setOpen(false)
    if (canSpeak) window.speechSynthesis.cancel()
    requestAnimationFrame(() => opener.current?.focus())
  }

  const ask = async (question: string) => {
    const q = question.trim()
    if (!q || busy) return
    const asked: Turn[] = [...turns, { role: 'user', content: q }]
    setTurns(asked)
    setText('')
    setError('')
    setBusy(true)
    try {
      // The first answer of the day can take half a minute while the AI starts.
      const r = await api<{ text: string; kind: string; left: number }>('POST', 'ai/ask', { lesson: lesson.id, level, messages: asked.map(({ role, content }) => ({ role, content })) }, false, 60_000)
      setTurns([...asked, { role: 'assistant', content: r.text, care: r.kind === 'care' }])
      setLeft(r.left)
    } catch (e) {
      // Put the question back so it can be sent again.
      setTurns(turns)
      setText(q)
      setError(errorText(e))
    } finally {
      setBusy(false)
      input.current?.focus()
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    void ask(text)
  }

  const speak = (t: string) => {
    const say = new SpeechSynthesisUtterance(t)
    say.lang = /[\u0900-\u097f]/.test(t) ? 'hi-IN' : 'en-IN'
    say.rate = level === 'junior' ? 0.85 : 0.95
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(say)
  }

  if (!open)
    return (
      <>
        {/* Room to scroll the lesson's last button clear of this one. */}
        <div className="h-20 print:hidden" aria-hidden />
        <button ref={opener} onClick={() => setOpen(true)} className="fixed right-4 bottom-20 z-20 flex items-center gap-2 rounded-full border-[1.5px] border-cyan bg-[#04245c] py-1.5 pr-4 pl-1.5 font-bold shadow-[0_0_18px_-2px_#0a9cff] hover:brightness-125 lg:bottom-6 print:hidden">
          <img src="/ui/robot.webp" alt="" className="h-10 w-10 rounded-full" /> Ask Eco
        </button>
      </>
    )

  return (
    <section
      role="dialog"
      aria-label="Ask Eco, the AI study helper"
      onKeyDown={(e) => e.key === 'Escape' && close()}
      className="fixed inset-x-2 top-3 bottom-2 z-40 flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-cyan bg-[#03102b] shadow-[0_0_30px_-4px_#0a9cff] sm:top-auto sm:left-auto sm:h-[min(38rem,calc(100dvh-2rem))] sm:w-96 lg:right-6 lg:bottom-6 print:hidden"
    >
      <header className="flex items-center gap-3 border-b border-black/10 p-3">
        <img src="/ui/robot.webp" alt="" className="h-10 w-10 rounded-full" />
        <div className="min-w-0 flex-1 leading-tight">
          <h2 className="font-bold">Eco, your study helper</h2>
          <p className="text-xs text-muted">I'm an AI, not a person. I can make mistakes.</p>
        </div>
        <button className="grid h-10 w-10 place-items-center rounded-lg hover:bg-black/10" aria-label="Close Eco" onClick={close}><Icon name="close" /></button>
      </header>
      {admin && !settings.ai && <p className="bg-sun-100 px-3 py-2 text-sm font-semibold">Only you can see this. Turn it on for everyone in Control Panel → Website.</p>}

      <div className="flex-1 space-y-3 overflow-y-auto p-3" role="log" aria-live="polite">
        {!turns.length && (
          <div className="space-y-3">
            <p>Hi! Ask me anything about <strong>{lesson.title}</strong>, or tap one of these:</p>
            {IDEAS[level].map((i) => <button key={i} disabled={busy} className="block w-full rounded-xl border border-black/15 px-3 py-2 text-left font-semibold hover:bg-black/5" onClick={() => void ask(i)}>{i}</button>)}
            <p className="text-sm text-muted">🔒 Don't type your real name, phone number, address or passwords.</p>
          </div>
        )}
        {turns.map((t, k) =>
          t.role === 'user' ? (
            <p key={k} className="ml-8 rounded-2xl rounded-br-sm bg-[#0b4fc4] px-3 py-2 break-words whitespace-pre-wrap"><span className="sr-only">You: </span>{t.content}</p>
          ) : (
            <div key={k} className={`mr-4 rounded-2xl rounded-bl-sm px-3 py-2 ${t.care ? 'border border-sun-300 bg-sun-100' : 'bg-black/8'}`}>
              <p className="break-words whitespace-pre-wrap"><span className="sr-only">Eco: </span>{t.content}</p>
              {canSpeak && <button className="mt-1 text-sm font-bold text-leaf-700 hover:underline" onClick={() => speak(t.content)}>🔊 Read to me</button>}
            </div>
          ),
        )}
        {busy && <p className="animate-pulse font-semibold text-muted">Eco is thinking…</p>}
        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 font-semibold text-red-700">{error}</p>}
        <div ref={end} />
      </div>

      <form className="border-t border-black/10 p-3" onSubmit={submit}>
        <div className="flex items-end gap-2">
          <textarea
            ref={input}
            className="input max-h-28 min-h-12 flex-1 resize-none"
            rows={1}
            maxLength={MAX}
            aria-label="Your question"
            placeholder="Type your question"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
              e.preventDefault()
              void ask(text)
            }}
          />
          <button className="btn-primary h-12 px-4" disabled={busy || !text.trim()} aria-label="Send"><Icon name="up" /></button>
        </div>
        <p className="mt-2 text-xs text-muted">{left === null ? 'Check important facts with your teacher.' : `${left} ${left === 1 ? 'question' : 'questions'} left today. Check important facts with your teacher.`}</p>
      </form>
    </section>
  )
}
