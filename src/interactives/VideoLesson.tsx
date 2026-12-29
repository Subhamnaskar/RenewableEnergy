import { useEffect, useState } from 'react'
import { pick } from '../data/types'
import type { InteractiveProps } from '../pages/LessonPage'
import StoryScene, { sceneImage } from '../components/StoryScene'

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

/** Time to read a caption when the voice is off. */
const readingMs = (text: string) => Math.max(5000, text.split(/\s+/).length * 450)

/**
 * Plays an animated story: one illustrated scene per key point, read aloud by the
 * device's own voice if the learner wants it. Set `videoUrl` on a lesson to show a real video instead.
 */
export default function VideoLesson({ level, lesson }: InteractiveProps) {
  const points = pick(lesson.points, level) ?? []
  const scenes = pick(lesson.scenes, level) ?? []
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [voice, setVoice] = useState(canSpeak)
  const last = i === points.length - 1
  const text = points[i] ?? ''

  useEffect(() => {
    if (!playing || !text) return
    let live = true
    let timer = 0
    const advance = () => {
      if (!live) return
      if (last) setPlaying(false)
      else setI(i + 1)
    }
    if (voice && canSpeak) {
      const say = new SpeechSynthesisUtterance(text)
      say.lang = 'en-IN'
      say.rate = level === 'junior' ? 0.85 : 0.95
      say.onend = () => {
        timer = window.setTimeout(advance, 700)
      }
      // No voice on this device: carry on at reading speed.
      say.onerror = () => {
        if (live) timer = window.setTimeout(advance, readingMs(text))
      }
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(say)
    } else {
      timer = window.setTimeout(advance, readingMs(text))
    }
    return () => {
      live = false
      window.clearTimeout(timer)
      if (canSpeak) window.speechSynthesis.cancel()
    }
  }, [playing, voice, i, last, text, level])

  // Load the next picture early so it is ready when its turn comes.
  const nextScene = scenes[i + 1]
  useEffect(() => {
    if (nextScene) new Image().src = sceneImage(nextScene)
  }, [nextScene])

  const toggle = () => {
    if (!playing && last) setI(0)
    setPlaying(!playing)
  }

  if (lesson.videoUrl) {
    return (
      <div className="space-y-4">
        {lesson.videoUrl.endsWith('.mp4') ? (
          <video src={lesson.videoUrl} controls className="aspect-video w-full rounded-2xl bg-black" />
        ) : (
          <iframe src={lesson.videoUrl} title={lesson.title} allowFullScreen className="aspect-video w-full rounded-2xl bg-black" />
        )}
        <KeyPoints points={points} />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="card overflow-hidden">
        <div className="relative">
          {scenes[i] && <StoryScene key={scenes[i]} id={scenes[i]} playing={playing} />}
          {!playing && (
            <button onClick={toggle} aria-label={last ? 'Play the story again' : 'Play the story'} className="absolute inset-0 grid place-items-center bg-[#050a17]/35">
              <span className="btn-sun text-lg">{last ? '↺ Play again' : i === 0 ? '▶ Play the story' : '▶ Keep going'}</span>
            </button>
          )}
        </div>
        <div className="p-5">
          <p className="min-h-20 text-lg font-semibold sm:text-xl">{text}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button className="btn-ghost" disabled={i === 0} onClick={() => setI(i - 1)}>← Back</button>
            <button className="btn-sun" onClick={toggle}>{playing ? '⏸ Pause' : '▶ Play'}</button>
            <button className="btn-ghost" disabled={last} onClick={() => setI(i + 1)}>Next →</button>
            {canSpeak && (
              <button className="btn-ghost" aria-pressed={voice} onClick={() => setVoice(!voice)}>{voice ? '🔊 Voice on' : '🔇 Voice off'}</button>
            )}
            <span className="ml-auto text-sm font-bold text-muted">{i + 1} / {points.length}</span>
          </div>
        </div>
      </div>
      <KeyPoints points={points} />
    </div>
  )
}

function KeyPoints({ points }: { points: string[] }) {
  return (
    <details className="card p-5">
      <summary className="cursor-pointer text-xl font-bold">Key points to remember</summary>
      <ol className="mt-3 list-decimal space-y-2 pl-6">
        {points.map((pt) => <li key={pt}>{pt}</li>)}
      </ol>
    </details>
  )
}
