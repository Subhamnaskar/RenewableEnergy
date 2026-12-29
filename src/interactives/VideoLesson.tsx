import { useState } from 'react'
import { pick } from '../data/types'
import type { InteractiveProps } from '../pages/LessonPage'

/**
 * Video lesson. Until the real videos are recorded, it shows a placeholder frame
 * and the key points as story cards. Set `videoUrl` on a lesson to play the real one.
 */
export default function VideoLesson({ level, lesson }: InteractiveProps) {
  const points = pick(lesson.points, level) ?? []
  const [seen, setSeen] = useState(0)

  return (
    <div className="space-y-4">
      {lesson.videoUrl ? (
        lesson.videoUrl.endsWith('.mp4') ? (
          <video src={lesson.videoUrl} controls className="aspect-video w-full rounded-2xl bg-black" />
        ) : (
          <iframe src={lesson.videoUrl} title={lesson.title} allowFullScreen className="aspect-video w-full rounded-2xl bg-black" />
        )
      ) : (
        <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-leaf-700 to-sky-700 text-white">
          <div className="text-center">
            <div className="text-6xl">🎬</div>
            <div className="mt-2 font-display text-2xl font-bold">Video coming soon</div>
            <div className="text-white/80">{lesson.minutes} min · Read the story cards below for now</div>
          </div>
        </div>
      )}

      <div className="card p-5">
        <h2 className="text-xl font-bold">Key points</h2>
        <ol className="mt-3 space-y-2">
          {points.slice(0, seen + 1).map((pt, k) => (
            <li key={k} className="pop flex gap-3 rounded-xl bg-black/[0.03] p-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-leaf-500 text-sm font-bold text-white">{k + 1}</span>
              <span className="text-lg">{pt}</span>
            </li>
          ))}
        </ol>
        {seen < points.length - 1 && (
          <button className="btn-sun mt-4" onClick={() => setSeen(seen + 1)}>
            Show next point ({seen + 1}/{points.length})
          </button>
        )}
      </div>
    </div>
  )
}
