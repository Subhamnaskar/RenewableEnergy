import { lazy, Suspense, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { COURSE, MODULES } from '../data/course'
import { LEVELS, type Level } from '../data/types'
import { useAccount } from '../lib/account'
import { useProgress } from '../lib/progress'

const EnergyIsland = lazy(() => import('../three/EnergyIsland'))

export default function Home() {
  const p = useProgress()
  const navigate = useNavigate()
  const { user } = useAccount()
  const [name, setName] = useState(p.name)
  const [level, setLevel] = useState<Level | null>(p.level)

  const start = () => {
    if (!level) return
    p.setProfile(name.trim(), level)
    navigate('/course')
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-[1.05fr_1fr] md:py-16">
          <div>
            <span className="hud-tag">
              <span className="live-dot" /> Mission: Clean energy
            </span>
            <h1 className="mt-4 text-4xl font-extrabold sm:text-6xl">{COURSE.title}</h1>
            <p className="mt-4 max-w-xl text-lg text-muted">{COURSE.overview}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {p.level ? (
                <Link to="/course" className="btn-primary text-lg">
                  Continue mission{p.name ? `, ${p.name}` : ''} →
                </Link>
              ) : (
                <a href="#launch" className="btn-primary text-lg">Launch 🚀</a>
              )}
              <a href="#path" className="btn-ghost text-lg">View the path</a>
            </div>
            <dl className="mt-8 grid max-w-lg grid-cols-4 gap-2">
              {[
                ['08', 'Modules'],
                [String(MODULES.reduce((n, m) => n + m.lessons.length, 0)), 'Lessons'],
                ['10', '3D sims'],
                ['03', 'Levels'],
              ].map(([n, label]) => (
                <div key={label} className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-2 py-2 text-center">
                  <dt className="font-hud text-xl font-extrabold text-cyan-200 sm:text-2xl">{n}</dt>
                  <dd className="text-[10px] font-bold tracking-widest text-muted uppercase">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="scanline relative">
            <Suspense fallback={<HeroScene />}>
              <EnergyIsland fallback={<HeroScene />} />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Onboarding */}
      <section id="launch" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
        <div className="card relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-leaf-500/10 blur-3xl" />
          <span className="hud-tag">{p.level ? 'Profile' : 'Step 1'}</span>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{p.level ? 'Update your explorer profile' : 'Create your explorer'}</h2>
          <label className="mt-5 block max-w-sm">
            <span className="text-sm font-bold text-muted">Call sign (your first name, optional)</span>
            <input className="input mt-1" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="e.g. Asha" disabled={user?.role === 'student'} />
          </label>
          <div className="mt-6 text-sm font-bold text-muted">Choose your level</div>
          <div className="mt-2 grid gap-3 sm:grid-cols-3">
            {LEVELS.map((l) => {
              const on = level === l.id
              return (
                <button
                  key={l.id}
                  onClick={() => setLevel(l.id)}
                  className={`group relative overflow-hidden rounded-2xl border p-5 text-left transition ${
                    on
                      ? 'border-leaf-500 bg-leaf-500/10 shadow-[0_0_28px_-6px_rgba(46,242,160,0.7)]'
                      : 'border-cyan-400/20 bg-white/40 hover:border-cyan-400/60 hover:shadow-[0_0_22px_-8px_rgba(34,211,238,0.8)]'
                  }`}
                  aria-pressed={on}
                >
                  <div className="text-4xl transition group-hover:scale-110">{l.emoji}</div>
                  <div className="mt-2 font-display text-2xl font-bold">{l.name}</div>
                  <div className="font-hud text-xs tracking-widest text-leaf-500">{l.classes.toUpperCase()}</div>
                  <div className="mt-1 text-sm text-muted">{l.blurb}</div>
                  {on && <span className="absolute top-3 right-3 font-hud text-[10px] tracking-widest text-leaf-500">SELECTED</span>}
                </button>
              )
            })}
          </div>
          <button className="btn-primary mt-7 text-lg" disabled={!level} onClick={start}>
            {p.level ? 'Save and enter mission control' : 'Launch my mission'} 🚀
          </button>
        </div>
      </section>

      {/* Learning path */}
      <section id="path" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-14">
        <span className="hud-tag">Flight path</span>
        <h2 className="mt-2 text-2xl font-bold sm:text-3xl">8 modules to clean-energy expert</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((m) => (
            <div key={m.id} className="card group relative overflow-hidden p-4 transition hover:-translate-y-0.5">
              <div className="absolute inset-x-0 top-0 h-0.5" style={{ background: m.color, boxShadow: `0 0 14px 1px ${m.color}` }} />
              <div className="flex items-center justify-between">
                <span className="text-3xl transition group-hover:scale-110">{m.emoji}</span>
                <span className="font-hud text-xs tracking-widest text-muted">M{String(m.id).padStart(2, '0')}</span>
              </div>
              <div className="mt-2 font-display text-lg leading-tight font-bold">{m.title}</div>
            </div>
          ))}
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="card p-5">
            <h3 className="text-xl font-bold">Mission objectives</h3>
            <ul className="mt-3 space-y-2">
              {COURSE.outcomes.map((o) => (
                <li key={o} className="flex gap-2">
                  <span className="mt-1 h-2 w-2 shrink-0 rotate-45 bg-leaf-500 shadow-[0_0_8px_rgba(46,242,160,0.9)]" />
                  {o}
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-5">
            <h3 className="text-xl font-bold">Safety protocol 🦺</h3>
            <p className="mt-2">{COURSE.safety}</p>
            <h3 className="mt-4 text-xl font-bold">How it works</h3>
            <p className="mt-2">3D models, simulations, games, hands-on experiments and quizzes. About 1–2 hours per module.</p>
          </div>
        </div>
      </section>
    </div>
  )
}

function HeroScene() {
  return (
    <svg viewBox="0 0 400 280" className="w-full" role="img" aria-label="A sunny hill with a wind turbine and a house with solar panels">
      <circle cx="320" cy="60" r="34" fill="#fbbf24" />
      <g stroke="#fbbf24" strokeWidth="5" strokeLinecap="round">
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * Math.PI) / 4
          return <line key={i} x1={320 + Math.cos(a) * 44} y1={60 + Math.sin(a) * 44} x2={320 + Math.cos(a) * 56} y2={60 + Math.sin(a) * 56} />
        })}
      </g>
      <ellipse cx="200" cy="300" rx="320" ry="110" fill="#7fd09a" />
      <ellipse cx="60" cy="290" rx="160" ry="90" fill="#5bbf7d" />
      {/* turbine */}
      <rect x="96" y="110" width="6" height="110" fill="#e8eef0" stroke="#b8c4c8" />
      <g style={{ transformOrigin: '99px 110px', animation: 'spin-slow 4s linear infinite' }}>
        <path d="M99 110 L95 50 L103 50 Z" fill="#fff" stroke="#b8c4c8" />
        <path d="M99 110 L95 50 L103 50 Z" fill="#fff" stroke="#b8c4c8" transform="rotate(120 99 110)" />
        <path d="M99 110 L95 50 L103 50 Z" fill="#fff" stroke="#b8c4c8" transform="rotate(240 99 110)" />
      </g>
      <circle cx="99" cy="110" r="5" fill="#94a3a8" />
      {/* house */}
      <rect x="220" y="170" width="110" height="70" fill="#fff7e6" stroke="#d6b98a" />
      <path d="M205 172 L275 120 L345 172 Z" fill="#c2603d" />
      <g transform="translate(222 158) rotate(-36.6)">
        {[0, 1, 2].map((i) => (
          <rect key={i} x={i * 20} y="-12" width="19" height="12" fill="#1d5f9c" stroke="#9cc9f0" />
        ))}
      </g>
      <rect x="262" y="200" width="22" height="40" fill="#8a5a3b" />
      <rect x="296" y="190" width="22" height="20" fill="#bfe3ff" stroke="#d6b98a" />
    </svg>
  )
}
