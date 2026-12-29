import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAccount } from '../lib/account'
import { ArtColours } from './Art'
import Icon, { type IconName } from './Icon'
import Sidebar, { Brand } from './Sidebar'

const TABS: Record<'student' | 'teacher', { to: string; icon: IconName; label: string }[]> = {
  student: [
    { to: '/renewable-energy', icon: 'home', label: 'Home' },
    { to: '/course', icon: 'path', label: 'Modules' },
    { to: '/certificate', icon: 'award', label: 'Progress' },
  ],
  teacher: [
    { to: '/teacher', icon: 'users', label: 'My classes' },
    { to: '/course', icon: 'path', label: 'Modules' },
    { to: '/renewable-energy', icon: 'words', label: 'Glossary' },
  ],
}

/** App frame: sidebar on computers; bottom tabs and a slide-in menu on phones and tablets. */
export default function Layout() {
  const { user } = useAccount()
  const { pathname } = useLocation()
  const menu = useRef<HTMLDialogElement>(null)
  const closeMenu = () => menu.current?.close()

  useEffect(() => {
    window.scrollTo(0, 0)
    menu.current?.close()
  }, [pathname])

  // The sidebar replaces the menu on wide screens.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)')
    const close = () => wide.matches && menu.current?.close()
    wide.addEventListener('change', close)
    return () => wide.removeEventListener('change', close)
  }, [])

  if (!user) return <Outlet />

  const tab = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold'
  return (
    <div className="lg:grid lg:grid-cols-[12.6rem_minmax(0,1fr)] print:block">
      <ArtColours />
      <div className="planet print:hidden" aria-hidden />
      <a href="#content" className="btn-primary sr-only z-50 focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2.5">Skip to the page</a>

      <aside className="side-scroll sticky top-0 hidden h-dvh overflow-y-auto pl-1.5 lg:block print:hidden">
        <Sidebar />
      </aside>

      <header className="flex items-center px-4 pt-4 lg:hidden print:hidden">
        <Link to="/" aria-label="NuronixAi, go to the start page"><Brand wide /></Link>
      </header>

      <main id="content" tabIndex={-1} className="min-w-0 pb-24 outline-none lg:min-h-dvh lg:pb-8 print:pb-0">
        <Outlet />
      </main>

      <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-black/10 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">
        {TABS[user.role].map((t) => (
          <NavLink key={t.to} to={t.to} className={({ isActive }) => `${tab} ${isActive || (t.to === '/course' && pathname.startsWith('/module')) ? 'text-cyan' : 'text-muted'}`}>
            <Icon name={t.icon} className="h-6 w-6" />
            {t.label}
          </NavLink>
        ))}
        <button className={`${tab} text-muted`} aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          <Icon name="menu" className="h-6 w-6" />
          Menu
        </button>
      </nav>

      <dialog ref={menu} aria-label="Menu" className="drawer lg:hidden" onClick={(e) => (e.target === e.currentTarget || (e.target as HTMLElement).closest('a')) && closeMenu()}>
        <div className="side-scroll relative h-full overflow-y-auto">
          <button className="absolute top-5 right-3 z-10 grid h-11 w-11 place-items-center rounded-xl hover:bg-black/10" aria-label="Close menu" onClick={closeMenu}>
            <Icon name="close" />
          </button>
          <Sidebar />
        </div>
      </dialog>
    </div>
  )
}
