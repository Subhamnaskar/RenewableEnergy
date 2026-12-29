import { useState } from 'react'
import { Sky, Stars } from '@react-three/drei'
import type { InteractiveProps } from '../pages/LessonPage'
import Scene3D, { Ground, Tree } from '../three/Scene3D'
import SolarHouse, { HOUSE_PARTS, type HousePart } from '../three/SolarHouse'
import RooftopDiagram, { PARTS, type PartInfo } from './RooftopDiagram'
import SolarHomePicture, { PICTURE_PARTS } from './SolarHomePicture'
import { formatHour, homeDemand, solarOutput, sunHeight, sunPosition, SYSTEM_KW } from '../lib/solarDay'
import { shuffle } from '../data/quizzes'

export default function Rooftop3D(props: InteractiveProps) {
  const { level } = props
  const [view, setView] = useState<'picture' | '3d'>('picture')
  const parts: PartInfo[] = view === 'picture' ? PICTURE_PARTS : PARTS
  const [hour, setHour] = useState(12)
  const [cloudy, setCloudy] = useState(false)
  const [active, setActive] = useState('panels')
  const [seen, setSeen] = useState<Set<string>>(new Set(['panels']))
  const [quiz, setQuiz] = useState<{ order: string[]; i: number; misses: number; score: number; msg: string | null } | null>(null)

  const sun = sunPosition(hour)
  const h = sunHeight(hour)
  const night = h <= 0.02
  const solar = solarOutput(hour, cloudy)
  const home = homeDemand(hour)
  const net = solar - home

  const change = (v: 'picture' | '3d') => {
    setView(v)
    setQuiz(null)
    setActive('panels')
    setSeen(new Set(['panels']))
  }

  const pick = (p: string) => {
    if (quiz) {
      if (quiz.i >= quiz.order.length) return
      if (p === quiz.order[quiz.i]) {
        setQuiz({ ...quiz, i: quiz.i + 1, score: quiz.score + (quiz.misses ? 0 : 1), misses: 0, msg: null })
      } else {
        setQuiz({ ...quiz, misses: quiz.misses + 1, msg: `That's the ${parts.find((x) => x.id === p)!.name.toLowerCase()}. Try again!` })
      }
      return
    }
    setActive(p)
    setSeen((s) => new Set(s).add(p))
  }

  const info = parts.find((x) => x.id === active)!
  const target = quiz && quiz.i < quiz.order.length ? parts.find((x) => x.id === quiz.order[quiz.i])! : null

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className={`btn ${!quiz ? 'bg-leaf-600 text-white' : 'bg-black/5'}`} onClick={() => setQuiz(null)}>🔍 Explore</button>
        <button
          className={`btn ${quiz ? 'bg-leaf-600 text-white' : 'bg-black/5'}`}
          onClick={() => setQuiz({ order: shuffle(parts.map((x) => x.id).filter((x) => x !== 'dc')), i: 0, misses: 0, score: 0, msg: null })}
        >
          🎯 Find the part
        </button>
        <div className="flex gap-2 sm:ml-auto" role="group" aria-label="View">
          <button className={`btn ${view === 'picture' ? 'bg-leaf-600 text-white' : 'bg-black/5'}`} aria-pressed={view === 'picture'} onClick={() => view !== 'picture' && change('picture')}>🖼️ Picture</button>
          <button className={`btn ${view === '3d' ? 'bg-leaf-600 text-white' : 'bg-black/5'}`} aria-pressed={view === '3d'} onClick={() => view !== '3d' && change('3d')}>🧊 Turn it in 3D</button>
        </div>
      </div>

      {quiz && (
        <div className="card p-4 text-lg" role="status">
          {target ? (
            <>
              Tap the <strong>{target.emoji} {target.name}</strong>
              <span className="ml-2 text-sm text-muted">({quiz.i + 1}/{quiz.order.length})</span>
              {quiz.msg && <div className="pop mt-1 text-base font-bold text-sun-500">{quiz.msg}</div>}
            </>
          ) : (
            <span className="pop font-bold">🏆 You found all {quiz.order.length} parts! {quiz.score} on the first try.</span>
          )}
        </div>
      )}

      {view === 'picture' ? (
        <SolarHomePicture light={h} cloudy={cloudy} night={night} solar={solar} home={home} active={quiz ? null : active} seen={seen} quiz={!!quiz} onPick={pick} />
      ) : (
        <Scene3D
          sun={null}
          camera={[13, 8, 15]}
          target={[2.5, 2.2, 0]}
          background={night ? '#0f172a' : undefined}
          fallback={<RooftopDiagram {...props} />}
          labels={HOUSE_PARTS.map((p, k) => {
            const part = PARTS.find((x) => x.id === p)!
            return {
              id: `h-${p}`,
              text: quiz ? '?' : String(k + 1),
              title: quiz ? 'Mystery part' : part.name,
              active: !quiz && p === active,
              seen: !quiz && seen.has(p),
              onClick: () => pick(p),
            }
          })}
        >
          {night ? <Stars radius={80} depth={30} count={1500} factor={3} fade /> : <Sky sunPosition={sun} turbidity={cloudy ? 14 : 6} rayleigh={cloudy ? 3 : 1.2} />}
          <hemisphereLight args={[night ? '#334155' : '#dff1ff', '#3f6b4a', night ? 0.35 : 0.5 + h * 0.5]} />
          <directionalLight
            position={sun}
            intensity={night ? 0 : (cloudy ? 0.6 : 2.4) * h + 0.2}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-16}
            shadow-camera-right={16}
            shadow-camera-top={16}
            shadow-camera-bottom={-16}
          />
          {night && <directionalLight position={[-10, 12, 6]} intensity={0.25} color="#93c5fd" />}
          <Ground size={70} color={night ? '#1f4d33' : '#7fd09a'} />
          <SolarHouse
            active={quiz ? null : (active as HousePart)}
            onPick={pick}
            labels
            solarKw={solar}
            homeKw={home}
            night={night}
          />
          <Tree position={[-5, 0, -3]} scale={1.3} />
          <Tree position={[-6.5, 0, 1]} />
          <Tree position={[6, 0, -4]} scale={1.1} />
        </Scene3D>
      )}

      {/* time of day */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="min-w-64 flex-1">
            <span className="font-bold">{night ? '🌙' : '☀️'} Time of day: {formatHour(hour)}</span>
            <input type="range" min={5} max={21} step={0.25} value={hour} onChange={(e) => setHour(Number(e.target.value))} className="w-full accent-sun-500" />
          </label>
          <button className={cloudy ? 'btn-primary' : 'btn-ghost'} onClick={() => setCloudy(!cloudy)}>☁️ {cloudy ? 'Cloudy' : 'Clear sky'}</button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Meter label="Solar panels make" value={solar} max={SYSTEM_KW} color="#f59e0b" />
          <Meter label="Home is using" value={home} max={SYSTEM_KW} color="#64748b" />
          <div className={`rounded-xl p-3 ${net > 0.05 ? 'bg-leaf-100' : 'bg-sky-100'}`}>
            <div className="text-sm font-bold text-muted">Net meter</div>
            <div className="font-display text-xl font-bold">
              {net > 0.05 ? `⬆️ Sending ${net.toFixed(1)} kW to grid` : `⬇️ Taking ${(-net).toFixed(1)} kW from grid`}
            </div>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">
          {level === 'junior'
            ? 'Yellow dots show solar electricity. Green dots go out to the grid. Blue dots come in from the grid.'
            : level === 'middle'
              ? 'Move the time slider: at noon the home sends extra power to the grid; in the evening it takes power back. The net meter counts both.'
              : 'Notice the mismatch: solar peaks at noon but home demand peaks in the evening. This gap is why storage and the grid matter. More in Module 5.'}
        </p>
      </div>

      {!quiz && (
        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <div className="card pop p-5" key={info.id}>
            <div className="text-4xl">{info.emoji}</div>
            <h2 className="text-2xl font-bold">{info.name}</h2>
            <p className="mt-1 text-lg">{info.text[level]}</p>
            {view === 'picture' && <p className="mt-3 text-sm text-muted">Want to see the net meter and the frame that holds the panels? Press “Turn it in 3D”.</p>}
          </div>
          <div className="card p-4">
            <div className="text-sm font-bold text-muted">Parts explored</div>
            <div className="font-display text-3xl font-extrabold">{seen.size}/6</div>
            <div className="mt-2 flex flex-wrap gap-1">
              {parts.map((p, k) => (
                <button key={p.id} onClick={() => pick(p.id)} className={`chip py-1 ${seen.has(p.id) ? 'bg-leaf-100 text-leaf-700' : 'bg-black/5'}`}>
                  {k + 1}. {p.name.split(' (')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Meter({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div className="rounded-xl bg-black/[0.03] p-3">
      <div className="text-sm font-bold text-muted">{label}</div>
      <div className="font-display text-2xl font-extrabold">{value.toFixed(1)} kW</div>
      <div className="mt-1 h-2 rounded-full bg-black/10">
        <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
      </div>
    </div>
  )
}
