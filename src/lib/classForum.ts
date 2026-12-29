import { useCallback, useEffect, useState } from 'react'
import type { ForumPost } from '../components/ForumBoard'
import { api, errorText } from './api'

interface ForumData {
  open: boolean
  summary: string
  posts: ForumPost[]
}

/** The shared forum for one class. Students leave out the id; teachers pass one of their classes. */
export function useClassForum(enabled: boolean, classId?: number) {
  const [data, setData] = useState<ForumData | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      setData(await api<ForumData>('GET', `forum${classId ? `?class=${classId}` : ''}`))
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }, [classId])

  // Refresh while the page is open and visible.
  useEffect(() => {
    if (!enabled) return
    void load()
    const t = window.setInterval(() => document.visibilityState === 'visible' && void load(), 30_000)
    return () => window.clearInterval(t)
  }, [enabled, load])

  const act = async (fn: () => Promise<unknown>) => {
    try {
      await fn()
      await load()
      return true
    } catch (e) {
      setError(errorText(e))
      return false
    }
  }

  return {
    data,
    error,
    reload: load,
    post: (body: { side: string; angle: string; text: string }) => act(() => api('POST', 'forum', body)),
    reply: (id: string, text: string) => act(() => api('POST', `forum/${id}/replies`, { text })),
    remove: (kind: 'post' | 'reply', id: string) => void act(() => api('DELETE', `${kind === 'post' ? 'forum' : 'replies'}/${id}`)),
  }
}
