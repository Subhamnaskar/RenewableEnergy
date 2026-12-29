import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useAccount } from '../lib/account'
import { useProgress } from '../lib/progress'
import { LEVELS } from '../data/types'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg border px-3 py-1.5 transition ${
    isActive
      ? 'border-cyan-400/60 bg-cyan-400/10 text-cyan-200 shadow-[0_0_16px_-4px_rgba(34,211,238,0.8)]'
      : 'border-transparent text-ink/80 hover:border-cyan-400/30 hover:text-ink'
  }`

export default function Layout() {
  const { name, level } = useProgress()
  const { user } = useAccount()
  const { pathname } = useLocation()
  const lv = LEVELS.find((l) => l.id === level)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-cyan-400/15 bg-paper/70 backdrop-blur-xl print:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="relative grid h-9 w-9 place-items-center rounded-xl border border-cyan-400/40 bg-cyan-400/10 shadow-[0_0_18px_-4px_rgba(34,211,238,0.9)]">
              <img src="/sun.svg" alt="" className="h-6 w-6 transition group-hover:rotate-45" />
            </span>
            <span className="leading-none">
              <span className="block font-hud text-[15px] font-extrabold tracking-[0.14em] text-ink">
                ENERGY<span className="text-leaf-500 glow-text">X</span>
              </span>
              <span className="block font-hud text-[9px] tracking-[0.32em] text-cyan-300/80">EXPLORERS</span>
            </span>
          </Link>
          <nav className="ml-auto flex items-center gap-1 text-sm font-semibold">
            {user?.role === 'teacher' && (
              <NavLink to="/teacher" className={navClass}>
                My classes
              </NavLink>
            )}
            {user && level && (
              <>
                <NavLink to="/course" className={navClass}>
                  {user?.role === 'teacher' ? 'Course' : 'My course'}
                </NavLink>
                <NavLink to="/glossary" className={(s) => `hidden sm:block ${navClass(s)}`}>
                  Glossary
                </NavLink>
                <NavLink to="/profile" aria-label="My profile" className={(s) => `flex items-center gap-1.5 ${navClass(s)}`}>
                  <span aria-hidden>{lv?.emoji}</span>
                  <span className="hidden max-w-28 truncate sm:inline">{name || 'Explorer'}</span>
                </NavLink>
              </>
            )}
            {!user && (
              <NavLink to="/login" className={navClass}>
                Sign in
              </NavLink>
            )}
          </nav>
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-cyan-400/10 py-6 text-center text-sm text-muted print:hidden">
        <span className="hud-tag mr-2">
          <span className="live-dot" /> Safety
        </span>
        Every experiment is done with an adult nearby.
      </footer>
    </div>
  )
}
