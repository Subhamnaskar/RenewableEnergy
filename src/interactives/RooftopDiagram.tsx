import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import type { Level } from '../data/types'
import { shuffle } from '../data/quizzes'

type PartId = 'panels' | 'mount' | 'inverter' | 'board' | 'meter' | 'grid'

export interface PartInfo {
  id: string
  name: string
  emoji: string
  text: Record<Level, string>
}

export const PARTS: { id: PartId; name: string; emoji: string; x: number; y: number; text: Record<Level, string> }[] = [
  {
    id: 'panels', name: 'Solar panels', emoji: '🔆', x: 262, y: 128,
    text: {
      junior: 'They catch sunlight and turn it into electricity.',
      middle: 'Many solar cells joined together. They make DC electricity whenever light falls on them.',
      senior: 'PV modules wired in strings. Output depends on irradiance, temperature, tilt and shading; a 1 kW array makes roughly 4 units a day in a sunny place.',
    },
  },
  {
    id: 'mount', name: 'Mounting structure', emoji: '🔩', x: 214, y: 182,
    text: {
      junior: 'A strong metal frame that holds the panels tight, even in storms.',
      middle: 'A metal frame that holds the panels at the best angle to face the sun.',
      senior: 'Galvanised steel or aluminium frame set at a tilt close to the site\'s latitude and facing south in India, designed for local wind loads.',
    },
  },
  {
    id: 'inverter', name: 'Inverter', emoji: '🔁', x: 246, y: 235,
    text: {
      junior: 'It changes the panels\' electricity into the kind our home uses.',
      middle: 'Changes DC (one-way current) from the panels into AC (back-and-forth current), which our homes and the grid use.',
      senior: 'Converts DC to grid-synchronised AC, tracks the maximum power point, and shuts down if the grid fails (anti-islanding) to protect line workers.',
    },
  },
  {
    id: 'board', name: 'Home (distribution board)', emoji: '🏠', x: 350, y: 250,
    text: {
      junior: 'Sends the electricity to the lights, fans and TV in the home.',
      middle: 'The distribution board sends power to every circuit in the building. Solar power gets used here first.',
      senior: 'The building\'s distribution board with MCBs. Solar power is consumed on site first ("self-consumption"); only the surplus flows out.',
    },
  },
  {
    id: 'meter', name: 'Net meter', emoji: '📟', x: 440, y: 246,
    text: {
      junior: 'A special counter that keeps track of electricity going out to the grid and coming in from it.',
      middle: 'A two-way meter. It counts units sent to the grid and units taken from it. You pay only for the difference: the "net".',
      senior: 'A bi-directional meter that records import and export separately. The DISCOM bills the net units under the state\'s net-metering rules.',
    },
  },
  {
    id: 'grid', name: 'Grid', emoji: '🗼', x: 545, y: 160,
    text: {
      junior: 'The big network of wires that connects everyone\'s homes to power stations.',
      middle: 'Takes your extra solar power in the day and gives you power at night, like a giant shared battery.',
      senior: 'The distribution network. In an on-grid system, the grid absorbs surplus export and supplies demand when solar falls short. No battery is needed.',
    },
  },
]

export default function RooftopDiagram({ level }: InteractiveProps) {
  const [active, setActive] = useState<PartId>('panels')
  const [day, setDay] = useState(true)
  const [explored, setExplored] = useState<Set<PartId>>(new Set(['panels']))
  const [quiz, setQuiz] = useState<{ order: PartId[]; i: number; feedback: string | null; score: number } | null>(null)

  const select = (id: PartId) => {
    if (quiz) {
      const target = quiz.order[quiz.i]
      if (id === target) {
        const nextI = quiz.i + 1
        setQuiz({ ...quiz, i: nextI, score: quiz.score + (quiz.feedback ? 0 : 1), feedback: null })
      } else {
        setQuiz({ ...quiz, feedback: `That's the ${PARTS.find((p) => p.id === id)!.name.toLowerCase()}. Try again!` })
      }
      return
    }
    setActive(id)
    setExplored((s) => new Set(s).add(id))
  }

  const a = PARTS.find((p) => p.id === active)!
  const quizDone = quiz && quiz.i >= quiz.order.length
  const target = quiz && !quizDone ? PARTS.find((p) => p.id === quiz.order[quiz.i])! : null

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className={`btn ${!quiz ? 'bg-leaf-600 text-white' : 'bg-black/5'}`} onClick={() => setQuiz(null)}>🔍 Explore</button>
        <button
          className={`btn ${quiz ? 'bg-leaf-600 text-white' : 'bg-black/5'}`}
          onClick={() => setQuiz({ order: shuffle(PARTS.map((p) => p.id)), i: 0, feedback: null, score: 0 })}
        >
          🎯 Find the part
        </button>
        {!quiz && (
          <button className="btn-ghost ml-auto" onClick={() => setDay(!day)}>
            {day ? '🌙 Switch to night' : '☀️ Switch to day'}
          </button>
        )}
      </div>

      {quiz && (
        <div className="card p-4 text-lg" role="status">
          {quizDone ? (
            <span className="pop font-bold">🏆 You found all 6 parts! {quiz.score} on the first try.</span>
          ) : (
            <>
              Tap the <strong>{target!.emoji} {target!.name}</strong>
              <span className="ml-2 text-sm text-muted">({quiz.i + 1}/6)</span>
              {quiz.feedback && <div className="pop mt-1 text-base text-sun-500 font-bold">{quiz.feedback}</div>}
            </>
          )}
        </div>
      )}

      <div className="card overflow-hidden p-0">
        <svg viewBox="0 0 600 340" className="w-full" style={{ background: day ? '#dff1ff' : '#1e293b', transition: 'background 0.5s' }} role="img" aria-label="On-grid rooftop solar system with six parts">
          {day ? <circle cx="70" cy="60" r="28" fill="#fbbf24" /> : <circle cx="70" cy="60" r="20" fill="#f8fafc" />}
          <rect y="320" width="600" height="20" fill={day ? '#7fd09a' : '#14532d'} />
          {/* house */}
          <rect x="200" y="190" width="220" height="130" fill="#fff7e6" stroke="#d6b98a" strokeWidth="2" />
          <path d="M180 192 L310 110 L440 192 Z" fill="#c2603d" />
          {/* mount + panels on left slope */}
          <g transform="translate(206 178) rotate(-32.2)">
            <rect x="4" y="-4" width="112" height="6" fill="#64748b" />
            <rect x="12" y="2" width="4" height="10" fill="#64748b" />
            <rect x="100" y="2" width="4" height="10" fill="#64748b" />
            <rect x="0" y="-22" width="120" height="18" fill={day ? '#1d4f8c' : '#0f2a4a'} stroke="#9cc9f0" strokeWidth="1.5" />
            {[1, 2, 3, 4, 5].map((k) => <line key={k} x1={k * 20} y1="-22" x2={k * 20} y2="-4" stroke="#9cc9f0" />)}
          </g>
          {/* inverter */}
          <rect x="230" y="215" width="32" height="40" rx="4" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          <text x="246" y="240" textAnchor="middle" fontSize="12" fontWeight="800" fill="#334155">~</text>
          {/* board with loads */}
          <rect x="330" y="232" width="40" height="40" rx="3" fill="#f1f5f9" stroke="#64748b" strokeWidth="2" />
          <text x="350" y="258" textAnchor="middle" fontSize="18">💡</text>
          {/* meter */}
          <rect x="425" y="228" width="30" height="36" rx="4" fill="#fff" stroke="#334155" strokeWidth="2" />
          <rect x="430" y="236" width="20" height="9" fill="#bbf7d0" />
          {/* grid pole */}
          <rect x="542" y="110" width="7" height="210" fill="#78716c" />
          <rect x="520" y="118" width="50" height="5" fill="#78716c" />
          <rect x="525" y="140" width="40" height="4" fill="#78716c" />

          {/* wires: base */}
          <g stroke="#475569" strokeWidth="3" fill="none">
            <path d="M246 160 V215" />
            <path d="M262 245 H330" />
            <path d="M370 250 H425" />
            <path d="M455 240 L545 140" />
          </g>
          {/* power flow */}
          <g stroke={day ? '#f59e0b' : '#38bdf8'} strokeWidth="4" fill="none" strokeLinecap="round">
            {day && <path d="M246 160 V215" className="flow-line" />}
            {day && <path d="M262 245 H330" className="flow-line" />}
            <path d={day ? 'M370 250 H425' : 'M425 250 H370'} className="flow-line" />
            <path d={day ? 'M455 240 L545 140' : 'M545 140 L455 240'} className="flow-line" />
          </g>

          {/* hotspots */}
          {PARTS.map((p) => {
            const isActive = !quiz && p.id === active
            const seen = explored.has(p.id)
            return (
              <g key={p.id} onClick={() => select(p.id)} className="cursor-pointer" role="button" aria-label={quiz ? 'Hidden part' : p.name}>
                <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
                <circle cx={p.x} cy={p.y} r="13" fill={isActive ? '#f59e0b' : quiz ? '#fff' : seen ? '#22a55a' : '#fff'} stroke="#1c2a24" strokeWidth="2" opacity="0.95" />
                <text x={p.x} y={p.y + 1} textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="800" fill={isActive || (!quiz && seen) ? '#fff' : '#1c2a24'}>
                  {quiz ? '?' : PARTS.indexOf(p) + 1}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {!quiz && (
        <div className="grid gap-4 md:grid-cols-[1fr_260px]">
          <div className="card pop p-5" key={a.id}>
            <div className="text-4xl">{a.emoji}</div>
            <h2 className="text-2xl font-bold">{a.name}</h2>
            <p className="mt-1 text-lg">{a.text[level]}</p>
          </div>
          <div className="card p-4">
            <div className="text-sm font-bold text-muted">{day ? '☀️ Daytime' : '🌙 Night-time'}</div>
            <p className="mt-1 text-sm">
              {day
                ? 'Panels power the home. Extra electricity flows out through the net meter to the grid.'
                : 'No sunlight, so the home takes electricity from the grid through the net meter.'}
            </p>
            <div className="mt-3 text-sm font-bold">Parts explored: {explored.size}/6</div>
          </div>
        </div>
      )}
    </div>
  )
}
